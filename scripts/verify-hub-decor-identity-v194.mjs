import assert from 'node:assert/strict';
import test from 'node:test';
import { HUB_DECKS } from '../src/hub-game.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { HUB_ROOM_IDENTITIES_V137, getHubRoomIdentityPlanV137, getHubRoomIdentityReservationsV137,
  drawHubRoomIdentityV137, withHubRoomIdentityV137 } from '../src/hub-room-identity-v137.js';
import { HUB_DECOR_IDENTITY_ASSETS_V194, HUB_DECOR_IDENTITY_V194,
  getHubDecorIdentityPlanV194, paintHubDecorIdentityV194 } from '../src/hub-decor-identity-v194.js';

const rooms=[...HUB_DECKS.flatMap(d=>d.rooms),...HUB_ANNEXES_V137.map(r=>({...r,xStart:0}))];
function fixture(){
  const calls=[],images=new Map(HUB_DECOR_IDENTITY_ASSETS_V194.map(a=>[a.path,
    {complete:true,naturalWidth:a.width,naturalHeight:a.height,src:a.path}]));
  let depth=0;
  const ctx=new Proxy({
    save(){depth++;calls.push(['save']);},restore(){assert.ok(depth>0);depth--;calls.push(['restore']);},
    drawImage(...args){calls.push(['drawImage',...args]);},fillRect(...args){calls.push(['fillRect',...args]);},
    fillText(...args){calls.push(['fillText',...args]);},rect(...args){calls.push(['rect',...args]);},
    translate(...args){calls.push(['translate',...args]);},scale(...args){calls.push(['scale',...args]);},
    createLinearGradient:()=>({addColorStop(){}})
  },{get:(target,key)=>key in target?target[key]:()=>{}});
  return{ctx,images,calls,balanced:()=>assert.equal(depth,0)};
}
const within=(b,a)=>b.x>=a.x-1e-8&&b.y>=a.y-1e-8&&b.x+b.w<=a.x+a.w+1e-8&&b.y+b.h<=a.y+a.h+1e-8;

test('all32 passive native identities receive whole isotropic objects inside unchanged reserved sockets;3 exterior paths stay native',()=>{
  let passives=0,exteriors=0;
  for(const room of rooms){
    const native=getHubRoomIdentityPlanV137(room),before=structuredClone(room),reservations=getHubRoomIdentityReservationsV137(room);
    const plan=getHubDecorIdentityPlanV194(native);
    if(native.type==='exterior'){assert.equal(plan,null);exteriors++;continue;}
    assert.ok(plan,room.id);passives++;assert.equal(plan.exact,false);assert.equal(plan.physicalGeometryChanged,false);
    assert.deepEqual(plan.nativeBounds,native.bounds);assert.deepEqual(plan.nativeFrame,native.frame);
    for(const unit of plan.units){
      assert.ok(within(unit.target,native.bounds),room.id);
      assert.ok(unit.source.x>=0&&unit.source.y>=0&&unit.source.x+unit.source.w<=plan.asset.width&&unit.source.y+unit.source.h<=plan.asset.height);
      assert.ok(Math.abs(unit.target.w/unit.source.w-unit.target.h/unit.source.h)<1e-12);
      if(unit.contentBounds)assert.ok(within(unit.contentBounds,unit.target));
    }
    assert.deepEqual(room,before);assert.deepEqual(getHubRoomIdentityReservationsV137(room),reservations);
  }
  assert.equal(passives,32);assert.equal(exteriors,3);assert.equal(Object.keys(HUB_ROOM_IDENTITIES_V137).length,35);
});

test('CRT housings rerender native information after the bitmap and route labels stay visible after material replacement',()=>{
  const {ctx,images,calls,balanced}=fixture();
  const briefing=rooms.find(r=>r.id==='briefing');
  const result=drawHubRoomIdentityV137(ctx,briefing,0,{identityHousingPainter:(target,model)=>paintHubDecorIdentityV194(target,images,model)});
  assert.ok(result.decorV194.handled);assert.equal(result.decorV194.cellId,'torrens-crt');
  const imageIndex=calls.findIndex(c=>c[0]==='drawImage'),firstContent=calls.findIndex((c,i)=>i>imageIndex&&c[0]==='fillRect');
  assert.ok(firstContent>imageIndex,'A baked screen image cannot replace live native drawing.');
  assert.ok(calls.some(c=>c[0]==='scale'));balanced();
  calls.length=0;const maintenance=rooms.find(r=>r.id==='maintenance-spine');
  const native=getHubRoomIdentityPlanV137(maintenance),painted=drawHubRoomIdentityV137(ctx,maintenance,0,
    {identityHousingPainter:(target,model)=>paintHubDecorIdentityV194(target,images,model)});
  assert.deepEqual(painted.routeSigns,native.routeSigns);assert.deepEqual(painted.closedServiceRisers,native.closedServiceRisers);
  const labels=calls.filter(c=>c[0]==='fillText').map(c=>c[1]);
  for(const label of ['CAPTEURS','PONT TECHNIQUE','ATELIER','PONT INDUSTRIEL'])assert.ok(labels.includes(label),label);
  assert.ok(calls.findIndex(c=>c[0]==='fillText')>calls.findIndex(c=>c[0]==='drawImage'));balanced();
});

