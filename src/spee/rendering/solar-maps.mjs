// V223 owns all three textures. Read them only for a Solar flight,
// without duplicate downloads, new WebGL allocations or scene mutation.
import {earthImages} from './globe-view.mjs';
export {loadEarth} from './globe-view.mjs';
import {setEarthAtlas,mapTexture} from '../game/planet-maps.mjs';
const EARTH={id:'earth'};
function pixels(image,width){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=width/2;
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 if(!c)throw Error('Missing 2D context');
 c.drawImage(image,0,0,width,width/2);
 const result=c.getImageData(0,0,width,width/2);
 canvas.width=canvas.height=1;
 return result;
}
export async function prepareEarthMaps({quality=1}={}){
 const images=earthImages();
 if(!images||typeof document==='undefined')return false;
 const colorWidth=quality>=2?4096:quality===0?1024:2048;
 if((mapTexture(EARTH)?.width??0)>=colorWidth)return true;
 try{
  const data=pixels(images.data,2048);
  const day=pixels(images.day,colorWidth);
  const night=pixels(images.night,Math.min(colorWidth,2048));
  setEarthAtlas({data,day,night});return true;
 }catch{
  // Limited contexts keep the terrain fallback or a previously decoded tier.
  return Boolean(mapTexture(EARTH));
 }
}
