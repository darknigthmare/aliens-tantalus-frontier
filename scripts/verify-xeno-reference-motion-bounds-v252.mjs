import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {XENO_REFERENCE_ANIMATIONS_V252 as animations,getXenoReferenceFrameLayoutV252} from '../src/xeno-reference-animation-v252.js';
import {ENEMY_REFERENCE_VARIANTS_V251 as profiles} from '../src/enemy-reference-variants-v251.js';
import {createUserCasteActorV87,getUserPoseVisibleBoundsV95,confineUserPoseToHabitatV95} from '../src/enemy-user-pose-runtime-v87.js';
import {createXenoTrialsMatchV96,stepXenoTrialsMatchV96,restoreXenoTrialsHordeMatchV180} from '../src/xeno-trials-engine-v96.js';
import {getXenoTrialsFlightLimitsV251,validXenoTrialsFlightV251} from '../src/xeno-trials-flight-v251.js';
import {getXenoTrialsVisualEnvelopeV119,getXenoTrialsVisualSourceEnvelopeV252} from '../src/xeno-trials-scale-v110.js';
import {getXenoTrialsArtV96,XENO_TRIALS_FIGHTERS_V96} from '../src/xeno-trials-data-v96.js';
import {getXenoTrialsRenderMetricsV110} from '../src/xeno-trials-scale-v110.js';
import {XENO_TRIALS_ARENA_V105 as arena} from '../src/xeno-trials-geometry-v105.js';
import {createXenoTrialsDuelCheckpointV197} from '../src/xeno-trials-duel-checkpoint-v197.js';
import {createXenoTrialsHordeCheckpointV186} from '../src/xeno-trials-horde-checkpoint-v186.js';
import {createXenoTrialsReplayPlayerV232} from '../src/xeno-trials-replay-v232.js';
const legacyBytes=readFileSync(new URL('./fixtures/xeno-reference-legacy-v251.json',import.meta.url));
const legacy=JSON.parse(legacyBytes),clone=value=>JSON.parse(JSON.stringify(value));
const flyers=['xeno-flying-azure','xeno-flying-crown','queen-four-wings-flying'];
const inside=(box,volume)=>box.left>=volume.left-1e-6&&box.right<=volume.right+1e-6&&box.top>=volume.top-1e-6&&box.bottom<=volume.bottom+1e-6;
test('motion-envelope verification requires all22native atlases and the exactV251 producer',()=>{
  assert.equal(animations.length,22);assert.equal(legacy.producerCommit,'a2b3e25541a5a9af57d04689c4d8eede71288b43');assert.equal(legacy.fixtures.length,3);
});
test('all202 preceding fighters retain their exact historical visual envelope on both facings',()=>{
  const additions=new Set(profiles.map(profile=>profile.id));let count=0;
  for(const entry of XENO_TRIALS_FIGHTERS_V96){
    if(additions.has(entry.profileId))continue;count++;
    for(const facing of [-1,1]){
      const fighter={id:entry.id,variant:entry.variants?.[0]??null,x:420,y:120,facing};
      assert.deepEqual(getXenoTrialsVisualEnvelopeV119(fighter),getXenoTrialsVisualSourceEnvelopeV252(fighter));
    }
  }
  assert.equal(count,202);
});
for(const slug of flyers){
  test(`${slug}: real native travel confines every mirrored pose at all arena edges`,()=>{
    const id='reference-v195-'+slug,row=animations.find(entry=>entry.slug===slug);assert.ok(row);
    const match=createXenoTrialsMatchV96({playerId:id,opponentId:'runner',introSeconds:0,roundSeconds:180,
      exhibitionV232:{mode:'duel',controls:'local',assists:false}}),fighter=match.fighters[0];
    const art=getXenoTrialsArtV96(id),metrics=getXenoTrialsRenderMetricsV110(id);
    for(const input of [{left:true,jump:true},{right:true,guard:true}])for(let tick=0;tick<2000;tick++){
      stepXenoTrialsMatchV96(match,1/120,input,{});
      assert.equal(validXenoTrialsFlightV251(fighter,arena),true);
      const envelope=getXenoTrialsVisualEnvelopeV119(fighter);
      assert.ok(envelope.left>=arena.left-1e-6&&envelope.right<=arena.right+1e-6
        &&envelope.bottom>=-1e-6&&envelope.top<=arena.height+1e-6);
    }
    for(const facing of [-1,1])for(const frame of row.frames){
      const bounds=getXenoReferenceFrameLayoutV252(art,row,frame,{height:metrics.height,x:fighter.x,y:450-fighter.y,anchor:'opaque-bottom',facing}).bounds;
      assert.ok(inside(bounds,{left:arena.left,right:arena.right,top:450-arena.height,bottom:450}));
    }
    const p=profiles.find(p=>p.basename===slug),actor=createUserCasteActorV87({id:'lab-edge',profileId:p.id},700),volume={x:0,y:0,w:2880,h:720};
    // Explicit extreme-position fixture exercises the real confinement owner.
    for(const facing of [-1,1]){
      actor.x=-1e6;actor.y=1e6;actor.facing=facing;assert.equal(confineUserPoseToHabitatV95(actor,volume),true);
      const visible=getUserPoseVisibleBoundsV95(actor);
      assert.ok(visible.x>=-1e-6&&visible.y>=-1e-6&&visible.x+visible.w<=2880+1e-6&&visible.y+visible.h<=720+1e-6);
      for(const frame of row.frames){const bounds=getXenoReferenceFrameLayoutV252(p,row,frame,{x:actor.x+actor.w/2,y:actor.y+actor.h/2,facing}).bounds;
        assert.ok(inside(bounds,{left:0,right:2880,top:0,bottom:720}));}
    }
  });
  test(`${slug}: an actual full-HPV251 edge checkpoint reloads softly without editing its source or action/resources`,()=>{
    const original=legacy.fixtures.find(entry=>entry.id==='reference-v195-'+slug),before=clone(original);
    const admitted=createXenoTrialsDuelCheckpointV197(original.checkpoint.snapshot,original.ticket);assert.ok(admitted);
    const a=original.checkpoint.snapshot.fighters[0],b=admitted.snapshot.fighters[0];
    assert.equal(a.hp,{ 'xeno-flying-azure':220,'xeno-flying-crown':270,'queen-four-wings-flying':355 }[slug]);
    assert.ok(a.attack,'Captured nativeV251 special is still in progress.');assert.deepEqual(a.attack,b.attack);
    const withoutPosition=value=>Object.fromEntries(Object.entries(value).filter(([key])=>!['x','y'].includes(key)));
    assert.deepEqual(withoutPosition(b),withoutPosition(a));assert.deepEqual(original,before);
    assert.equal(validXenoTrialsFlightV251(b,arena),true);
    const limits=getXenoTrialsFlightLimitsV251(b,arena);
    assert.equal(b.x,Math.max(limits.minimumX,Math.min(limits.maximumX,a.x)));
    assert.equal(b.y,Math.max(limits.minimumAltitude,Math.min(limits.maximumAltitude,a.y)));
  });
  test(`${slug}: an old replay either verifies exactly or stops explicitly at divergence`,()=>{
    const record=legacy.fixtures.find(entry=>entry.id==='reference-v195-'+slug).replay,before=clone(record);
    const player=createXenoTrialsReplayPlayerV232(record);assert.ok(player);
    const complete=player.step(record.operations),view=player.getView();
    if(complete){assert.equal(view.verified,true);assert.equal(player.getDigest(),record.finalHash);}
    else{assert.equal(view.verified,false);assert.equal(view.paused,true);assert.equal(view.issue,'state-divergence');assert.equal(player.getVerdict(),null);}
    assert.equal(view.rewardEligible,false);assert.deepEqual(record,before);
  });
  test(`${slug}: nativeV251 horde checkpoint admission and engine restore retain resources and source bytes`,()=>{
    const record=legacy.fixtures.find(entry=>entry.id==='reference-v195-'+slug),snapshot=record.hordeCheckpoint.snapshot,before=clone(snapshot);
    const checkpoint=createXenoTrialsHordeCheckpointV186(snapshot,record.hordeTicket);assert.ok(checkpoint);
    const restored=restoreXenoTrialsHordeMatchV180(snapshot);assert.ok(restored);
    for(const value of [checkpoint.snapshot,restored]){
      assert.equal(validXenoTrialsFlightV251(value.fighters[0],arena),true);
      assert.deepEqual(value.fighters[0].attack,snapshot.fighters[0].attack);
      const noPosition=fighter=>Object.fromEntries(Object.entries(fighter).filter(([key])=>!['x','y'].includes(key)));
      assert.deepEqual(noPosition(value.fighters[0]),noPosition(snapshot.fighters[0]));
      assert.deepEqual(value.hordeV180,snapshot.hordeV180);
    }
    assert.deepEqual(snapshot,before);
  });
}
test('the frozen legacy fixture bytes stay unchanged during all admissions',()=>assert.equal(
  createHash('sha256').update(readFileSync(new URL('./fixtures/xeno-reference-legacy-v251.json',import.meta.url))).digest('hex'),
  createHash('sha256').update(legacyBytes).digest('hex')));
