// Deterministic procedural Cassette Futurism PBR texture generator (zero external images, zero DOM dependency).
// Outputs RGBA Uint8Array albedo + roughness maps matching Alien/Aliens/Isolation visual grammar (V150/V182).

export const CASSETTE_TEXTURE_PROFILES=Object.freeze([
 'crt_green','hazard_yellow','uscm_hull','seegson_amber','bio_organic','med_white'
]);

function hash2d(x,y,seed){
 let h=(x*374761393+y*668265263+seed*1442695041)|0;
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296;
}

export function generateCassetteTexturePixels(profile,size=64){
 if(!CASSETTE_TEXTURE_PROFILES.includes(profile))throw Error('Unknown Cassette texture profile: '+profile);
 if(!Number.isSafeInteger(size)||size<8||size>256)throw Error('Invalid texture size');
 const albedo=new Uint8Array(size*size*4);
 const roughness=new Uint8Array(size*size*4);
 const seed=CASSETTE_TEXTURE_PROFILES.indexOf(profile)+11;

 for(let y=0;y<size;y++){
  for(let x=0;x<size;x++){
   const i=(y*size+x)*4;
   const n=hash2d(x,y,seed);
   const border=x<3||y<3||x>=size-3||y>=size-3;
   let r=110,g=120,b=124,rough=185;

   if(profile==='crt_green'){
    const inScreen=x>=6&&x<size-6&&y>=10&&y<size-8;
    const scanline=y%2===0;
    const grid=(x%8===0||y%8===0);
    if(inScreen){
     r=scanline?16:8;
     g=scanline?(grid?210:155):(grid?130:86);
     b=scanline?88:44;
     rough=70;
    }else{
     r=border?44:58;g=border?50:66;b=border?54:70;rough=180;
    }
   }else if(profile==='hazard_yellow'){
    // Iconic P-5000 Power Loader / USCM airlock 45-degree black/yellow safety striping
    const stripe=((x+y)>>3)%2===0;
    const grime=Math.floor((n-0.5)*24);
    if(border){r=50;g=52;b=54;rough=205;}
    else if(stripe){r=Math.min(255,222+grime);g=Math.min(255,172+grime);b=Math.max(0,26+grime);rough=155;}
    else{r=Math.max(0,32+grime);g=Math.max(0,34+grime);b=Math.max(0,36+grime);rough=190;}
   }else if(profile==='uscm_hull'){
    // Brushed industrial olive-slate USCM bulkhead panels with rivets & panel seams
    const seam=(x%32===0||y%32===0);
    const rivet=(x%32===4||x%32===28)&&(y%32===4||y%32===28);
    const brush=Math.floor((hash2d(x>>2,y,seed)-0.5)*18);
    r=(seam?54:rivet?138:96)+brush;
    g=(seam?64:rivet?148:112)+brush;
    b=(seam?60:rivet?142:104)+brush;
    rough=seam?225:rivet?120:175;
   }else if(profile==='seegson_amber'){
    // Sevastopol / Seegson industrial panel with amber indicator strip
    const indicator=(y>=8&&y<=14&&x>=8&&x<size-8);
    const vent=(y>=size-16&&y<size-6&&y%3===0&&x>=8&&x<size-8);
    const grain=Math.floor((n-0.5)*16);
    if(indicator){r=238;g=148;b=42;rough=90;}
    else if(vent){r=34;g=30;b=28;rough=230;}
    else{r=148+grain;g=128+grain;b=106+grain;rough=180;}
   }else if(profile==='bio_organic'){
    // Biomechanical ribbed chitin texture (XX121 Ovomorph / hive)
    const rib=Math.sin((x/size)*Math.PI*8)*0.5+0.5;
    const pulse=Math.floor(rib*28+(n-0.5)*14);
    r=Math.max(0,44+pulse);g=Math.max(0,56+pulse);b=Math.max(0,40+pulse);rough=110;
   }else if(profile==='med_white'){
    // Sterile MedPod / Cryotube panel with cyan telemetry strip
    const strip=(y>=12&&y<=16&&x>=6&&x<size-6);
    const seam=(x%16===0||y%16===0);
    if(strip){r=58;g=202;b=216;rough=65;}
    else{r=seam?148:208;g=seam?158:216;b=seam?164:220;rough=seam?170:95;}
   }

   albedo[i]=Math.max(0,Math.min(255,r));
   albedo[i+1]=Math.max(0,Math.min(255,g));
   albedo[i+2]=Math.max(0,Math.min(255,b));
   albedo[i+3]=255;

   roughness[i]=rough;
   roughness[i+1]=rough;
   roughness[i+2]=rough;
   roughness[i+3]=255;
  }
 }
 return {profile,size,albedo,roughness};
}

export function createCassetteThreeTextures(T,profile,size=64){
 const maps=generateCassetteTexturePixels(profile,size);
 if(!T?.DataTexture)return {albedoTex:null,roughnessTex:null,maps};
 const albedoTex=new T.DataTexture(maps.albedo,size,size);
 const roughnessTex=new T.DataTexture(maps.roughness,size,size);
 for(const tex of [albedoTex,roughnessTex]){
  if(T.RepeatWrapping!==undefined){tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;}
  tex.needsUpdate=true;
 }
 return {albedoTex,roughnessTex,maps};
}
