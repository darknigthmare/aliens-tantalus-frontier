import test from 'node:test';
import assert from 'node:assert/strict';
import {CRT_JOURNAL_TABS,INPUT_PROFILES,mapGamepadSnapshot,formatDiegeticAudioSubtitle,createDiegeticUiController} from '../src/spee/core/diegetic-ui.mjs';
import {REVIEW_CAMERA_ANGLES,build1To1ReviewManifest} from './generate-spee-1to1-review-sheet-v186.mjs';

test('Unified CRT Mission Journal (6 tabs), Gamepad API mapper, and accessibility subtitles roundtrip cleanly',()=>{
 assert.equal(CRT_JOURNAL_TABS.length,6);
 assert.equal(INPUT_PROFILES.length,3);

 const ui=createDiegeticUiController();
 ui.setTab('expeditions_21');
 ui.setInputProfile('gamepad');
 ui.setHighContrast(true);
 ui.setTextScale(1.25);
 const sub=ui.pushAudioSubtitle('m314_ping',{distanceM:8.4,sector:'S4'});
 assert.equal(sub.displayed,true);
 assert.ok(sub.text.includes('8.4 m'));
 assert.ok(formatDiegeticAudioSubtitle('m314_jammed',{jammed:true}).includes('EMP'));

 // Gamepad deadzone filtering and button mapping
 const dead=mapGamepadSnapshot({axes:[0.05,-0.1,0.02],buttons:[]});
 assert.equal(dead.connected,true);
 assert.equal(dead.forward,0);
 assert.equal(dead.side,0);
 const active=mapGamepadSnapshot({axes:[0.8,-0.9,0.5],buttons:[{pressed:true},{pressed:false},{pressed:true},{pressed:true},{pressed:true},{pressed:false},{pressed:false},{pressed:true}]});
 assert.equal(active.forward,0.9);
 assert.equal(active.side,0.8);
 assert.equal(active.jump,true);
 assert.equal(active.interact,true);
 assert.equal(active.torch,true);
 assert.equal(active.weld,true);
 assert.equal(active.fire,true);

 const snap=JSON.parse(JSON.stringify(ui.checkpoint()));
 assert.deepEqual(createDiegeticUiController(snap).state,ui.state);
});

test('1:1 Visual Review Sheet covers all 30 GLB assets across 4 angles and LOD0-2 with zero false VERIFIED_1TO1 certification',()=>{
 assert.equal(REVIEW_CAMERA_ANGLES.length,4);
 const manifest=build1To1ReviewManifest();
 assert.equal(manifest.ok,true);
 assert.equal(manifest.totalAssets,30);
 assert.ok(manifest.animatedAssetCount>=6);
 assert.ok(manifest.maxMetricErrorM<=0.01);
 assert.equal(manifest.verified1To1Count,0);
 assert.equal(manifest.humanReviewRequired,true);
 assert.ok(manifest.entries.every(e=>e.humanReviewStatus==='PENDING_HUMAN_REVIEW'&&e.lodMonotonic&&e.hasUv));
});
