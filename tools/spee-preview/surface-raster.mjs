// The same DEM, colours and coast mask serve flight and the chart.
// Coordinates stay in radians and metres. A job runs in bounded strips
// so a wheel or finger movement can supersede an unfinished viewport.
import {terrainProfile,terrainSample} from '../../src/spee/game/planet-terrain.mjs';
import {mapHeight,mapColor,mapWater,mapLights} from '../../src/spee/game/planet-maps.mjs';
import {longitudeRad as wrap} from '../../src/spee/game/solar-geodesy.mjs';
const PI=Math.PI,TAU=PI*2;
const saturate=x=>Math.max(0,Math.min(1,x));

export function sampleSite(body,lat,lon,out={},p=terrainProfile(body)){
 if(p.revision){
  const h=mapHeight(body,lat,lon);
  out.water=mapWater(body,lat,lon);out.color=mapColor(body,lat,lon,h);out.light=mapLights(body,lat,lon)??0;
  return h;
 }
 const r=Math.cos(lat);
 return terrainSample(body,p,r*Math.sin(lon),Math.sin(lat),r*Math.cos(lon),out);
}

export function chartRaster(body,view,width,height){
 const profile=terrainProfile(body),measured=Boolean(profile.revision);
 const color=new Uint8ClampedArray(width*height*4),light=measured?new Uint8ClampedArray(width*height*4):null;
 const lonStep=TAU/(view.zoom*width),latStep=PI/(view.zoom*height),scale=body.radiusM*latStep;
 // A one-cell apron keeps hill-shading continuous at frame edges and
 // across 180°. Only three rows of float heights are retained.
 const stride=width+2,heights=new Float32Array(stride*3),water=new Uint8Array(stride*3);
 const longitudes=Float64Array.from({length:stride},(_,i)=>wrap(view.lon+(i-.5-width/2)*lonStep));
 const sin=longitudes.map(Math.sin),cos=longitudes.map(Math.cos);
 const out={};
 let y=-1;
 function sample(row){
  const lat=Math.max(-PI/2,Math.min(PI/2,view.lat+(height/2-row-.5)*latStep));
  const sy=Math.sin(lat),ring=Math.cos(lat),first=((row+3)%3)*stride;
  for(let i=0;i<stride;i++){
   const h=measured?sampleSite(body,lat,longitudes[i],out,profile):
    terrainSample(body,profile,sin[i]*ring,sy,cos[i]*ring,out);
   heights[first+i]=h;water[first+i]=Number(out.water);
   if(row<0||row>=height||!i||i>width)continue;
   const j=4*(row*width+i-1),c=out.color;
   color[j]=c>>16;color[j+1]=(c>>8)&255;color[j+2]=c&255;color[j+3]=255;
   if(light&&out.light>.035){
    light[j]=255;light[j+1]=188;light[j+2]=96;light[j+3]=255*saturate((out.light-.035)*1.5);
   }
  }
 }
 function shade(row){
  const ab=((row+2)%3)*stride,here=(row%3)*stride,below=((row+1)%3)*stride;
  const lat=view.lat+(height/2-row-.5)*latStep;
  const east=Math.max(.16,Math.cos(lat));
  const boost=1.6+10.2*saturate((scale-1000)/38000);
  const amplitude=boost/Math.max(.5,scale);
  for(let i=1;i<=width;i++){
   const k=here+i,j=(row*width+i-1)*4;
   if(water[k]){
    // The global Blue Marble oceans are nearly black in the source.
    const shore=water[k-1]+water[k+1]+water[ab+i]+water[below+i]<4;
    color[j]=8+.75*color[j];color[j+1]=31+.83*color[j+1]+(shore?24:0);
    color[j+2]=40+.85*color[j+2]+(shore?19:0);
    continue;
   }
   const dx=(heights[k-1]-heights[k+1])/east,dy=heights[ab+i]-heights[below+i];
   const hill=.97+.39*Math.tanh((dx+.72*dy)*amplitude);
   color[j]=color[j]*hill+5;color[j+1]=color[j+1]*hill+7;color[j+2]=color[j+2]*hill+6;
  }
 }
 return {
  view,width,height,color,light,measured,
  step(until){
   do{
    if(y>height)return true;
    sample(y);
    if(y>0)shade(y-1);
    y++;
   }while(performance.now()<until);
   return y>height;
  }
 };
}

