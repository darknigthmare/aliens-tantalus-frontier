import test from 'node:test';
import assert from 'node:assert/strict';
import {DATES,VECTORS,RING_DATES,RING_VECTORS} from './fixtures/solar-jpl-v226.mjs';
import {AU_M,DAY_S,G_SI,J2000_JD,SOLAR_SYSTEM as sys,gravityAt,solarBody,solarPosition,
 solarVelocity,solarOffset,surfaceFrame} from '../src/spee/game/solar-system.mjs';
import {WGS84,earthFrame,geodeticPosition,geodeticCoordinates,longitudeRad,wgsCurvature,
 genericRotation,globalDirection,localDirection,spinVelocity} from '../src/spee/game/solar-geodesy.mjs';
import {CORRECTIONS} from '../src/spee/game/solar-moon-corrections.mjs';
import {projection} from '../src/spee/earth/shapes.mjs';
import {toVector} from '../src/spee/game/sol.mjs';
import {terrainPoint} from '../src/spee/game/planet-terrain.mjs';

const all=[sys.star,...sys.bodies],rad=Math.PI/180;
const epoch=jd=>(jd-J2000_JD)*DAY_S;
const start=epoch(2518535.5);
const v=(x,y,z)=>({x,y,z});
const dot=(p,q)=>p.x*q.x+p.y*q.y+p.z*q.z;
const cross=(p,q)=>v(p.y*q.z-p.z*q.y,p.z*q.x-p.x*q.z,p.x*q.y-p.y*q.x);
const diff=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
const norm=p=>Math.hypot(p.x,p.y,p.z);
const distance=(p,q)=>norm(diff(p,q));
const close=(a,b,tol,why='')=>assert.ok(Math.abs(a-b)<=tol,`${why} · ${a} vs ${b}, tolerance ${tol}`);

test('catalogue SI de Sol, types, parents, dimensions et champs physiques',()=>{
 assert.equal(sys.id,'sol');assert.equal(sys.star.id,'sun');assert.equal(sys.star.parentId,null);
 for(const [type,n] of Object.entries({star:1,planet:8,dwarf:5,asteroid:2,satellite:46}))
  assert.equal(all.filter(b=>b.type===type).length,n);
 for(const key of ['id','naif','seed'])assert.equal(new Set(all.map(b=>b[key])).size,all.length);
 for(const b of all){
  assert.ok(Object.isFrozen(b)&&Object.isFrozen(b.spin)&&Object.isFrozen(b.axis));
  assert.equal(solarBody(b.id),b);assert.ok(b.fr&&b.en&&b.name);
  assert.ok(b.radiusM>0&&b.equatorialRadiusM>=b.radiusM&&b.massKg>0&&Number.isFinite(b.rotationS)&&b.rotationS);
  close(b.mu,b.massKg*G_SI,b.mu*5e-16,b.id);
  close(gravityAt(b),b.gravity,1e-12,b.id);
  close(gravityAt(b,b.radiusM),b.gravity*.25,1e-12);
  close(b.escapeMps,Math.sqrt(b.radiusM*b.gravity*2),1e-8);
  assert.equal(b.landable,!['star','gas'].includes(b.kind));
  if(b.parentId){
   const parent=solarBody(b.parentId);
   assert.ok(parent&&b.orbitM>parent.radiusM+b.radiusM&&b.periodS>0);
   assert.equal(parent.id==='sun',b.kind!=='moon');
  }
  const a=b.atmosphere;
  if(!a){assert.equal(b.pressurePa,0);continue;}
  assert.ok(a.pressurePa>0&&a.pressurePa===b.pressurePa&&a.temperatureK>0&&a.molarMassKgMol>0);
  close(Object.values(a.composition).reduce((s,n)=>s+n,0),1,1e-12,b.id);
  close(a.scaleHeightM*a.molarMassKgMol*b.gravity/a.temperatureK,8.31446261815324,1e-10);
 }
 assert.equal(AU_M,149597870700);assert.equal(solarBody('earth').pressurePa,101325);
 close(solarBody('earth').gravity,9.82,.01);close(solarBody('moon').gravity,1.625,.01);
 assert.deepEqual(all.filter(b=>b.massEstimated).map(b=>b.id).sort(),['kerberos','nereid','styx']);
 assert.equal(solarBody('absent'),null);assert.throws(()=>solarPosition('absent'));
 assert.throws(()=>solarPosition('mars',NaN));assert.throws(()=>gravityAt(sys.star,-sys.star.radiusM));
});