test('exterior apertures never invoke the closed-housing callback and retain their original complete draw sequence',()=>{
  for(const room of rooms.filter(r=>HUB_ROOM_IDENTITIES_V137[r.id].type==='exterior')){
    const first=fixture(),second=fixture();let calls=0;
    const native=drawHubRoomIdentityV137(first.ctx,room,1000);
    const actual=drawHubRoomIdentityV137(second.ctx,room,1000,{identityHousingPainter(){calls++;throw Error('Exterior must not become equipment.');}});
    assert.equal(calls,0);assert.deepEqual(actual,native);assert.deepEqual(second.calls,first.calls);first.balanced();second.balanced();
  }
});

test('missing or malformed originals restore the entire historical frame and equipment without partial paint',()=>{
  const room=rooms.find(r=>r.id==='medical'),first=fixture(),second=fixture(),third=fixture();
  drawHubRoomIdentityV137(first.ctx,room);
  const fallback=drawHubRoomIdentityV137(second.ctx,room,0,{identityHousingPainter:(ctx,model)=>paintHubDecorIdentityV194(ctx,new Map(),model)});
  assert.equal(fallback.decorV194,undefined);assert.deepEqual(second.calls,first.calls);
  const p=getHubDecorIdentityPlanV194(getHubRoomIdentityPlanV137(room));third.images.get(p.asset.path).naturalWidth=1;
  assert.equal(paintHubDecorIdentityV194(third.ctx,third.images,getHubRoomIdentityPlanV137(room)),null);
  assert.deepEqual(third.calls,[]);first.balanced();second.balanced();third.balanced();
});

test('translated world origins move material objects exactly once; camera movement never moves their physical housings',()=>{
  const room=rooms.find(r=>r.id==='maintenance-spine'),native=getHubRoomIdentityPlanV137(room,-10000),far=getHubRoomIdentityPlanV137(room,10000);
  assert.deepEqual(getHubDecorIdentityPlanV194(native),getHubDecorIdentityPlanV194(far));
  const shifted=getHubDecorIdentityPlanV194(getHubRoomIdentityPlanV137({...room,xStart:18000})),base=getHubDecorIdentityPlanV194(native);
  shifted.units.forEach((unit,i)=>{assert.equal(unit.target.x-base.units[i].target.x,18000);assert.equal(unit.target.y,base.units[i].target.y);});
});

test('runtime callback is read-only and editor remains native, including canvas restoration after a drawing failure',()=>{
  const f=fixture();class Base{constructor(){this.camera={x:300};this.player={x:700};this.state={deck:0};}
    drawViewportParallax(){return'native-editor';}getSnapshot(){return{};}}
  const Type=withHubRoomIdentityV137(Base),hub=new Type(),room=rooms.find(r=>r.id==='mess');let invocations=0;
  hub.paintHubDecorIdentityV194=(ctx,model)=>{invocations++;return paintHubDecorIdentityV194(ctx,f.images,model);};
  const before=structuredClone({camera:hub.camera,player:hub.player,state:hub.state});
  assert.ok(hub.drawHubRoomIdentityV137(f.ctx,room).decorV194);assert.equal(invocations,1);
  assert.deepEqual({camera:hub.camera,player:hub.player,state:hub.state},before);f.balanced();
  hub.editorPlaytest=true;assert.equal(hub.drawHubRoomIdentityV137(f.ctx,room),null);assert.equal(invocations,1);
  const fail=fixture();fail.ctx.drawImage=()=>{throw Error('decode failure');};
  assert.throws(()=>paintHubDecorIdentityV194(fail.ctx,fail.images,getHubRoomIdentityPlanV137(room)),/decode failure/);fail.balanced();
  assert.equal(HUB_DECOR_IDENTITY_V194.cells['retained-tool-board'].sourceStatus.includes('unverified'),true);
});
