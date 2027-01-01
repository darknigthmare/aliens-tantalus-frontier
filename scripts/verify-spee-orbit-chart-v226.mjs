import test from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {EPOCH_2183} from '../src/spee/game/orbital-mechanics.mjs';
import {randomAddress} from '../src/spee/core/cosmic-grid.mjs';
import {chartPanels,orbitModel,updateOrbits,fitSystem,viewOf,fitBody,fitLocal,detailCamera,
 project,worldPoint,distanceM,inBox,prettyDistance,nameOf} from '../tools/spee-preview/orbit-plane.mjs';
import {hitChart} from '../tools/spee-preview/orbit-ink.mjs';

const atlas=createStellarAtlas(),t=EPOCH_2183;
const epochs=[0,t,t+86400*365];
const ids=[...atlas.named.map(x=>x.id),...Array.from({length:50},(_,i)=>randomAddress(i+3,{cosmic:i%2===0}))];
const near=(x,y,d=.00001)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<=d,x+' vs '+y+' ± '+d);
const load=id=>{const model=orbitModel(atlas.get(id));updateOrbits(model,t);return model;};

test('orthographic axes and full 3D separations in SI, including the out-of-plane component',()=>{
 const view={x:100,y:20,w:400,h:200,u:0,v:0,scale:100};
 const a={pos:{x:2000,y:5000,z:1000}},b={pos:{x:2000,y:-5000,z:1000}};
 assert.deepEqual(project(view,a),{x:310,y:100});
 assert.deepEqual(project(view,a),project(view,b));assert.equal(distanceM(a,b),10000);
 assert.deepEqual(worldPoint(view,310,100),{u:1000,v:-2000});
 assert.equal(distanceM(null,b),null);assert.equal(prettyDistance(0),'0 m');
 for(const [x,a,b] of [[1e3,'1 km','1 km'],[3.844e8,'384,4 Mm','384.4 Mm'],
  [2.4e11,'240 Gm','240 Gm'],[1.234e13,'12,34 Tm','12.34 Tm']]){
  assert.equal(prettyDistance(x,true,4),a);assert.equal(prettyDistance(x,false,4),b);
 }
 const earth=load('sol').byId.get('earth');
 assert.equal(nameOf(earth,true),'Terre');assert.equal(nameOf(earth,false),'Earth');
});

test('all observed and authored systems plus 50 generated systems lie on the projected paths at three epochs',()=>{
 let count=0,max=0;
 for(const id of ids){
  const sys=atlas.get(id),m=orbitModel(sys);
  for(const stamp of epochs){
   updateOrbits(m,stamp);
   assert.equal(m.stamp,stamp);assert.equal(m.star.orbit,null);
   for(const r of m.rows.slice(1)){
    const o=r.orbit;
    count++;assert.deepEqual(r.pos,sys.pos(r.id,stamp));
    assert.ok(o?.rx>=o?.ry&&o.ry>0&&o.e>=0&&o.e<1,r.id);
    const c=Math.cos(o.angle),s=Math.sin(o.angle),x=r.pos.z-o.u,y=-r.pos.x-o.v;
    const radius=Math.hypot((c*x+s*y)/o.rx,(-s*x+c*y)/o.ry);
    max=Math.max(max,Math.abs(1-radius));near(radius,1,1e-7);
    // Also rejects a Pluto-centred ellipse for the four circumbinary moons.
    near(o.a/r.body.orbitM,1,.04);
   }
  }
 }
 assert.ok(count>=4000);console.log({systems:ids.length,positions:count,max});
});

test('initial framing contains the system, close-up centres each exact ephemeris position at all display sizes',()=>{
 for(const id of ids){
  const m=load(id);
  for(const [width,height] of [[320,160],[650,325],[436,312]]){
   const {main,inset}=chartPanels(width,height);
   const fit=fitSystem(m,main),full=viewOf(m,main,fit);
   assert.ok(fit.scale>0);
   for(const r of m.rows){
    const p=project(full,r);
    assert.ok(inBox(main,p.x,p.y,5));
    const local=viewOf(m,main,fitBody(m,r,main));
    if(r.star){
     assert.deepEqual(full,local);continue;
    }
    const centred=project(local,r);
    near(centred.x,main.x+main.w/2);near(centred.y,main.y+main.h/2);
    const detail=detailCamera(m,r,full,inset??main);
    assert.ok(detail.scale>0&&Number.isFinite(detail.scale));
    if(r.moon){
     const family=viewOf(m,main,fitLocal(r,main));
     const q=project(family,r);
     assert.ok(inBox(main,q.x,q.y),id+'/'+r.id);
    }
   }
  }
 }
});

test('Sol resolves the inner planets and Jupiter’s system, then follows a selected moon without moving its centre',()=>{
 const m=load('sol'),p=chartPanels(650,325),full=viewOf(m,p.main,fitSystem(m,p.main));
 const earth=m.byId.get('earth'),jupiter=m.byId.get('jupiter'),europa=m.byId.get('europa');
 const inner=detailCamera(m,earth,full,p.inset),moons=detailCamera(m,europa,full,p.inset);
 assert.equal(inner.mode,'inner');assert.equal(moons.mode,'moons');assert.equal(moons.anchor,jupiter.id);
 assert.ok(full.scale>inner.scale*10&&inner.scale>moons.scale*20);
 const fixed=fitBody(m,europa,p.main),before=project(viewOf(m,p.main,fixed),europa);
 const x=europa.pos.x;
 updateOrbits(m,t+86400);
 assert.notEqual(x,europa.pos.x);assert.deepEqual(project(viewOf(m,p.main,fixed),europa),before);
 const phone=chartPanels(320,160),mercury=m.byId.get('mercury');
 const a=viewOf(m,phone.main,fitSystem(m,phone.main));
 const b=viewOf(m,phone.main,detailCamera(m,mercury,a,phone.main));
 const c=viewOf(m,phone.main,detailCamera(m,mercury,b,phone.main));
 assert.equal(b.mode,'inner');assert.equal(c.mode,'planet');
 assert.equal(detailCamera(m,mercury,c,phone.main).mode,'system');
 assert.equal(phone.inset,null);assert.ok(p.inset);
});

test('hits use visible labels, nearest symbols, panel ownership and a larger touch radius',()=>{
 const scene={...chartPanels(650,325),controls:[{x:460,y:28,w:120,h:18,action:'detail'}],
  labels:[{panel:'main',id:'a',x:10,y:82,w:45,h:15}],
  marks:[{panel:'main',id:'a',x:140,y:72,r:4},{panel:'main',id:'b',x:147,y:75,r:2},
   {panel:'inset',id:'a',x:509,y:186,r:4}]};
 assert.equal(hitChart(scene,20,90).id,'a');assert.equal(hitChart(scene,147,73).id,'b');
 assert.equal(hitChart(scene,509,200),null);assert.equal(hitChart(scene,509,200,true).id,'a');
 assert.equal(hitChart(scene,528,37).action,'detail');
 assert.equal(hitChart(scene,150,15),null);assert.equal(hitChart(null,0,0),null);
});
