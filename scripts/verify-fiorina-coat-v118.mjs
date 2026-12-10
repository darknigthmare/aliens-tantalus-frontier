import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,copyFile,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';import{join}from'node:path';import{fileURLToPath}from'node:url';
import{validateAlien3SpriteManifestV115,drawAlien3SpriteV115,selectAlien3HumanSpriteV115}from'../src/alien3-sprites-v115.js';
import{fiorinaCoatRenderContextV118,FIORINA_COAT_SPRITES_V118,compileFiorinaCoatSupplementV118,createFiorinaCoatSpriteBankV118}from'../src/alien3-sprites-v118.js';
import{publicFiorinaCoatPathAdmissionV118,verifyFiorinaCoatAdmissionsV118,FIORINA_COAT_DIRECTORY_V118,FIORINA_COAT_SOURCE_ONLY_V118}from'./public-fiorina-coat-v118.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),base=JSON.parse(await readFile(new URL('../assets/openai/sprites/alien3-fiorina-v115/manifest.json',import.meta.url))),clone=x=>JSON.parse(JSON.stringify(x));
function factory(failures=[]){return()=>({naturalWidth:1024,naturalHeight:1536,set src(value){this.value=value;queueMicrotask(()=>failures.some(x=>value.endsWith(x))?this.onerror?.():this.onload?.());},get src(){return this.value;}});}
const context=()=>({calls:[],save(){this.calls.push('save');},restore(){this.calls.push('restore');},translate(...x){this.calls.push(['translate',...x]);},scale(...x){this.calls.push(['scale',...x]);},drawImage(...x){this.calls.push(['drawImage',...x]);}});
async function loaded(failures=[]){const bank=createFiorinaCoatSpriteBankV118(base,{imageFactory:factory(failures),baseURL:'https://fixture.invalid/',loadTimeoutMs:1000});await bank.preload(['ripley-coat-idle','ripley-coat-walk','ripley-coat-run']);return bank;}
test('current source bytes, exact five-file admission and original V117 manifest are verified',async()=>{assert.equal((await verifyFiorinaCoatAdmissionsV118(root)).newImages,5);});
test('explicit coat projection preserves every source record and keeps the original idle under a named historical alias',()=>{
 const before=JSON.stringify(base),result=compileFiorinaCoatSupplementV118(base);assert.equal(result.ok,true);assert.equal(JSON.stringify(base),before);assert.equal(Object.keys(result.manifest.assets).length,99);
 for(const[id,row]of Object.entries(base.assets))if(id!=='ripley-coat-idle')assert.deepEqual(result.manifest.assets[id],row,id);
 assert.equal(result.manifest.assets['ripley-coat-idle-v117'].sha256,base.assets['ripley-coat-idle'].sha256);
 assert.equal(result.manifest.assets['ripley-coat-idle'].presentationAlias,'ripley-coat-idle-v118');
 const paths=new Set(Object.values(validateAlien3SpriteManifestV115(result.manifest).manifest.assets).flatMap(e=>e.frames.map(f=>f.src)));assert.equal(paths.size,82);
});
test('unrelated identities, changed base costume and successor collisions cannot receive the coat supplement',()=>{
 for(const edit of[d=>d.assets['ripley-coat-idle'].sha256='0'.repeat(64),d=>d.assets['ripley-coat-idle'].src=d.assets['ripley-prison-idle'].src,d=>d.assets['ripley-coat-walk']=clone(d.assets['ripley-coat-idle'])]){const raw=clone(base);edit(raw);assert.equal(compileFiorinaCoatSupplementV118(raw).ok,false);}
 const data=clone(base);data.assets.bad=clone(base.assets['ripley-coat-idle']);
 for(const path of['assets/openai/sprites/alien3-fiorina-v118/other.png','assets/openai/sprites/alien3-fiorina-v118/../escape.png','assets/openai/sprites/alien3-fiorina-v119/ripley-coat-idle.png']){data.assets.bad.src=path;assert.equal(validateAlien3SpriteManifestV115(data).ok,false,path);}
});
test('coast renderer contract reaches two distinct images without changing injury, air, identity or encounter priorities',()=>{
 const manifest=compileFiorinaCoatSupplementV118(base).manifest;
 for(const[vx,pose]of[[90,'walk'],[300,'run']]){const actor={alive:true,grounded:true,vx},before=JSON.stringify(actor),selection=selectAlien3HumanSpriteV115('ripley',actor,{phase:'shore'});assert.equal(selection.id,'ripley-coat-'+pose);assert.equal(selection.requireAnimation,true);assert.equal(new Set(manifest.assets[selection.id].frames.map(f=>f.src)).size,2);assert.equal(JSON.stringify(actor),before);}
 for(const [actor,suffix]of[[{downed:true},'downed'],[{v52HurtClock:1},'hurt'],[{grounded:false},'jump'],[{climbing:true},'climb']]){const id=selectAlien3HumanSpriteV115('ripley',actor,{phase:'coast'}).id;assert.equal(id,'ripley-coat-'+suffix);assert.equal(manifest.assets[id],undefined,'unproduced action keeps native fallback');}
 assert.equal(selectAlien3HumanSpriteV115('ripley',{grounded:true},{phase:'shore',encounter:{}}).id,'ripley-prison-idle');assert.equal(selectAlien3HumanSpriteV115('morse',{grounded:true,vx:90},{phase:'shore'}).id,'morse-walk');
});
test('walking/running render their real per-frame pivots, native directions and reduced motion without actor writes',async()=>{
 const bank=await loaded();assert.equal(bank.report().cachedImages,5);assert.equal(bank.report().errors.length,0);
 for(const[pose,fps]of[['walk',6],['run',8]])for(const facing of[-1,1])for(const index of[0,1]){
  const c=context(),receipt=drawAlien3SpriteV115(c,bank,'ripley-coat-'+pose,{x:300,y:624,time:(index+.1)/fps,facing,requireAnimation:true});assert.equal(receipt.drawn,true);assert.equal(receipt.frameIndex,index);assert.equal(receipt.mirror,facing);assert.equal(c.calls[0],'save');assert.equal(c.calls.at(-1),'restore');
  const still=drawAlien3SpriteV115(context(),bank,'ripley-coat-'+pose,{x:300,y:624,time:5,facing,requireAnimation:true,reducedMotion:true});assert.equal(still.frameIndex,0);
 }
 bank.dispose();assert.equal(bank.report().disposed,true);
});
test('one unavailable phase refuses its whole loop and does not restart requests on every frame',async()=>{
 const bank=await loaded(['ripley-coat-walk-b.png']);const c=context();assert.equal(bank.status('ripley-coat-walk').state,'error');for(let i=0;i<20;i++)assert.equal(drawAlien3SpriteV115(c,bank,'ripley-coat-walk',{x:0,y:0,time:i,requireAnimation:true}).drawn,false);assert.equal(c.calls.length,0);assert.equal(bank.get('ripley-coat-run').state,'ready');bank.dispose();
});
test('five exact public PNG paths cannot admit sibling files, tools, provenance or traversal to a build',()=>{
 for(const row of FIORINA_COAT_SPRITES_V118)assert.equal(publicFiorinaCoatPathAdmissionV118(row.image.path,{built:true}),true);
 for(const path of FIORINA_COAT_SOURCE_ONLY_V118){assert.equal(publicFiorinaCoatPathAdmissionV118(path),true);assert.equal(publicFiorinaCoatPathAdmissionV118(path,{built:true}),false);}
 for(const path of[FIORINA_COAT_DIRECTORY_V118+'/candidate.png',FIORINA_COAT_DIRECTORY_V118+'/ripley-coat-idle.png/x',FIORINA_COAT_DIRECTORY_V118+'/../escape.png'])assert.equal(publicFiorinaCoatPathAdmissionV118(path,{built:true}),false);
});
test('the actual source verifier rejects a corrupt PNG, extra candidate and symlink without modifying production files',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'fiorina-v118-'));try{const dir=join(temp,FIORINA_COAT_DIRECTORY_V118);await mkdir(dir,{recursive:true});await mkdir(join(temp,'assets/openai/sprites/alien3-fiorina-v115'),{recursive:true});await copyFile(join(root,'assets/openai/sprites/alien3-fiorina-v115/manifest.json'),join(temp,'assets/openai/sprites/alien3-fiorina-v115/manifest.json'));
  for(const row of FIORINA_COAT_SPRITES_V118)await copyFile(join(root,row.image.path),join(temp,row.image.path));assert.equal((await verifyFiorinaCoatAdmissionsV118(temp)).ok,true);
  const file=FIORINA_COAT_SPRITES_V118[0].image.path,bytes=await readFile(join(temp,file));const bad=Buffer.from(bytes);bad[bad.length-20]^=1;await writeFile(join(temp,file),bad);await assert.rejects(verifyFiorinaCoatAdmissionsV118(temp));await writeFile(join(temp,file),bytes);
  await writeFile(join(dir,'candidate.png'),'bad');await assert.rejects(verifyFiorinaCoatAdmissionsV118(temp));await rm(join(dir,'candidate.png'));await rm(join(temp,file));await symlink(join(root,file),join(temp,file));await assert.rejects(verifyFiorinaCoatAdmissionsV118(temp));
 }finally{await rm(temp,{recursive:true,force:true});}
});

