import { EARTH_DATA } from './alien-earth-data.js';
import { earthSignalFrameV19 } from './alien-earth-signals-pass19.js';
import { drawEarthSignalV19, drawEarthRasterPlateV12 } from './alien-earth-raster-v12.js';
import { drawReferenceHumanV11 } from './alien-earth-reference-art-v11.js';

// An editorial cross-reference in a terminal is neither a speaker assignment
// nor a new actor. Never infer authorship, presence or an outfit from a room.
const recordIndexV12=[
  ['R02','kirsh','Encadrement des hybrides'],
  ['R06','siberian','Équipe de Prodigy'],
  ['R09','curly','Groupe de secours'],
  ['R10','nibs','Groupe de secours'],
  ['R11','smee','Groupe de secours'],
  ['R12','slightly','Groupe de secours'],
  ['R17','clem','Équipage du Maginot'],
  ['R18','teng','Équipage du Maginot'],
  ['R19','petrovich','Équipage du Maginot'],
  ['R20','morrow','Chambre de survie'],
  ['R31','yutani','Direction de Weyland-Yutani'],
  ['R35','rashidi','Équipe de secours'],
  ['R57','tootles','Dortoir des hybrides'],
  ['R59','rahim','Équipage du Maginot'],
  ['R60','chibuzo','Équipage du Maginot'],
  ['R61','sullivan','Équipage du Maginot'],
  ['R63','zaveri','Médecine de bord'],
  ['R64','shmuel','Machines du Maginot'],
  ['R65','malachite','Machines du Maginot'],
  ['R68','atom','Conseil de Boy Kavalier']
];
export const EARTH_FIELD_RECORDS_V12=Object.freeze(recordIndexV12.map(([room,role,section])=>{
  const archive=EARTH_DATA.rooms.find(r=>r.id===room).archive.id;
  const name=EARTH_DATA.referenceCast.find(person=>person.id===role).name;
  return Object.freeze({room,archive,role,section,name,asset:role+'-idle'});
}));
const archiveRecordsV12=new Map(EARTH_FIELD_RECORDS_V12.map(record=>[record.archive,record]));
export function getEarthFieldRecordV12(id){return archiveRecordsV12.get(id)??null;}

export const EARTH_ORGANISM_PLATES_V12=Object.freeze({
  xeno_maginot:'field-xeno-maginot',xeno_neverland:'field-xeno-neverland',
  eye_caged:'field-eye-caged',eye_host:'field-eye-host',
  facehugger:'facehugger-rest',fly:'fly-hover',tick:'species19-adult',orchid:'orchid-open'
});

export function drawEarthRecordPortraitV12(c,record,x,y,height,terminal=false){
  if(!record||getEarthFieldRecordV12(record.archive)!==record)return false;
  if(drawEarthRasterPlateV12(c,record.asset,x,y,height*.8,height,terminal?'terminal':'archive'))return true;
  drawReferenceHumanV11(c,x,y,record.role,{raster:false,scale:height/122,time:0,facing:1,weapon:'none'});
  return false;
}

// A world-space display is shown only while the player can actually collect
// the archive. Offset the image from the player and keep it above the ground.
export function drawEarthArchiveTerminalV12(c,engine,camera,foot,reduced=false){
  const ar=engine.room.archive,record=getEarthFieldRecordV12(ar.id);
  if(!record||record.room!==engine.room.id||engine.state.archives.includes(ar.id)
    ||engine.nearestInteraction()?.id!==ar.id)return false;
  const anchor=ar.x-camera;
  const side=anchor<208?1:anchor>1072?-1:engine.player.x<ar.x?1:-1;
  const x=anchor+side*127,y=foot-163;
  c.save();
  try{
    c.strokeStyle='#81cbb4';c.fillStyle='#081d20ed';c.lineWidth=1.5;
    c.beginPath();c.moveTo(anchor,foot-91);c.lineTo(x,y);c.stroke();
    c.fillRect(x-67,y-152,134,152);c.strokeRect(x-67,y-152,134,152);
    // Point back to the active archive. The screen may switch sides near
    // the edge of the room. It never covers the player's interaction point.
    const frame=earthSignalFrameV19(-side,engine.state.playSeconds);
    if(reduced||frame===null||drawEarthSignalV19(c,record.role,frame,x,y-29,115,'terminal')!=='ready'){
      drawEarthRecordPortraitV12(c,record,x,y-29,115,true);
    }
    c.fillStyle='#daf4d9';c.textAlign='center';c.font='bold 14px monospace';
    c.fillText(record.name,x,y-9,122);
  }finally{c.restore();}
  return true;
}
