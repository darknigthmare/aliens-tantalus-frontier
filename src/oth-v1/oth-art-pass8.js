// PASS8 and PASS9 original prop presentation. The native engine, cover, sort and
// occlusion rules remain authoritative. Failed/pending art uses native vectors.
const source = Object.freeze({
  "bed": {
    "path": "dlc/alien-hors-des-ombres/art-pass8/bed.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      162,
      841,
      1002,
      219
    ],
    "sha256": "678e64637853419faeb2fabf75adfd0120473850cb64b38e3d3061b888e492a7"
  },
  "locker": {
    "path": "dlc/alien-hors-des-ombres/art-pass8/locker.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      439,
      157,
      376,
      912
    ],
    "sha256": "a6124367ee657085ed8cf98c41057ecfe0e2c8e7a3bd75f8dfdc5c03654683f7"
  },
  "barrel": {
    "path": "dlc/alien-hors-des-ombres/art-pass8/barrel.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      310,
      145,
      633,
      925
    ],
    "sha256": "6466dcabd2a4e91070ebf4a93636af1b098c6612917f59c7aec7b9d9648c2746"
  },
  "rack": {
    "path": "dlc/alien-hors-des-ombres/art-pass9/rack.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      438,
      157,
      379,
      910
    ],
    "sha256": "07be81a601dca031708aa259dfdf08b21a97ff9d316457fbd7adc6360bbce87b"
  },
  "crate": {
    "path": "dlc/alien-hors-des-ombres/art-pass9/crate.png",
    "width": 1373,
    "height": 1145,
    "crop": [
      187,
      102,
      1000,
      940
    ],
    "sha256": "9f286d7e5a3d2b21889c041d09b3a188064cdfcfdce8dd07fa39b7c48e228173"
  },
  "cabinet": {
    "path": "dlc/alien-hors-des-ombres/art-pass9/cabinet.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      399,
      158,
      457,
      913
    ],
    "sha256": "83df8647bbb8efd2b8831fb1ca825513762aede3ede70ddf1e62a3423920e398"
  },
  "chair": {
    "path": "dlc/alien-hors-des-ombres/art-pass9/chair.png",
    "width": 1254,
    "height": 1254,
    "crop": [
      364,
      161,
      525,
      933
    ],
    "sha256": "753f6d41e01a545b67e641f1314c15a96a7468210df67081c289b49a8ddc0977"
  }
});
const sizes = Object.freeze({
  bed: [64, 22], locker: [26, 64], barrel: [19, 30],
  rack: [32, 77], crate: [35, 29], cabinet: [27, 54], chair: [19, 32]
});
const images = new Map();
function imageFor(kind) {
  if (images.has(kind)) return images.get(kind);
  if (typeof Image !== 'function') return null;
  const entry=source[kind],state={image:null,ready:false,failed:false};images.set(kind,state);
  try {
    const image=new Image();state.image=image;
    image.onload=()=>{state.ready=image.naturalWidth===entry.width&&image.naturalHeight===entry.height;state.failed=!state.ready;image.onload=image.onerror=null;};
    image.onerror=()=>{state.failed=true;state.ready=false;image.onload=image.onerror=null;};
    image.src=new URL('../../'+entry.path,import.meta.url).href;
  } catch { state.failed=true; }
  return state;
}
export function drawOthPropPngPass8(context,kind,width,height) {
  const entry=source[kind],size=sizes[kind];
  if (!entry||!size||width!==size[0]||height!==size[1]||!context||typeof context.drawImage!=='function') return false;
  const state=imageFor(kind);if(!state?.ready||state.failed)return false;
  const [x,y,w,h]=entry.crop;
  // Analytic native visible body bounds, excluding its separately drawn shadow.
  const box=kind==='bed'?[-width/2,-height*.75,width+7,height*.75]:kind==='barrel'?[-width/2-1,-height,width+2,height]:[-width/2,-height,width,height];
  const fit=Math.min(box[2]/w,box[3]/h),dw=w*fit,dh=h*fit;
  try {context.drawImage(state.image,x,y,w,h,box[0]+(box[2]-dw)/2,-dh,dw,dh);return true;}
  catch {state.failed=true;state.ready=false;return false;}
}
export function inspectOthArtPass8(){return [...images].map(([kind,state])=>({kind,ready:state.ready,failed:state.failed}));}
export function resetOthArtPass8(){for(const state of images.values())if(state.image)state.image.onload=state.image.onerror=null;images.clear();}
export const OTH_ART_PASS8 = source;