test('220 vecteurs JPL, contrôles du 1er janvier 2000, 2030, 2179 puis du 1er juin 2183 TDB',()=>{
 assert.equal(Object.keys(VECTORS).length,55);assert.equal(DATES.length,4);
 assert.equal(start,(Date.UTC(2183,5,1)-Date.UTC(2000,0,1,12))/1000);
 for(const [id,rows] of Object.entries(VECTORS)){
  const b=solarBody(id),sat=b.kind==='moon';
  assert.equal(rows.length,4);
  for(const [i,row] of rows.entries()){
   const t=epoch(DATES[i]),[x,y,z,vx,vy,vz]=row;
   const p=v(x,y,z),u=v(vx/1000,vy/1000,vz/1000),reason=id+' JD '+DATES[i];
   const q=solarOffset(b,t),w=solarVelocity(b,t),local=sat?diff(w,solarVelocity(b.parentId,t)):w;
   const error=distance(p,q);
   const maxRelative=!sat ? .00006 : b.naif>901 ? .031 : .0065;
   close(error/norm(p),0,maxRelative,reason);
   close(distance(u,local),0,sat?80:2,reason);
   if(id==='moon')close(error,0,65000,reason);
   if(id==='earth')close(error,0,2000000,reason);
   if(b.naif>=2000000)close(error,0,700000,reason);
   if(i===3){
    if(!sat)close(error,0,4000000,reason);
    if(id==='earth')close(error,0,750000,reason);
    if(['titan','triton'].includes(id))close(error,0,60000,reason);
   }
   if(sat)close(distance(q,diff(solarPosition(id,t),solarPosition(b.parentId,t))),0,.005,reason);
  }
 }
});

test('trajectoires déterministes, bornées, sans coupure aux changements de fenêtre',()=>{
 const times=[-36525*2,-36525*1.9,-365.25*150,0,365.25*40,365.25*50,365.25*150,365.25*200,
  365.25*450,365.25*500].map(d=>d*DAY_S).concat(start);
 for(const b of all){
  for(const t of times){
   const p=solarOffset(b,t),r=norm(p),q=solarPosition(b,t);
   assert.deepEqual(q,solarPosition(b.id,t));
   assert.ok(Number.isFinite(r)&&Number.isFinite(norm(q)),b.id);
   if(!b.parentId){assert.equal(r,0);continue;}
   assert.ok(r>solarBody(b.parentId).radiusM+b.radiusM,b.id);
   assert.ok(Math.abs(r/b.orbitM-1)<b.eccentricity+.1,b.id);
   assert.ok(distance(solarPosition(b,t-.001),solarPosition(b,t+.001))<180,b.id);
  }
  if(b.kind!=='moon'||b.id==='moon')continue;
  const rows=CORRECTIONS[b.naif];
  assert.ok(rows.length>=12&&rows.length%6===0,b.id);
  for(let i=0;i<rows.length;i+=6){
   if(i)assert.ok(rows[i]>rows[i-6],b.id);
   const t=rows[i]*DAY_S;
   assert.ok(distance(solarOffset(b,t-.01),solarOffset(b,t+.01))<700,b.id);
  }
 }
});