test('native infirmary on the actual coast maps only the real living Ripley idle/walk/run context without writing state',()=>{
 const actor={alive:true,grounded:true,vx:90},context={phase:'infirmary',encounter:null,reducedMotion:false},state={actor,player:actor,id:'ripley',zoneId:'f161-coast'},before=JSON.stringify({actor,context});
 const mapped=fiorinaCoatRenderContextV118(context,state);assert.equal(mapped.phase,'coast');assert.equal(selectAlien3HumanSpriteV115('ripley',actor,mapped).id,'ripley-coat-walk');assert.equal(JSON.stringify({actor,context}),before);
 for(const edit of[{zoneId:'f161-infirmary'},{id:'morse'},{actor:{...actor}},{operationActive:true}])assert.equal(fiorinaCoatRenderContextV118(context,{...state,...edit}),context);
 for(const edit of[{alive:false},{grounded:false},{downed:true},{climbing:true},{crouching:true},{v52HurtClock:1},{shockClock:1},{interactionClock:1}]){const other={...actor,...edit};assert.equal(fiorinaCoatRenderContextV118(context,{...state,actor:other,player:other}),context);}
 for(const phase of['wreckage','first-blood','bishop','finale']){const c={...context,phase};assert.equal(fiorinaCoatRenderContextV118(c,state),c);}
 const encounter={...context,encounter:'fire-maze'};assert.equal(fiorinaCoatRenderContextV118(encounter,state),encounter);
});
