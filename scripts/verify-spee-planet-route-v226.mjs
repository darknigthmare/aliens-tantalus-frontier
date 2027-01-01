import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {createDatum,changePosition,changeVector,TRAVERSE,shiftDistance} from '../src/spee/game/planet-datum.mjs';
import {createLandingGround} from '../src/spee/game/planet-landing.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {moveSurface,measureSurface} from '../src/spee/game/flight-corridor.mjs';
import {terrainHeight} from '../src/spee/game/planet-terrain.mjs';

const atlas=createStellarAtlas();
const get=id=>id.startsWith('OR-')?atlas.get(id).bodies[0]:solarBody(id);
const copy=o=>JSON.parse(JSON.stringify(o));
const near=(x,y,d=.00001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y);
const angular=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const lat=Math.PI/2,lon=Math.PI;
const v=(x,y,z)=>({x,y,z});
const separation=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const column=(m,j)=>[m[j],m[j+4],m[j+8]];

test('A complete armory change of coordinates is atomic. Ownership, feed, paint, wear and magazines stay on their original serials',()=>{
 const rifle='m41a_pulse_rifle',gun=createUscmArsenalLoadout();
 gun.equipWeapon(rifle);assert.ok(gun.install(rifle,'rail-light',{trial:true}).ok);
 gun.fill(rifle,3);gun.paint(rifle,'cendre');
 gun.dropWeapon({...v(3,1,6),yaw:.8,time:1});gun.dropWeapon({...v(-2,3,8),yaw:-.3,time:2});
 assert.equal(gun.dropCount,2);
 const start=copy(gun.checkpoint()),before=gun.locationRevision;
 for(const n of [NaN,Infinity,-Infinity,1e6,-1e6,undefined]){
  assert.throws(()=>gun.projectGround(q=>({...q,x:q.id===1?10:n})),/projection/);
  assert.deepEqual(copy(gun.checkpoint()),start);assert.equal(gun.locationRevision,before);
 }
 assert.throws(()=>gun.projectGround(q=>{if(q.id===2)throw Error('abort');return q;}),/abort/);
 assert.deepEqual(copy(gun.checkpoint()),start);
 for(let i=0;i<60;i++)gun.projectGround(q=>({...q,id:77,weapon:'x',time:-1,x:q.x+(i%2?7:-7)}));
 assert.equal(gun.locationRevision,before+60);assert.deepEqual(copy(gun.checkpoint()),start);
 const back=createUscmArsenalLoadout(copy(gun.checkpoint()));
 assert.equal(back.recoverWeapon(rifle).id,1);assert.equal(back.service(rifle).parts.side_rail,'rail-light');
 assert.equal(back.rounds(rifle),gun.rounds(rifle));
 assert.equal(back.recoverWeapon(rifle),null);assert.equal(back.dropCount,1);
});

for(const bodyId of ['earth','moon','styx','OR-17'])test(bodyId+' • right-handed metric tangents through both poles and the date line',()=>{
 const b=get(bodyId),distance=shiftDistance(b),angle=distance/b.radiusM;
 for(const [from,yaw] of [[{lat:lat-angle*.4,lon:.3},0],[{lat:-lat+angle*.4,lon:-1},lon],[{lat:.14,lon:lon-angle*.4},-lat],[{lat:.48,lon:-lon+angle*.4},lat]]){
  const to=moveSurface(from,yaw,angle),a=createDatum(b,from),c=createDatum(b,to,TRAVERSE.offset);
  const x=Math.sin(yaw)*distance*.64,z=Math.cos(yaw)*distance*.64;
  const p={x,y:a.sample(x,z).y+1.6,z,yaw,pitch:.11,vx:3,vy:-.8,vz:6};
  const real=a.lift(p),q=changePosition(a,c,p),point=c.lift(q);
  near(measureSurface(b,real,point).distanceM,0,.0001);near(point.altitudeM,real.altitudeM,.00001);
  near(angular(point.yaw,real.yaw),0,1e-8);near(real.pitch,point.pitch,1e-8);
  const back=changePosition(c,a,q);near(separation(back,p),0,.00001);
  for(const key of ['vx','vy','vz','pitch'])near(back[key],p[key],1e-8);
  near(angular(back.yaw,p.yaw),0,1e-8);
  const v0=v(2.15,3.54,.11);near(separation(changeVector(c,a,changeVector(a,c,v0)),v0),0,1e-8);
  const path=c.route(q,from);assert.ok(Number.isFinite(path.localYaw));
  near(path.distance,measureSurface(b,real,from).distanceM,.0001);
  const m=c.relative(point);
  for(let i=0;i<3;i++)near(Math.hypot(...column(m,i)),1,1e-9);
  for(let i=0;i<3;i++)near(m[4*i]*q.x+m[4*i+1]*q.y+m[4*i+2]*q.z+m[4*i+3],i===1?real.altitudeM:0,.0001);
  const ground=c.sample(q.x,q.z);near(ground.h,terrainHeight(b,ground.lat,ground.lon),.0001);
  a.dispose();c.dispose();
 }
});

