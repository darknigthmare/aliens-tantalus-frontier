import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createDefaultSave } from '../src/save.js';
import { storyDossierV188, finalChoiceOptionsV188 } from '../src/story-dossier-v188.js';
import { drawContentGapEvidenceV188 } from '../src/content-gap-slots-v188.js';
import { STORY_DOSSIER_ILLUSTRATIONS_V188, appendStoryDossierIllustrationV188 } from '../src/story-dossier-illustrations-v188.js';
import { STORY_DOSSIER_ILLUSTRATIONS_V189 as assets, storyDossierIllustrationV189 as illustration,
  appendStoryDossierIllustrationV189 as append, drawStoryDossierCassiusV189 as drawCassius } from '../src/story-dossier-illustrations-v189.js';

const ids = ['pda-email','seal-or-cradle','cassius-orders','wren-testimony','written-order'];
function acquire(save,id,route='seal') {
  if(id==='pda-email')Object.assign(save.narrativeArchives.discovered,{'qz17-pda-loading-chief':true,'qz17-email-logistics-denial':true});
  if(id==='seal-or-cradle')save.narrativeArchives.unlockedFlags.push(route==='seal'?'qz17-quarantine-lock':'qz17-maintenance-bypass');
  if(id==='cassius-orders')save.galaxy.completedCampaignIds.push('station-s2');
  if(id==='wren-testimony')save.galaxy.completedCampaignIds.push('colony-a-quai');
  if(id==='written-order')save.storyCampaignV188.addedMissionsV188={'story-recuperation':{intel:['order'],spotted:false}};
}
function surface({broken=false}={}) {
  const calls=[],ctx=new Proxy({}, {get(target,key){if(key in target)return target[key];
    if(key==='measureText')return value=>({width:String(value).length*6});
    return(...args)=>{if(broken&&key==='drawImage')throw Error('Declared Canvas failure');calls.push({method:key,args});};}});
  return {calls,ctx};
}
const descendants=(node,tag)=>node.children.flatMap(child=>[...(child.tag===tag?[child]:[]),...descendants(child,tag)]);
function dom({noCanvas=false,brokenCanvas=false}={}) {
  const requests=[],created=[],canvas=surface({broken:brokenCanvas});
  class Element {
    constructor(tag){this.tag=tag;this.children=[];this.listeners=new Map();this.dataset={};this.style={};this.attributes={};this.ownerDocument=doc;this.value='';created.push(this);}
    set textContent(value){this.value=value;this.children=[];}get textContent(){return this.value+this.children.map(n=>n.textContent).join('');}
    append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
    remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
    addEventListener(type,listener){this.listeners.set(type,listener);}emit(type){this.listeners.get(type)?.();}
    setAttribute(key,value){this.attributes[key]=value;}
    set src(value){this.source=value;requests.push(value);}getContext(){return noCanvas?null:canvas.ctx;}
  }
  const doc={createElement:tag=>new Element(tag)},item=new Element('li');item.textContent='■ Acquired native dossier text';
  return {item,requests,created,canvas};
}
function load(d,asset){const image=d.created.find(n=>n.tag==='img');image.naturalWidth=asset.width;image.naturalHeight=asset.height;image.emit('load');return image;}