function layer(canvas,w,h){
 const result=canvas.ownerDocument.createElement('canvas');
 result.width=w;result.height=h;
 return result;
}
export function rasterLayer(canvas,job){
 function store(data){
  if(!data)return null;
  const image=layer(canvas,job.width,job.height),g=image.getContext('2d');
  const pixels=g.createImageData(job.width,job.height);
  pixels.data.set(data);g.putImageData(pixels,0,0);
  return image;
 }
 return {view:job.view,base:store(job.color),night:store(job.light),measured:job.measured};
}
// Reproject the last completed raster while a new one is being drawn.
// At the date line two copies of a region can straddle the viewport.
export function paintRaster(g,item,view,w,h,night=false){
 const image=night?item?.night:item?.base;
 if(!image)return;
 const z=view.zoom,source=item.view,k=z/source.zoom;
 const centre=.5+wrap(source.lon-view.lon)*z/TAU;
 const top=.5+(view.lat-source.lat)*z/PI-k*.5;
 if(top>=1||top+k<=0)return;
 for(let i=-1;i<=1;i++){
  const left=centre+i*z-k*.5;
  // Don't ask the GPU to transform a world-sized destination rectangle
  // when the viewport contains only a few square metres.
  const l=Math.max(0,left),r=Math.min(1,left+k),a=Math.max(0,top),b=Math.min(1,top+k);
  if(l<r&&a<b)g.drawImage(image,(l-left)*image.width/k,(a-top)*image.height/k,
   (r-l)*image.width/k,(b-a)*image.height/k,l*w,a*h,(r-l)*w,(b-a)*h);
 }
}

export function dayNight(canvas){
 const w=256,h=128,mask=layer(canvas,w,h),cities=layer(canvas,w*2,h*2);
 const m=mask.getContext('2d'),n=cities.getContext('2d'),image=m.createImageData(w,h);
 const lons=new Float64Array(w);
 let last=null;
 function shade(view,sun){
  const tau=Math.sin(sun.lat),rho=Math.cos(sun.lat);
  for(let i=0;i<w;i++)lons[i]=rho*Math.cos(view.lon-sun.lon+((i+.5)/w-.5)*TAU/view.zoom);
  for(let j=0;j<h;j++){
   const lat=view.lat+(.5-(j+.5)/h)*PI/view.zoom,t=tau*Math.sin(lat),r=Math.cos(lat);
   for(let i=0;i<w;i++){
    const a=4*(j*w+i),zenith=t+lons[i]*r;
    const night=saturate(.5-zenith*5),rim=saturate(1-Math.abs(zenith)*34);
    image.data[a]=1+121*rim;image.data[a+1]=10+126*rim;image.data[a+2]=30+64*rim;
    image.data[a+3]=137*night*night*(3-2*night);
   }
  }
  m.putImageData(image,0,0);
 }
 function draw(g,view,width,height,sun,world,detail){
  if(!sun)return;
  if(!last||last.zoom!==view.zoom||last.lat!==view.lat||last.lon!==view.lon||
    Math.abs(sun.lat-last.slat)+Math.abs(sun.lon-last.slon)>.001){
   shade(view,sun);last={...view,slat:sun.lat,slon:sun.lon};
  }
  g.drawImage(mask,0,0,width,height);
  if(world?.night){
   n.clearRect(0,0,2*w,2*h);
   paintRaster(n,world,view,2*w,2*h,true);paintRaster(n,detail,view,2*w,2*h,true);
   n.globalCompositeOperation='destination-in';n.drawImage(mask,0,0,2*w,2*h);n.globalCompositeOperation='source-over';
   g.save();g.globalCompositeOperation='screen';g.drawImage(cities,0,0,width,height);g.restore();
  }
 }
 return {draw,dispose(){mask.width=mask.height=cities.width=cities.height=1;last=null;}};
}