import {createTraverseDomain} from '../src/spee/game/planet-domain.mjs';
function field(body,from={lat:0,lon:0},source=null){
 const land=createLandingGround(body,{...from,yaw:0,hasAPC:true});
 const s=source&&!source.journal?source:{role:'marine',survey:{beacons:[]}};
 const domain=createTraverseDomain(s,land,source),p={...v(0,0,0),yaw:0,pitch:0};
 return {land,s,domain,p};
}

test('A dormant beacon and two dropped weapons survive a full orbit of a moon on foot, including a save on the far side',()=>{
 const body=get('styx'),from={lat:1.55,lon:Math.PI-.03};
 let {s,domain:d,p,land}=field(body,from);
 const gun=createUscmArsenalLoadout(),a=gun.state.activeWeapon;
 s.survey.beacons.push({...v(3,0,1),id:1});
 const first=gun.dropWeapon({...v(-2,1.64,.6),yaw:.03,time:1});
 const stamps=new Map(),steps=100;
 for(let i=1;i<=steps;i++){
  const to=moveSurface(from,0,2*Math.PI*i/steps);
  Object.assign(p,land.current.project({...to,yaw:.52,pitch:.1}));
  const next=d.nextFrame(p);
  assert.ok(next || !land.away);
  if(next)d.move(next,({position,transfer})=>{
   position(p,true);
   for(const a of s.survey.beacons)position(a);
   gun.projectGround(q=>({...q,...transfer(q)}));
  });
  const result=land.observe(p);
  near(measureSurface(body,to,result).distanceM,0,.001);near(angular(result.yaw,.52),0,.0001);
  near(result.pitch,.1,.0001);near(d.route(p,from).distance,measureSurface(body,to,from).distanceM,.001);
  const old=gun.dropped[0];assert.equal(old.id,first.id);assert.equal(old.weapon,a);
  if(i===14){
   const b=gun.dropWeapon({...p,time:2});stamps.set(b.id,d.where(p));
  }
  if(i===steps/2){
   assert.ok(d.parked(gun.dropped[1]));assert.ok(!d.active(old));
   const snapshot=copy(s);land.dispose();
   const restored=field(body,from,snapshot);
   land=restored.land;s=restored.s;d=restored.domain;
  }
  if(i>14){
   const second=gun.dropped[1];near(measureSurface(body,d.where(second),stamps.get(second.id)).distanceM,0,.0001);
  }
 }
 assert.equal(land.away,false);near(separation(s.survey.beacons[0],v(3,0,1)),0,.000001);
 near(separation(gun.dropped[0],v(-2,1.64,.6)),0,.000001);assert.equal(gun.recoverWeapon(a).id,first.id);
 assert.deepEqual(d.journal().parked,[]);land.dispose();
});

test('Bad frame, duplicate address, invalid directions and bad odometer do not survive loading',()=>{
 const b=get('moon'),start={lat:.54,lon:Math.PI};
 const {s,land}=field(b,start);
 const bad=fn=>{const snap=copy(s);fn(snap.traverse);assert.throws(()=>field(b,start,snap),/Invalid/);};
 bad(t=>t.frame={lat:6,lon:0});bad(t=>t.shift=-1);bad(t=>t.metres=Infinity);bad(t=>t.target={id:'a',lat:0,lon:0});
 const address={lat:0,lon:0,altitudeM:12,index:1};
 bad(t=>t.parked=[address,copy(address)]);bad(t=>t.parked=[{...address,index:1e6}]);land.dispose();
});