test('rotation des pôles, signes rétrogrades, inverse et vitesse locale sur les 62 corps',()=>{
 for(const b of [...all,{axis:v(1,1,0),prime:1.13,rotationS:-2367},{axis:v(0,0,-1),rotationS:9}]){
  for(const t of [0,start]){
   const f=surfaceFrame(b,t),p=v(28.3,-278,31);
   for(const a of [f.x,f.y,f.z])close(norm(a),1,1e-12);
   close(distance(cross(f.x,f.y),f.z),0,1e-12,'orthogonal');
   close(distance(localDirection(f,globalDirection(f,p)),p),0,1e-10);
   close(distance(surfaceFrame(b,t+b.rotationS).z,f.z),0,1e-6,b.id);
   close(distance(surfaceFrame(b,t+b.rotationS/4).z,f.x),0,1e-6,b.id);
   const u=spinVelocity(b,f,p);close(dot(u,f.y),0,1e-10);
   close(norm(u),Math.hypot(p.x,p.z)*2*Math.PI/Math.abs(b.rotationS),1e-8);
  }
 }
 assert.equal(solarBody('venus').rotationS<0,true);
 const earth=solarBody('earth'),f=surfaceFrame(earth,0);
 close(Math.acos(f.y.y)/rad,23.439,.001);close(norm(spinVelocity(earth,f,v(0,0,WGS84.equatorialM))),465.1,.1);
 close(norm(spinVelocity({},genericRotation({}),v(1,0,0))),0,1e-12);
 assert.throws(()=>genericRotation({axis:v(0,0,0)}));
});

test('WGS84 métrique, ENU local, pôles, antéméridien et coordonnées cartographiques du globe V223',()=>{
 const earth=solarBody('earth');
 close(WGS84.polarM,6356752.31424518,.000001);
 assert.deepEqual(geodeticPosition(0,0),v(0,0,6378137));
 close(distance(geodeticPosition(0,Math.PI/2),v(6378137,0,0)),0,1e-8);
 close(distance(geodeticPosition(Math.PI/2,1.5),v(0,WGS84.polarM,0)),0,1e-8);
 for(const latD of [-90,-84,-45.123,0,1.23,48.857,64.9,89.999,90]){
  const lat=latD*rad,C=wgsCurvature(lat);
  for(const lonD of [-540,-180,-.6,0,140,180,359]){
   const lon=lonD*rad,P=projection(latD,lonD),[east,north]=P.metres(lonD+1,latD-1);
   close(east,C.eastM*rad,1e-7);close(north,C.northM*rad,1e-7);
   const f=earthFrame(lat,lon),p=terrainPoint(earth,lat,lon,0);
   close(distance(v(...toVector(latD,lonD)),f.up),0,1e-12);
   close(distance(v(...p.map(c=>c/earth.radiusM)),f.up),0,1e-12);
   const target={east:1625.5,north:-300.123,up:2.3},sample=f.toLocal(f.toFixed(target));
   for(const k of Object.keys(target))close(sample[k],target[k],2e-8);
   for(const h of [-410,0,8812,410000,35786000]){
    const q=geodeticCoordinates(geodeticPosition(lat,lon,h));
    close(q.lat,lat,1e-12);close(q.heightM,h,1e-7);
    if(Math.abs(latD)!==90)close(longitudeRad(q.lon-lon),0,1e-12);
   }
  }
 }
 assert.equal(longitudeRad(Math.PI),-Math.PI);
 assert.throws(()=>geodeticPosition(2,0));assert.throws(()=>geodeticCoordinates(v(0,0,0)));
 assert.throws(()=>longitudeRad(Infinity));assert.throws(()=>earthFrame(0,0).toFixed({east:1,north:NaN}));
});

test('24 états des petites lunes de Saturne, puis échange des orbites de Janus et Épiméthée',()=>{
 assert.equal(Object.keys(RING_VECTORS).length,6);
 for(const [id,rows] of Object.entries(RING_VECTORS)){
  for(const [i,[x,y,z,vx,vy,vz]] of rows.entries()){
   const t=epoch(RING_DATES[i]),target=v(x,y,z),speed=v(vx/1000,vy/1000,vz/1000);
   close(distance(solarOffset(id,t),target)/norm(target),0,.007,id);
   close(distance(diff(solarVelocity(id,t),solarVelocity('saturn',t)),speed),0,65,id);
  }
 }
 const janus=solarBody('janus'),epi=solarBody('epimetheus');
 assert.equal(janus.periodS,epi.periodS);
 let minimum=Infinity,maximum=0;
 for(let day=-2920;day<2920;day++){
  const t=start+day*DAY_S;
  const gap=distance(solarOffset(janus,t),solarOffset(epi,t));
  minimum=Math.min(gap,minimum);maximum=Math.max(gap,maximum);
 }
 assert.ok(minimum>5e6&&minimum<25e6&&maximum>2.9e8);
});
