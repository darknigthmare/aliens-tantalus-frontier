// Project portraits for the existing Bioforge hearing. The source designs are
// its native Canvas placeholders, not franchise actors. No state or clock lives
// in this presentation layer; BISHOP-9's live status light remains native.
export const BIOFORGE_PORTRAITS_V193 = Object.freeze([
  Object.freeze({id:'ship-bioforge-care',role:'speaker',slot:'confrontation-bishop9-bust',portrait:'synthetic-bust',
    path:'/assets/story/bioforge-v193/bishop9-bust.png',width:1254,height:1254,exact:false}),
  Object.freeze({id:'ship-bioforge-care',role:'witness',slot:'confrontation-harlow-bust',portrait:'scientist-bust',
    path:'/assets/story/bioforge-v193/inez-harlow-bust.png',width:1254,height:1254,exact:false})
]);

export function bioforgePortraitProfileV193(view,role='speaker') {
  if (!['speaker','witness'].includes(role)) return null;
  const slot=role==='witness'?view?.witnessSlot:view?.slot;
  const portrait=role==='witness'?view?.witnessPortrait:view?.portrait;
  return BIOFORGE_PORTRAITS_V193.find(profile=>profile.id===view?.id&&profile.role===role
    &&profile.slot===slot&&profile.portrait===portrait)||null;
}

/** Each dialog owns both independent images. A failed portrait cannot borrow
 * the other role's image; close disposes pending handlers and late decodes. */
export function createBioforgePortraitPoolV193(view,{makeImage=()=>typeof Image==='function'?new Image():null,
  onReady=()=>{}}={}) {
  let active=true;
  const records=new Map();
  for (const role of ['speaker','witness']) {
    const profile=bioforgePortraitProfileV193(view,role);
    if (!profile) continue;
    const record={profile,image:null,ready:false,failed:false};records.set(role,record);
    const clear=()=>{if(record.image){record.image.onload=null;record.image.onerror=null;}};
    try {
      record.image=makeImage(profile);
      if (!record.image) continue;
      const image=record.image;
      image.onload=()=>{
        if(!active)return;
        record.ready=image.complete===true&&image.naturalWidth===profile.width&&image.naturalHeight===profile.height;
        record.failed=!record.ready;clear();if(record.ready)onReady(profile);
      };
      image.onerror=()=>{if(!active)return;record.failed=true;record.ready=false;clear();};
      image.decoding='async';image.src=profile.path;
    } catch {record.failed=true;clear();}
  }
  return Object.freeze({
    get(currentView,role='speaker') {
      const record=records.get(role),profile=bioforgePortraitProfileV193(currentView,role);
      if(!active||!record||record.failed||!record.ready||record.profile!==profile)return null;
      const image=record.image;
      if(!image?.complete||image.naturalWidth!==profile.width||image.naturalHeight!==profile.height)return null;
      try{if(new URL(image.currentSrc||image.src,'http://portrait.invalid').pathname!==profile.path)return null;}
      catch{return null;}
      return {image,profile};
    },
    dispose(){active=false;for(const record of records.values()){
      record.ready=false;if(record.image){record.image.onload=null;record.image.onerror=null;record.image=null;}
    }records.clear();}
  });
}

/** The caller draws BISHOP-9's native portrait first. Exclude its whole live
 * indicator aperture so that the untouched PNG cannot replace or freeze it. */
export function drawBioforgePortraitV193(ctx,view,pool,{x,y,size,role='speaker'}={}) {
  const selected=pool?.get(view,role);
  if(!ctx||!selected||![x,y,size].every(Number.isFinite)||size<=0)return null;
  const {image,profile}=selected;ctx.save();
  try{
    ctx.beginPath();ctx.rect(x,y,size,size);ctx.clip();
    if(role==='speaker'){
      ctx.beginPath();ctx.rect(x,y,size,size);
      ctx.arc(x+size*.6,y+size*.74,size*.028,0,Math.PI*2);ctx.clip('evenodd');
    }
    ctx.drawImage(image,0,0,profile.width,profile.height,x,y,size,size);
    return {path:profile.path,slot:profile.slot,role,exact:false};
  }catch{return null;}
  finally{ctx.restore();}
}