test('nine exact visual sources preserve the historical three originals and their provenance',()=>{
  const report=JSON.parse(readFileSync(new URL('../docs/development/QZ17_DOSSIER_ILLUSTRATIONS_V189_20261202.json',import.meta.url)));
  const original=JSON.parse(readFileSync(new URL('../docs/development/QZ17_DOSSIER_ILLUSTRATIONS_20261202.json',import.meta.url)));
  assert.deepEqual(STORY_DOSSIER_ILLUSTRATIONS_V188.map(a=>a.id),['priority-1843','bishop-directive','depot-cradles']);
  assert.equal(assets.length,6);assert.equal(report.assets.length,9);
  for(const a of [...STORY_DOSSIER_ILLUSTRATIONS_V188,...assets]){
    const bytes=readFileSync(new URL('..'+a.path,import.meta.url)),record=report.assets.find(r=>r.path===a.path);
    assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.alt));assert.equal(bytes.readUInt32BE(16),a.width);assert.equal(bytes.readUInt32BE(20),a.height);
    assert.equal(bytes.length,record.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256);
    if(original.assets.some(r=>r.id===a.id))assert.equal(record.sha256,original.assets.find(r=>r.id===a.id).sha256);
  }
});
test('absent pieces and forged labels create no illustration DOM or image request',()=>{
  const save=createDefaultSave(),d=dom();
  for(const id of [...ids,'constructor','__proto__',null,{id:'written-order',held:true}]){
    assert.equal(illustration(save,id),null);assert.equal(append(d.item,save,id),null);
  }
  assert.equal(d.created.length,1);assert.deepEqual(d.requests,[]);
  save.narrativeArchives.discovered['qz17-pda-loading-chief']=true;
  assert.equal(illustration(save,'pda-email'),null,'The PDA alone does not establish a contradiction');
});
test('seal and cradle follow their exact native route; two flags keep acquired text without inventing a variant',()=>{
  for(const [route,variant]of [['seal','seal-fragment'],['cradle','opened-cradle']]){
    const save=createDefaultSave();acquire(save,'seal-or-cradle',route);
    assert.equal(illustration(save,'seal-or-cradle').variant,variant);
    acquire(save,'seal-or-cradle',route==='seal'?'cradle':'seal');
    assert.equal(storyDossierV188(save).count,1);assert.equal(illustration(save,'seal-or-cradle'),null);
    const d=dom();assert.equal(append(d.item,save,'seal-or-cradle'),null);assert.deepEqual(d.requests,[]);
  }
});
test('all five real acquisitions resolve their own translated source without altering evidence, outcomes or save bytes',()=>{
  for(const id of ids){const save=createDefaultSave();acquire(save,id);const before=JSON.stringify(save),dossier=storyDossierV188(save),options=finalChoiceOptionsV188(save);
    assert.equal(dossier.count,1);for(const other of ids)assert.equal(Boolean(illustration(save,other)),id===other);
    for(const language of ['fr','en']){const a=illustration(save,id,language);assert.ok(Object.isFrozen(a));assert.ok(a.alt.length>50);
      const d=dom();appendStoryDossierIllustrationV188(d.item,save,id,language);assert.deepEqual(d.requests,[]);
      if(id==='wren-testimony')assert.match(a.caption,/Tomas Wren/);
    }
    assert.equal(JSON.stringify(save),before);assert.deepEqual(storyDossierV188(save),dossier);assert.deepEqual(finalChoiceOptionsV188(save),options);
  }
});
test('opened details request only once and insert complete images with native source dimensions',()=>{
  for(const id of ['pda-email','seal-or-cradle','wren-testimony','written-order']){
    const save=createDefaultSave();acquire(save,id);const a=illustration(save,id),d=dom(),detail=append(d.item,save,id);
    assert.equal(descendants(d.item,'img').length,0);assert.deepEqual(d.requests,[]);
    detail.open=true;detail.emit('toggle');assert.deepEqual(d.requests,[a.path]);const image=load(d,a);
    assert.equal(descendants(d.item,'img')[0],image);assert.equal(image.width,a.width);assert.equal(image.height,a.height);
    detail.open=false;detail.emit('toggle');detail.open=true;detail.emit('toggle');assert.equal(d.requests.length,1);
    assert.match(d.item.textContent,/^■ Acquired native dossier text/);
  }
});
test('CASSIUS uses native cover framing and exactly the existing translated directive painter',()=>{
  for(const language of ['fr','en']){
    const own=surface(),native=surface(),image={naturalWidth:1983,naturalHeight:793},canvas={getContext:()=>own.ctx};
    assert.equal(drawCassius(canvas,image,language),true);assert.equal(canvas.width,640);assert.equal(canvas.height,280);
    const call=own.calls.find(c=>c.method==='drawImage'),scale=Math.max(640/1983,280/793),sw=640/scale,sh=280/scale;
    assert.deepEqual(call.args,[image,(1983-sw)/2,(793-sh)/2,sw,sh,0,0,640,280]);
    drawContentGapEvidenceV188(native.ctx,'cassius-core',640,280,language,{paintSurface:false});
    assert.deepEqual(own.calls.filter(c=>c.method==='fillText'),native.calls.filter(c=>c.method==='fillText'));
    const save=createDefaultSave();acquire(save,'cassius-orders');const d=dom(),detail=append(d.item,save,'cassius-orders',language);
    detail.open=true;detail.emit('toggle');load(d,illustration(save,'cassius-orders',language));
    assert.equal(descendants(d.item,'canvas').length,1);assert.equal(descendants(d.item,'img').length,0);
  }
});
test('image, size and CASSIUS canvas failures preserve native text without a broken visual or empty figure',()=>{
  for(const mode of ['error','wrong-size','no-canvas','broken-canvas']){
    const save=createDefaultSave(),id=mode.includes('canvas')?'cassius-orders':'written-order';acquire(save,id);
    const d=dom({noCanvas:mode==='no-canvas',brokenCanvas:mode==='broken-canvas'}),detail=append(d.item,save,id,'en');detail.open=true;detail.emit('toggle');
    const image=d.created.find(n=>n.tag==='img');
    if(mode==='error')image.emit('error');else if(mode==='wrong-size'){image.naturalWidth=1;image.naturalHeight=1;image.emit('load');}else load(d,illustration(save,id));
    assert.equal(descendants(d.item,'figure').length,0);assert.equal(descendants(d.item,'img').length,0);assert.equal(descendants(d.item,'canvas').length,0);
    assert.match(d.item.textContent,/^■ Acquired native dossier text/);assert.match(d.item.textContent,/Illustration unavailable\./);
  }
});
test('ambiguous routes suppress stale images before opening, during loading and on reopening a finished detail',()=>{
  for(const stage of ['before','pending','finished']){
    const save=createDefaultSave();acquire(save,'seal-or-cradle');const d=dom(),detail=append(d.item,save,'seal-or-cradle');
    if(stage!=='before'){detail.open=true;detail.emit('toggle');}
    if(stage==='finished'){load(d,assets.find(a=>a.id==='seal-fragment'));detail.open=false;detail.emit('toggle');}
    acquire(save,'seal-or-cradle','cradle');
    if(stage==='pending')load(d,assets.find(a=>a.id==='seal-fragment'));
    else {detail.open=true;detail.emit('toggle');if(stage==='before')assert.deepEqual(d.requests,[]);}
    assert.equal(descendants(d.item,'details').length,0);assert.equal(descendants(d.item,'img').length,0);
  }
});
