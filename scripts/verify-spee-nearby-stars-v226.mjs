import test from 'node:test';
import assert from 'node:assert/strict';
import {NEARBY_STARS as stars,nearbyStar,stellarCoordinates} from '../src/spee/game/nearby-stars.mjs';
import {AU_M,G_SI,DAY_S,SOLAR_SYSTEM as sys} from '../src/spee/game/solar-system.mjs';
import {LIGHT_YEAR} from '../src/spee/core/spatial.mjs';

const planets=stars.flatMap(s=>s.planets),objects=[...stars,...planets],rad=Math.PI/180;
const near=(a,b,e)=>assert.ok(Math.abs(a-b)<=e,`${a} vs ${b} ± ${e}`);
const gap=(s,t)=>Math.hypot(s.x-t.x,s.y-t.y,s.z-t.z);
test('149 étoiles mesurées à moins de 100 al, identifiants distincts et provenance durable',()=>{
 assert.equal(stars.length,149);assert.equal(stars.filter(s=>s.planets.length).length,100);
 assert.equal(planets.length,209);
 assert.equal(new Set(objects.map(o=>o.id)).size,objects.length);
 assert.equal(new Set(objects.map(o=>o.sourceRef)).size,objects.length);
 assert.equal(nearbyStar('sol'),null);
 for(const q of objects){
  assert.match(q.id,/^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(q.fr&&q.name&&q.en&&q.sourceRef&&q.catalogName);
  assert.ok(Object.isFrozen(q)&&Object.isFrozen(q.sourceRefs)&&Object.isFrozen(q.estimates));
  for(const [k,v] of Object.entries(q.sourceRefs))assert.ok(v||q.estimates.includes(k),q.id+' '+k);
  assert.ok(q.massKg>0&&q.radiusM>0);
 }
 for(const [i,s] of stars.entries()){
  assert.equal(nearbyStar(s.id),s);
  assert.ok(s.temperatureK>2000&&s.temperatureK<12000&&s.spectralType);
  assert.ok(s.distanceLy>4&&s.distanceLy<100);
  if(i)assert.ok(s.distanceLy>=stars[i-1].distanceLy);
  near(Math.hypot(s.x,s.y,s.z),s.distanceLy,1e-12);
  near(s.distanceLy*s.parallaxMas*LIGHT_YEAR/AU_M,1000*648000/Math.PI,1e-6);
  assert.ok(Object.isFrozen(s.planets));
 }
 assert.ok(stars.at(-1).distanceLy>99);
});
test('les axes célestes et la rotation équatoriale coïncident avec ceux de Sol',()=>{
 const a=stellarCoordinates(0,0,1),p=stellarCoordinates(0,Math.PI/2,1),east=stellarCoordinates(Math.PI/2,0,1);
 near(gap(a,{x:0,y:0,z:1}),0,1e-14);
 near(gap(p,sys.bodies.find(b=>b.id==='earth').axis),0,1e-12);
 near(Math.atan2(-east.y,east.x)/rad,23.439281,1e-5);
 near(gap(stellarCoordinates(Math.PI/2,84381.412/3600*rad,1),{x:1,y:0,z:0}),0,1e-12);
 assert.throws(()=>stellarCoordinates(0,2,1));assert.throws(()=>stellarCoordinates(-1,0,-1));
});
test('repères J2000 de Proxima, Barnard, Sirius et des deux étoiles de Zeta Reticuli',()=>{
 const expected=[
  ['proxima-centauri',217.42894,-62.67949,4.244],['barnard',269.45208,4.69336,5.958],
  ['alpha-centauri-a',219.90206,-60.83399,4.344],['alpha-centauri-b',219.89610,-60.83753,4.344],
  ['sirius',101.28716,-16.71612,8.601],['epsilon-eridani',53.23269,-9.45826,10.502],
  ['tau-ceti',26.01701,-15.93748,11.912],
  ['zeta1-reticuli',49.44235,-62.57532,39.285],['zeta2-reticuli',49.55341,-62.50636,39.267]];
 for(const [id,ra,dec,d] of expected){
  const q=nearbyStar(id);near(q.ra/rad,ra,2e-5);near(q.dec/rad,dec,2e-5);near(q.distanceLy,d,.001);
 }
 const one=nearbyStar('zeta1-reticuli'),two=nearbyStar('zeta2-reticuli');
 near(two.x,-1.19853,.0001);near(two.y,-37.44571,.0001);near(two.z,11.76017,.0001);
 near(gap(one,two),.0614,.0002);
 assert.ok(gap(nearbyStar('alpha-centauri-a'),nearbyStar('alpha-centauri-b'))>.0003);
 assert.equal(stars.filter(s=>s.catalogName==='GJ 411').length,0);
 assert.equal(nearbyStar('lalande-21185').planets.length,2);
});
test('masses minimales, observations, valeurs calculées et limites des orbites connues',()=>{
 assert.equal(planets.filter(p=>p.minimumMass).length,124);
 assert.equal(planets.filter(p=>p.estimates.includes('radiusM')).length,158);
 assert.equal(planets.filter(p=>p.estimates.includes('eccentricity')).length,25);
 for(const name of ['zeta1-reticuli','zeta2-reticuli','tau-ceti'])assert.deepEqual(nearbyStar(name).planets,[]);
 assert.equal(nearbyStar('trappist-1').planets.length,7);
 assert.equal(nearbyStar('barnard').planets.length,4);
 const p=nearbyStar('proxima-centauri').planets.find(b=>b.id==='proxima-centauri-b');
 near(p.periodS/DAY_S,11.19,.02);near(p.orbitM/AU_M,.048,.002);
 assert.ok(p.minimumMass&&p.estimates.includes('radiusM')&&p.estimates.includes('massKg'));
 for(const s of stars)for(const [i,b] of s.planets.entries()){
  assert.equal(b.parentId,s.id);assert.equal(b.minimumMass,b.massMethod==='Msini');
  assert.ok(b.orbitM*(1-b.eccentricity)>s.radiusM+b.radiusM&&b.eccentricity>=0);
  assert.ok(b.gravity>0&&b.periodS>0);
  if(i)assert.ok(s.planets[i-1].orbitM<b.orbitM);
  const ratio=4*Math.PI**2*b.orbitM**3/(G_SI*(s.massKg+b.massKg)*b.periodS**2);
  assert.ok(ratio>.8&&ratio<1.23,b.id+' · '+ratio);
 }
});
