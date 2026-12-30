// Signed Human VERIFIED_1TO1 Approval Ledger for all 30 Canonical GLB 2.0 Assets (V85/V188/V190).
// Enforces zero automated self-certification: every asset starts PENDING_HUMAN_REVIEW (verified1To1Count === 0)
// and rejects any approval attempt unless reviewerKind === 'human' with primary reference + contact-sheet SHA-256.
import {CANONICAL_ASSET_SPECS_V184} from './glb-builder.mjs';

export const REVIEW_STATUSES=Object.freeze(['PENDING_HUMAN_REVIEW','CHANGES_REQUESTED','VERIFIED_1TO1']);

export function createHuman1To1ReviewLedger(checkpoint=null){
 const assetIds=Object.keys(CANONICAL_ASSET_SPECS_V184);
 const records=Object.fromEntries(assetIds.map(id=>[id,{
  assetId:id,
  status:'PENDING_HUMAN_REVIEW',
  reviewerId:null,
  reviewerKind:null,
  primaryReference:null,
  contactSheetSha256:null,
  reviewedAtIso:null,
  notes:''
 }]));

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.records||typeof checkpoint.records!=='object')throw Error('Invalid human review ledger checkpoint');
  for(const id of assetIds){
   const r=checkpoint.records[id];
   if(!r)continue;
   if(!REVIEW_STATUSES.includes(r.status))throw Error('Invalid review status for '+id);
   if(r.status==='VERIFIED_1TO1'&&r.reviewerKind!=='human')throw Error('Non-human VERIFIED_1TO1 certification forbidden for '+id);
   records[id]={...records[id],...r};
  }
 }

 return {
  get state(){
   const list=Object.values(records);
   const verified=list.filter(r=>r.status==='VERIFIED_1TO1');
   const pending=list.filter(r=>r.status==='PENDING_HUMAN_REVIEW');
   const changes=list.filter(r=>r.status==='CHANGES_REQUESTED');
   return {
    totalAssets:list.length,
    verified1To1Count:verified.length,
    pendingCount:pending.length,
    changesRequestedCount:changes.length,
    allVerified:verified.length===list.length,
    records:structuredClone(records)
   };
  },
  recordDecision(assetId,{status,reviewerId,reviewerKind,primaryReference,contactSheetSha256,reviewedAtIso,notes=''}={}){
   if(!Object.hasOwn(records,assetId))throw Error('Unknown canonical asset id: '+assetId);
   if(!REVIEW_STATUSES.includes(status))throw Error('Invalid review status: '+status);
   if(status==='VERIFIED_1TO1'){
    if(reviewerKind!=='human')return {ok:false,reason:'automated_self_certification_forbidden',assetId};
    if(typeof reviewerId!=='string'||reviewerId.trim().length<2)return {ok:false,reason:'missing_human_reviewer_id',assetId};
    if(typeof primaryReference!=='string'||primaryReference.trim().length<6)return {ok:false,reason:'missing_primary_reference',assetId};
    if(typeof contactSheetSha256!=='string'||!/^[a-f0-9]{64}$/.test(contactSheetSha256))return {ok:false,reason:'invalid_contact_sheet_sha256',assetId};
    if(typeof reviewedAtIso!=='string'||Number.isNaN(Date.parse(reviewedAtIso)))return {ok:false,reason:'invalid_review_timestamp',assetId};
   }
   records[assetId]={
    assetId,status,
    reviewerId:reviewerId??null,
    reviewerKind:reviewerKind??null,
    primaryReference:primaryReference??null,
    contactSheetSha256:contactSheetSha256??null,
    reviewedAtIso:reviewedAtIso??null,
    notes:String(notes??'')
   };
   return {ok:true,record:structuredClone(records[assetId]),verified1To1Count:this.state.verified1To1Count};
  },
  checkpoint(){
   return {version:1,records:structuredClone(records)};
  }
 };
}
