import test from 'node:test';
import assert from 'node:assert/strict';
import {roomLighting} from '../src/spee/core/compartments.mjs';
import {
 GRID_UNIT_M,
 COLONY_KITS,
 CITYBUILDER_STRUCTURES_V167,
 getStructureProfile,
 createColonyGrid,
 placeColonyStructure,
 colonyResourceBudget,
 buildColonyCompartmentNetwork
} from '../src/spee/core/citybuilder-catalog.mjs';

test('City Builder catalog contains exactly 65 unique V167 structures across 10 categories on 5m grid',()=>{
 assert.equal(GRID_UNIT_M,5);
 assert.equal(CITYBUILDER_STRUCTURES_V167.length,65);
 const ids=new Set(CITYBUILDER_STRUCTURES_V167.map(s=>s.id));
 assert.equal(ids.size,65);
 const categories=new Set(CITYBUILDER_STRUCTURES_V167.map(s=>s.category));
 assert.equal(categories.size,10);
 const proc=getStructureProfile('CB-SUP-06');
 assert.equal(proc.widthM,60);
 assert.equal(proc.depthM,60);
 assert.equal(Object.keys(COLONY_KITS).length,3);
});

test('5m grid placement enforces non-overlap, tier gate, kit costs, 5-flow budget, and compartments.mjs bridge',()=>{
 let colony=createColonyGrid('ophir-solstice-1',{tier:2,civilCredits:2000});
 // Tier 4 Atmospheric Processor rejected on Tier 2 colony
 assert.throws(()=>placeColonyStructure(colony,{instanceId:'ap1',profileId:'CB-SUP-06',kit:'wy',gx:0,gz:0}),/Colony tier too low/);

 colony=placeColonyStructure(colony,{instanceId:'gen1',profileId:'CB-SUP-01',kit:'wy',gx:0,gz:0});
 assert.equal(colony.civilCredits,2000-Math.round(340*1.15));
 // Overlapping footprint rejected
 assert.throws(()=>placeColonyStructure(colony,{instanceId:'hab-bad',profileId:'CB-HAB-01',kit:'seegson',gx:2,gz:1}),/Grid plot occupied/);

 colony=placeColonyStructure(colony,{instanceId:'hab1',profileId:'CB-HAB-01',kit:'seegson',gx:4,gz:0});
 colony=placeColonyStructure(colony,{instanceId:'o2',profileId:'CB-SUP-03',kit:'frontier',gx:8,gz:0});
 colony=placeColonyStructure(colony,{instanceId:'h2o',profileId:'CB-SUP-04',kit:'frontier',gx:12,gz:0});

 const budget=colonyResourceBudget(colony);
 assert.equal(budget.viable,true);
 assert.equal(budget.housing,4);
 assert.ok(budget.energy>0&&budget.oxygen>0&&budget.water>0);

 const net=buildColonyCompartmentNetwork(colony);
 assert.equal(roomLighting(net,'hab1'),'normal');

 // Power deficit automatically flips general colony compartments into emergency lighting
 colony={...colony,structures:colony.structures.map(s=>s.instanceId==='gen1'?{...s,enabled:false}:s)};
 const outageNet=buildColonyCompartmentNetwork(colony);
 assert.equal(roomLighting(outageNet,'hab1'),'emergency');
});
