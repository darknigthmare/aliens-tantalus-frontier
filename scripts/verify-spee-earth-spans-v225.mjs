// V225 — Bridges, jetties, brooks, shores and the added century, on hand-made ground. No network, no recorded map data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {brooksOf,createDecks,layPiers,raiseSpans,resample} from '../src/spee/earth/decks.mjs';
import {settleShore} from '../src/spee/earth/shore.mjs';
import {contains,insider} from '../src/spee/earth/shapes.mjs';
import {heightField,luck} from '../src/spee/earth/zone.mjs';
import {guidedLine,seaWalls,skybridges,towersOf} from '../src/spee/earth/century.mjs';
import {createEarthWalk} from '../src/spee/earth/walk.mjs';
const way=(pts,o={})=>({pts,kind:'primary',w:9.5,level:0,bridge:false,...o}),flat=()=>0,dry=()=>null,slope=r=>Math.max(...r.ys.slice(1).map((y,i)=>Math.abs(y-r.ys[i])/(Math.hypot(r.pts[i+1][0]-r.pts[i][0],r.pts[i+1][1]-r.pts[i][1])||1)));
const heightAt=(r,x,z)=>{let best=[1e9,0];r.pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<best[0])best=[d,r.ys[i]];});return best[1];};

test('a bridge clears the street below, and its streets climb to meet it',()=>{
 const below=way([[0,-200],[0,200]]),span=way([[-40,0],[40,0]],{bridge:true,level:1}),west=way([[-240,0],[-40,0]]),east=way([[40,0],[240,0]]),ways=[below,span,west,east],added=raiseSpans(ways,{land:flat,wetAt:dry});
 assert.ok(heightAt(span,0,0)>=4.6,String(heightAt(span,0,0)));assert.equal(span.ys.length,span.pts.length);assert.equal(added.length,2);
 for(const r of [span,...added])assert.ok(slope(r)<.18,String(slope(r)));for(const r of added){assert.equal(r.ramp,true);const ends=[r.ys[0],r.ys.at(-1)];assert.ok(Math.min(...ends)<.3);assert.ok(Math.abs(Math.max(...ends)-span.ys[0])<.3);}
 assert.ok(west.pts.at(-1)[0]<-45,'the street gives way to its ramp');assert.equal(west.ys,undefined);
});
test('three layers stack in order, and a railway below asks for more room',()=>{
 const rail=way([[0,-150],[0,150]],{kind:'rail',w:3.2}),one=way([[-150,0],[150,0]],{bridge:true,level:1}),two=way([[-120,-120],[120,120]],{bridge:true,level:2,kind:'motorway',w:11});raiseSpans([rail,one,two],{land:flat,wetAt:dry});
 assert.ok(heightAt(one,0,0)>=5.4);assert.ok(heightAt(two,0,0)>=heightAt(one,0,0)+4.4);assert.ok(slope(two)<.18);
});
test('a wide river is cleared by more than a canal; the pavement follows its roadway',()=>{
 const make=W=>{const body={level:-2,kind:'river'},wetAt=x=>Math.abs(x)<W/2?body:null,r=way([[-W/2-40,0],[W/2+40,0]],{bridge:true,level:1}),foot=way([[-W/2-40,7],[W/2+40,7]],{bridge:true,level:1,kind:'footway',w:2});raiseSpans([r,foot],{land:flat,wetAt});return [heightAt(r,0,0)+2,heightAt(foot,0,7)-heightAt(r,0,0)];},[small]=make(12),[large,gap]=make(260);
 assert.ok(small>=2&&small<4.5,String(small));assert.ok(large>7.5,String(large));assert.ok(Math.abs(gap)<.4,String(gap));
});
test('jetties keep above the water and join the quay without a jump',()=>{
 const body={level:-3,kind:'ocean'},wetAt=x=>x>0?body:null,line=way([[-6,0],[60,0]],{kind:'pier',w:3}),wide={kind:'pier',rings:[[[-1,20],[40,20],[40,40],[-1,40]]]},out=layPiers([line],[wide],{land:flat,wetAt});
 assert.equal(line.pier,true);assert.ok(Math.abs(line.ys[0])<.2);assert.ok(Math.abs(line.ys.at(-1)+1.85)<.01);assert.ok(slope(line)<.4);assert.equal(out.length,1);assert.ok(out[0].y<=.1&&out[0].y>=-1.86);
});
test('underfoot is the deck one stands on, not the one overhead',()=>{
 const r=way([[-50,0],[50,0]],{ys:[6,6],bridge:true}),low=way([[-50,0],[50,0]],{ys:[2,2],bridge:true}),zone={version:0,roads:[r,low],rails:[],piers:[]},deck=createDecks(zone);
 assert.equal(deck(0,0),6);assert.equal(deck(0,0,3),2);assert.equal(deck(0,0,1),null);assert.equal(deck.over(0,0,3),6);assert.equal(deck(0,9),null);
 zone.roads.push(way([[0,100],[50,100]],{ys:[4,4],bridge:true}));assert.equal(deck(20,100),null);zone.version++;assert.equal(deck(20,100),4,'new data is seen as soon as the version rises');
});
test('brooks run downhill and leave out tunnels and real water bodies',()=>{
 const land=x=>x*.1,q=(pts,p)=>({type:2,lines:[pts],properties:p}),turn=l=>l,out=brooksOf([q([[0,0],[60,0]],{class:'stream'}),q([[0,9],[60,9]],{class:'stream',brunnel:'tunnel'}),q([[0,50],[60,50]],{class:'ditch'})],{turn,land,wetAt:(x,z)=>z===50?{level:0}:null});
 assert.equal(out.length,1);assert.ok(out[0].ys[0]>out[0].ys.at(-1));
});
test('waters joined to the sea share its level, the built shore comes down, a cliff stays',()=>{
 const land=(x)=>x<-40?40:6,near=heightField(200,5,land),box=(x0,z0,x1,z1)=>({rings:[[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]],box:{x0,y0:z0,x1,y1:z1}}),sea={...box(60,-200,200,200),kind:'ocean',level:-1},canal={...box(-20,-6,61,6),kind:'river',level:5},pond={...box(-150,100,-120,130),kind:'pond',level:39};
 const n=settleShore({water:[sea,canal,pond],fields:[near],seaY:-1});assert.equal(n,2);assert.equal(canal.level,-1);assert.equal(pond.level,39);assert.ok(near.at(50,60)<1.2&&near.at(50,60)>0);assert.ok(near.at(0,12)<1.3);assert.ok(near.at(-60,100)>33);assert.ok(near.at(-190,-190)===40);
});
test('the banded inside test agrees with the plain one',()=>{
 const ring=Array.from({length:240},(_,i)=>{const a=i/240*6.283,r=50+20*Math.sin(a*7);return [Math.cos(a)*r,Math.sin(a)*r];}),hole=[[-9,-9],[9,-9],[9,9],[-9,9]],fast=insider([ring,hole]);for(let i=0;i<900;i++){const x=(luck(i,1)-.5)*160,z=(luck(i,2)-.5)*160;assert.equal(fast(x,z),contains(ring,x,z)&&!contains(hole,x,z));}
});
// A small town square: streets every 60 m, blocks between, one long avenue.
function town(o={}){const buildings=[],roads=[];for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){const x=i*60+30,z=j*60+30,r=[[x-20,z-20],[x+20,z-20],[x+20,z+20],[x-20,z+20]];buildings.push({rings:[r],box:{x0:x-20,x1:x+20,y0:z-20,y1:z+20},x,z,d:Math.hypot(x,z),size:1600,h:28,low:0,yb:0,y0:0,y1:28,near:true});}
 for(let i=-8;i<=8;i++){roads.push(way([[i*60,-480],[i*60,480]],{kind:'minor',w:5.8}));roads.push(way([[-480,i*60],[480,i*60]],i?{kind:'minor',w:5.8}:{}));}const homeIx={near:(x,z,r)=>new Set(buildings.filter(b=>x>b.box.x0-r&&x<b.box.x1+r&&z>b.box.y0-r&&z<b.box.y1+r))};
 return {version:0,urban:.9,bloc:'prodigy',region:'west',lat:48,lon:2,spot:{x:0,y:0},seaY:-2,buildings,roads,rails:[],water:[],piers:[],parked:[],lamps:[],posts:[],homeIx,land:flat,wetAt:dry,blocked:(x,z,r=0)=>[...homeIx.near(x,z,r)].length>0,onRoad:()=>false,streetAt:()=>null,...o};}
