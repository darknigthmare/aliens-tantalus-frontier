// Deterministic procedural Cassette Futurism PBR texture generator (zero external images, zero DOM dependency).
// Outputs RGBA Uint8Array albedo + roughness + tangent-space normal maps with optional dynamic weathering overlays (V150/V182/V184).

export const CASSETTE_TEXTURE_PROFILES=Object.freeze([
 'crt_green','hazard_yellow','uscm_hull','seegson_amber','bio_organic','med_white'
]);

export const WEATHERING_OVERLAYS=Object.freeze([
 'none','acid_etch','soot_scorch','cryo_frost'
]);

function hash2d(x,y,seed){
 let h=(x*374761393+y*668265263+seed*1442695041)|0;
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296;
}

export function generateCassetteTexturePixels(profile,size=64,{weathering='none'}={}){
 if(!CASSETTE_TEXTURE_PROFILES.includes(profile))throw Error('Unknown Cassette texture profile: '+profile);
 if(!WEATHERING_OVERLAYS.includes(weathering))throw Error('Unknown weathering overlay: '+weathering);
 if(!Number.isSafeInteger(size)||size<8||size>256)throw Error('Invalid texture size');
 const albedo=new Uint8Array(size*size*4);
 const roughness=new Uint8Array(size*size*4);
 const normal=new Uint8Array(size*size*4);
 const height=new Float32Array(size*size);
 const seed=CASSETTE_TEXTURE_PROFILES.indexOf(profile)+11;

  const stepScale=Math.max(1,Math.round(size/64));
  for(let y=0;y<size;y++){
   for(let x=0;x<size;x++){
    const idx=y*size+x;
    const i=idx*4;
    const n=hash2d(x,y,seed);
    const bPx=3*stepScale;
    const border=x<bPx||y<bPx||x>=size-bPx||y>=size-bPx;
    let r=110,g=120,b=124,rough=185,hVal=0.5;

    if(profile==='crt_green'){
     const inScreen=x>=6*stepScale&&x<size-6*stepScale&&y>=10*stepScale&&y<size-8*stepScale;
     const scanline=y%(2*stepScale)<stepScale;
     const grid=(x%(8*stepScale)<stepScale||y%(8*stepScale)<stepScale);
     if(inScreen){
      r=scanline?16:8;g=scanline?(grid?210:155):(grid?130:86);b=scanline?88:44;rough=70;hVal=0.35;
     }else{
      r=border?44:58;g=border?50:66;b=border?54:70;rough=180;hVal=border?0.72:0.58;
     }
    }else if(profile==='hazard_yellow'){
     const stripe=Math.floor((x+y)/(8*stepScale))%2===0;
     const grime=Math.floor((n-0.5)*24);
     if(border){r=50;g=52;b=54;rough=205;hVal=0.7;}
     else if(stripe){r=Math.min(255,222+grime);g=Math.min(255,172+grime);b=Math.max(0,26+grime);rough=155;hVal=0.54;}
     else{r=Math.max(0,32+grime);g=Math.max(0,34+grime);b=Math.max(0,36+grime);rough=190;hVal=0.48;}
    }else if(profile==='uscm_hull'){
     const cell=32*stepScale;
     const mx=x%cell,my=y%cell;
     const seam=(mx<stepScale||my<stepScale);
     const rv=4*stepScale;
     const rivet=((Math.abs(mx-rv)<stepScale||Math.abs(mx-(cell-rv))<stepScale)&&(Math.abs(my-rv)<stepScale||Math.abs(my-(cell-rv))<stepScale));
     const brush=Math.floor((hash2d(x>>2,y,seed)-0.5)*18);
     r=(seam?54:rivet?142:96)+brush;g=(seam?64:rivet?152:112)+brush;b=(seam?60:rivet?146:104)+brush;
     rough=seam?225:rivet?115:175;
     hVal=seam?0.18:rivet?0.9:0.5+(brush/180);
    }else if(profile==='seegson_amber'){
     const indicator=(y>=8*stepScale&&y<=14*stepScale&&x>=8*stepScale&&x<size-8*stepScale);
     const vent=(y>=size-16*stepScale&&y<size-6*stepScale&&y%(3*stepScale)<stepScale&&x>=8*stepScale&&x<size-8*stepScale);
     const grain=Math.floor((n-0.5)*16);
     if(indicator){r=238;g=148;b=42;rough=90;hVal=0.62;}
     else if(vent){r=34;g=30;b=28;rough=230;hVal=0.14;}
     else{r=148+grain;g=128+grain;b=106+grain;rough=180;hVal=0.52;}
    }else if(profile==='bio_organic'){
     const rib=Math.sin((x/size)*Math.PI*8)*0.5+0.5;
     const micro=Math.sin((y/size)*Math.PI*16)*0.15;
     const pulse=Math.floor((rib+micro)*28+(n-0.5)*14);
     r=Math.max(0,44+pulse);g=Math.max(0,56+pulse);b=Math.max(0,40+pulse);rough=110;
     hVal=0.25+rib*0.65+micro*0.2;
    }else if(profile==='med_white'){
     const strip=(y>=12*stepScale&&y<=16*stepScale&&x>=6*stepScale&&x<size-6*stepScale);
     const seam=(x%(16*stepScale)<stepScale||y%(16*stepScale)<stepScale);
     if(strip){r=58;g=202;b=216;rough=65;hVal=0.58;}
     else{r=seam?148:208;g=seam?158:216;b=seam?164:220;rough=seam?170:95;hVal=seam?0.24:0.54;}
    }

   // Dynamic environmental/combat damage weathering overlays (V184)
   if(weathering==='acid_etch'){
    const dist=Math.hypot(x-size*0.52,y-size*0.48)/(size*0.36);
    if(dist<0.75+n*0.28){
     const pit=1-Math.min(1,dist);
     r=Math.round(r*(1-pit*0.65)+142*pit);
     g=Math.round(g*(1-pit*0.55)+226*pit);
     b=Math.round(b*(1-pit*0.75)+28*pit);
     rough=Math.min(250,Math.round(rough+pit*55));
     hVal=Math.max(0.02,hVal-pit*0.42);
    }
   }else if(weathering==='soot_scorch'){
    const dist=Math.hypot(x-size*0.45,y-size*0.55)/(size*0.46);
    if(dist<0.92+n*0.18){
     const char=Math.max(0,1-dist);
     r=Math.round(r*(1-char*0.78)+26*char);
     g=Math.round(g*(1-char*0.8)+22*char);
     b=Math.round(b*(1-char*0.82)+20*char);
     rough=Math.min(252,Math.round(rough+char*70));
     hVal=Math.max(0.08,hVal-char*0.15);
    }
   }else if(weathering==='cryo_frost'){
    const edgeDist=Math.min(x,y,size-1-x,size-1-y)/(size*0.34);
    if(edgeDist<0.85+n*0.25){
     const ice=Math.max(0,1-edgeDist);
     r=Math.round(r*(1-ice*0.65)+206*ice);
     g=Math.round(g*(1-ice*0.6)+232*ice);
     b=Math.round(b*(1-ice*0.5)+250*ice);
     rough=Math.max(38,Math.round(rough-ice*85));
     hVal=Math.min(0.98,hVal+ice*0.28);
    }
   }

   height[idx]=hVal;
   albedo[i]=Math.max(0,Math.min(255,r));
   albedo[i+1]=Math.max(0,Math.min(255,g));
   albedo[i+2]=Math.max(0,Math.min(255,b));
   albedo[i+3]=255;

   roughness[i]=rough;roughness[i+1]=rough;roughness[i+2]=rough;roughness[i+3]=255;
  }
 }

 // Derive deterministic tangent-space normal map from finite-difference height gradients
 const strength=3.2;
 for(let y=0;y<size;y++){
  for(let x=0;x<size;x++){
   const xm=(x-1+size)%size,xp=(x+1)%size,ym=(y-1+size)%size,yp=(y+1)%size;
   const dx=(height[y*size+xp]-height[y*size+xm])*strength;
   const dy=(height[yp*size+x]-height[ym*size+x])*strength;
   const nx=-dx,ny=-dy,nz=1.0;
   const inv=1/Math.hypot(nx,ny,nz);
   const i=(y*size+x)*4;
   normal[i]=Math.max(0,Math.min(255,Math.round((nx*inv*0.5+0.5)*255)));
   normal[i+1]=Math.max(0,Math.min(255,Math.round((ny*inv*0.5+0.5)*255)));
   normal[i+2]=Math.max(0,Math.min(255,Math.round((nz*inv*0.5+0.5)*255)));
   normal[i+3]=255;
  }
 }
 return {profile,weathering,size,albedo,roughness,normal};
}

export function createCassetteThreeTextures(T,profile,size=64,{weathering='none'}={}){
 const maps=generateCassetteTexturePixels(profile,size,{weathering});
 if(!T?.DataTexture)return {albedoTex:null,roughnessTex:null,normalTex:null,maps};
 const albedoTex=new T.DataTexture(maps.albedo,size,size);
 const roughnessTex=new T.DataTexture(maps.roughness,size,size);
 const normalTex=new T.DataTexture(maps.normal,size,size);
 for(const tex of [albedoTex,roughnessTex,normalTex]){
  if(T.RepeatWrapping!==undefined){tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;}
  tex.needsUpdate=true;
 }
 return {albedoTex,roughnessTex,normalTex,maps};
}