import {createPlanetScatter} from '../src/spee/game/planet-scatter.mjs';
import {depositId} from '../src/spee/game/planet-cells.mjs';
import {direction as cube} from '../src/spee/core/terrain.mjs';

test('Sector ownership survives an antimeridian, a cube corner, the equator and the original local chart',()=>{
 const body=get('OR-17'),f=field(body),l=f.land;
 const scatter=createPlanetScatter(l,'revisit');
 const snap=p=>{
  for(let i=0;i<50;i++)scatter.update(p);
  assert.ok(scatter.stats().cells<=81&&scatter.stats().objects<=16*81);
  const a=scatter.objects;
  assert.equal(new Set(a.map(q=>q.id)).size,a.length);
  for(const q of a){
   assert.ok(!q.offWindow);assert.ok(depositId(q.id));
   near(q.y,l.ground(q.x,q.z),.001);
  }
  return copy(a).sort((a,b)=>a.id.localeCompare(b.id));
 };
 const corner=cube('px',1,1);
 for(const target of [{lat:.5,lon:Math.PI},{lat:Math.PI/2,lon:-1},{lat:Math.asin(corner[1]),lon:Math.atan2(corner[0],corner[2])},
  moveSurface(l.home.center,0,1800/body.radiusM),moveSurface(l.home.center,0,6024/body.radiusM)]){
  l.useFrame(createDatum(body,target,TRAVERSE.offset));
  const p={x:TRAVERSE.offset,y:0,z:0},initial=snap(p);
  assert.ok(initial.length>40);const first=[...scatter.resources.values()][0];assert.ok(first);
  const next=moveSurface(target,1,680/body.radiusM);
  l.useFrame(createDatum(body,next,TRAVERSE.offset));
  snap(p);assert.ok(!scatter.resources.has(first.id));
  const remote=scatter.resolve(first.id);near(remote.geo.lat,first.geo.lat,1e-10);near(remote.geo.lon,first.geo.lon,1e-10);
  l.useFrame(createDatum(body,target,TRAVERSE.offset));assert.deepEqual(snap(p),initial);
 }
 assert.equal(scatter.resolve('px.99999999,0/1'),null);
 scatter.dispose();l.dispose();
});

import {createRegionSurvey} from '../src/spee/game/planet-region.mjs';
import {planetCell} from '../src/spee/game/planet-cells.mjs';

test('Sector discovery needs actual contact. Its bounded mask deduplicates pole aliases and survives the surface journal',()=>{
 for(const y of [-Math.PI/2,Math.PI/2]){
  const i=planetCell({lat:y,lon:0},64);
  for(const x of [-Math.PI,-1,0,1,Math.PI])assert.equal(planetCell({lat:y,lon:x},64),i);
 }
 assert.equal(planetCell({lat:.2,lon:Math.PI},64),planetCell({lat:.2,lon:-Math.PI},64));
 const body=get('OR-17'),f=field(body);
 const regions=createRegionSurvey(f.s,f.domain);
 regions.step(f.p);assert.equal(regions.count,0);
 f.p.grounded=true;regions.step(f.p);assert.equal(regions.count,1);
 f.s.role='ship';f.p.x=800;regions.step(f.p);assert.equal(regions.count,1);
 f.s.role='apc';regions.step(f.p);assert.equal(regions.count,2);
 for(let i=1;i<=180;i++){
  const target=moveSurface(f.land.home.center,1.56,2*Math.PI*i/180);
  f.land.useFrame(createDatum(body,target,TRAVERSE.offset));
  f.s.traverse.shift++;Object.assign(f.p,{x:TRAVERSE.offset,z:0});
  regions.step(f.p);
 }
 const count=regions.count;assert.ok(count>130);
 assert.equal(f.s.traverse.discoveries.length,12);
 const journal=f.domain.journal();
 assert.ok(journal.regions.length<=829);
 const returned=field(body,{lat:0,lon:0},{journal:true,traverse:copy(journal)});
 const known=createRegionSurvey(returned.s,returned.domain);
 assert.equal(known.count,count);returned.p.grounded=true;known.step(returned.p);assert.equal(known.count,count);
 for(const bad of [[.5],[-1],[1<<30],Array(830).fill(0)]){
  returned.domain.t.regions=bad;
  assert.throws(()=>createRegionSurvey(returned.s,returned.domain),/Invalid/);
 }
 f.land.dispose();returned.land.dispose();
});