test('towers rise from real large blocks, never beside the craft, the same ones on each visit',()=>{
 const z=town(),a=towersOf(z);assert.ok(a.length>0&&a.length<30);for(const t of a){assert.ok(z.buildings.includes(t.b));assert.ok(t.b.d>=200);assert.ok(t.h>80&&t.h<420);}assert.deepEqual(a.map(t=>[t.x,t.z,t.h]),towersOf(town()).map(t=>[t.x,t.z,t.h]));assert.deepEqual(towersOf(town({bloc:null})),[]);assert.deepEqual(towersOf(town({urban:.1})),[]);
});
test('covered bridges join two facing walls and cross nobody else',()=>{
 const z=town(),l=skybridges(z);assert.ok(l.length>3);for(const b of l){assert.ok(b.L>=7&&b.L<=34);assert.ok(b.a[1]>=9&&b.a[1]<28);for(let t=.1;t<.95;t+=.1)assert.equal(z.blocked(b.a[0]+(b.b[0]-b.a[0])*t,b.a[2]+(b.b[2]-b.a[2])*t,-.4),false);}
});
test('the guided line follows the avenue high enough, its pylons leave crossings free',()=>{
 const near=guidedLine(town());assert.ok(!near||near.pts.every(p=>Math.hypot(...p)>16),'clear of the landing spot');const away=town();for(const r of away.roads)if(r.kind==='primary')for(const p of r.pts)p[1]=30;const line=guidedLine(away);assert.ok(line&&line.length>500);line.pts.forEach((p,i)=>{assert.ok(Math.abs(p[1]-30)<1);assert.ok(line.ys[i]>7);});for(const p of line.pylons){assert.ok(Math.hypot(p.x,p.z)>=21);for(let i=-8;i<=8;i++)assert.ok(Math.abs(p.x-i*60)>3);}assert.equal(guidedLine(town({urban:.1})),null);
});
test('flood walls stand on land and leave a way through',()=>{
 const sea={kind:'ocean',level:-2,rings:[[[-300,-90],[300,-90],[300,-300],[-300,-300]]]},z=town({water:[sea],buildings:[],homeIx:{near:()=>new Set()},wetAt:(x,q)=>q<-90&&q>-300?sea:null,blocked:()=>false}),w=seaWalls(z);assert.ok(w.length>20);for(const q of w)assert.equal(z.wetAt(q.x,q.z),null);const xs=w.filter(q=>q.z>-90).map(q=>[q.x-q.len/2,q.x+q.len/2]).sort((a,b)=>a[0]-b[0]);assert.ok(xs.some((q,i)=>i&&q[0]-xs[i-1][1]>3),'openings '+JSON.stringify(xs.slice(0,9)));
});
test('on foot: over the bridge, under the bridge, and never through a ramp',()=>{
 const roads=[way([[0,-60],[0,60]],{w:8,bridge:true,ys:[6,6]}),way([[-60,30],[60,30]],{w:6}),way([[80,-40],[80,40]],{w:8,bridge:true,ramp:true,ys:[4,.1]})].map(r=>r.bridge?{...r,pts:resample(r.pts,5)}:r);for(const r of roads)if(r.bridge){const a=r.ys[0],b=r.ys[1];r.ys=r.pts.map((_,i)=>a+(b-a)*i/(r.pts.length-1));}
 const z=town({roads,buildings:[],homeIx:{near:()=>new Set()},blocked:()=>false,near:{at:flat}}),w=createEarthWalk(z,{people:0,guards:0}),p=w.player,go=(x,q,y,yaw,t)=>{Object.assign(p,{x,z:q,y,vx:0,vz:0});for(let i=0;i<t*20;i++)w.step(.05,{forward:1,yaw});return p;};
 go(-20,45,0,Math.PI/2,14);assert.ok(p.x>15&&p.y<.3,'passes under');go(0,-50,6,0,14);assert.ok(p.z>-15&&Math.abs(p.y-6)<.1,'walks over');go(80,48,0,Math.PI,14);if(process.env.DBG)for(let q=39.8;q>38.8;q-=.1)console.log(q,w.site.ground(80,q),z.wetAt(80,q),w.solids.near(80,q).length);assert.ok(p.y>1.5,'climbs the ramp '+p.z+' '+p.y);go(70,8,0,Math.PI/2,6);assert.ok(p.x<77,'stops at the low side of the ramp');
});
