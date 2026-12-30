import test from 'node:test';import assert from 'node:assert/strict';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {surveyMissions,SURVEY_TOTAL} from '../src/spee/game/survey.mjs';
import {LANDMARKS,landmarkOf} from '../src/spee/game/landmarks.mjs';
import {LANDMARK_IDS} from '../src/spee/rendering/landmarks-view.mjs';
import {BODIES} from '../src/spee/rendering/structures.mjs';
import {CITYBUILDER_STRUCTURES_V167} from '../src/spee/core/citybuilder-catalog.mjs';
test('V204 every explored ground has its own landmark, drawn and planned',()=>{
 assert.equal(Object.keys(LANDMARKS).length,SURVEY_TOTAL);assert.deepEqual([...LANDMARK_IDS].sort(),Object.keys(LANDMARKS).sort());assert.equal(landmarkOf('ch02-silent-colony'),null);
 for(const [id,l] of Object.entries(LANDMARKS))for(const [x,z,w,,d] of l.solids)assert.ok(Math.hypot(x,z)<l.r&&Math.abs(x)+w/2<l.r+1.6&&Math.abs(z)+d/2<l.r+1.6,id);
});
test('V204 a landmark is levelled, clear of loose props, and never closes the way to an objective',()=>{
 for(const m of surveyMissions())for(const seed of [2179,7]){const s=createMissionSite(m,seed),l=s.landmark;assert.ok(l,m.id);
  for(const [dx,dz] of [[0,0],[6,0],[0,-6],[-5,5]])assert.ok(Math.abs(s.ground(l.x+dx,l.z+dz)-l.y)<1e-6,m.id);
  for(const p of s.props)assert.ok(Math.hypot(p.x-l.x,p.z-l.z)>=LANDMARKS[l.id].r,m.id+' '+p.kind);
  const n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);for(const p of s.points)assert.ok(f[n.snap(p.x,p.z)]>=0,m.id+' '+seed);
  assert.ok(f[n.snap(l.x,l.z-LANDMARKS[l.id].r-1)]>=0||f[n.snap(l.x+LANDMARKS[l.id].r+1,l.z)]>=0,m.id);}
});
test('V204 no two trades of the colony plan share a generic body',()=>{
 const special=/SUP-0[1268]|AGR-0[123]|IND-0[12]|DEF-0[12348]|SOC-0[45]|SPA-0[13]|LOG-0[123]/,all=CITYBUILDER_STRUCTURES_V167.map(p=>p.id);assert.equal(all.length,65);
 for(const id of all)assert.ok(BODIES[id]||special.test(id),id);for(const id of Object.keys(BODIES))assert.ok(all.includes(id)&&!special.test(id),id);
 assert.equal(new Set(Object.values(BODIES).map(String)).size,Object.keys(BODIES).length);
});
