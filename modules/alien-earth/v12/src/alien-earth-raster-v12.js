import { EARTH_RELAY_SHEETS_V20 } from './alien-earth-relay-art-pass20.js';
import { EARTH_SIGNAL_SHEETS_V19 } from './alien-earth-signals-pass19.js';
import { EARTH_GESTURE_SHEETS_V18, selectEarthGestureV18 } from './alien-earth-gestures-pass18.js';
import { EARTH_STRIDE_SHEETS_V17, selectEarthStrideV17 } from './alien-earth-strides-pass17.js';
import { EARTH_CYCLE_SHEETS_V14, selectEarthCycleV14 } from './alien-earth-cycles-pass14.js';
import { EARTH_CYCLE_SHEETS_V13, earthCyclePlacementV13, selectEarthCycleV13 } from './alien-earth-cycles-pass13.js';
// Generated artwork supplements the existing Canvas renderer. Loading, absent
// or rejected images leave the historical drawing in charge of the same object.
// Source rectangles/pivots use original PNG pixels; the PNGs are never rewritten.
// Each panorama belongs to one authored room. The pivot Y separates the
// rear elevation and its reflection, or duct machinery and lower panels.
function earthPanoramaV12(room,chapter,kit,roomWidth,baseline,ductId=null){
  const id='room-'+room.toLowerCase(),frame=Object.freeze([0,0,2172,724]);
  return Object.freeze({id,path:'assets/raster-v12/'+id+'.png',width:2172,height:724,
    bounds:frame,source:frame,pivot:Object.freeze([1086,baseline]),exact:false,
    room,chapter,kit,roomWidth,ductId,kind:'room-background'});
}
function earthAtlasAssetV15(id,kind,room,bounds){
  return Object.freeze({id,kind,room,path:'assets/raster-v12/'+id+'.png',width:1774,height:887,
    bounds:Object.freeze(bounds),source:Object.freeze([0,0,1774,887]),pivot:Object.freeze([887,887]),exact:false});
}
const atlasV15=Object.freeze({
  'earth-day':earthAtlasAssetV15('earth-day','planet','R59',[0,0,1774,887]),
  'earth-night':earthAtlasAssetV15('earth-night','planet','R61',[0,0,1774,887]),
  'vehicle-ambulance':earthAtlasAssetV15('vehicle-ambulance','vehicle','R35',[96,97,1582,705]),
  'vehicle-launch':earthAtlasAssetV15('vehicle-launch','vehicle','R28',[30,23,1715,809]),
});
export const EARTH_ATLAS_IDS_V15=Object.freeze(Object.keys(atlasV15));
export function earthAtlasRoomV15(id){
  return Object.hasOwn(atlasV15,id)?atlasV15[id].room:null;
}
export function drawEarthAtlasV15(c,id){
  if(!Object.hasOwn(atlasV15,id))return 'error';
  const status=requestEarthRasterV12(id).status;
  if(status!=='ready')return status;
  const asset=atlasV15[id];
  return drawEarthRasterImageV12(c,id,{x:887,y:887,maxWidth:asset.bounds[2]},'atlas:'+asset.room)?'ready':'error';
}
export const EARTH_RASTER_ASSETS_V12=Object.freeze({
  ...atlasV15,
  ...EARTH_CYCLE_SHEETS_V13,
  ...EARTH_CYCLE_SHEETS_V14,
  ...EARTH_STRIDE_SHEETS_V17,
  ...EARTH_RELAY_SHEETS_V20,
  ...EARTH_SIGNAL_SHEETS_V19,
  ...EARTH_GESTURE_SHEETS_V18,
  'facehugger-left':Object.freeze({id:'facehugger-left',path:'assets/raster-v12/facehugger-left.png',width:1983,height:793,bounds:Object.freeze([20,201,1945,523]),source:Object.freeze([12,193,1961,539]),pivot:Object.freeze([798,724]),kind:'creature',exact:false}),
  'fly-left':Object.freeze({id:'fly-left',path:'assets/raster-v12/fly-left.png',width:1774,height:887,bounds:Object.freeze([178,10,1460,871]),source:Object.freeze([170,2,1476,885]),pivot:Object.freeze([908.0,881]),kind:'creature',exact:false}),
  'orchid-opening':Object.freeze({id:'orchid-opening',path:'assets/raster-v12/orchid-opening.png',width:1024,height:1536,bounds:Object.freeze([153,10,703,1503]),source:Object.freeze([145,2,719,1519]),pivot:Object.freeze([580,1513]),kind:'creature',exact:false}),
  'sullivan-idle':Object.freeze({id:'sullivan-idle',path:'assets/raster-v12/sullivan-idle.png',width:1024,height:1536,bounds:Object.freeze([283,32,419,1488]),source:Object.freeze([275,24,435,1504]),pivot:Object.freeze([492.5,1520]),kind:'human',exact:false,catalogueOnly:true,costumeSource:'game-silhouette'}),
  'field-xeno-maginot':Object.freeze({id:'field-xeno-maginot',path:'assets/raster-v12/field-xeno-maginot.png',width:1426,height:1103,bounds:Object.freeze([98,107,1206,906]),source:Object.freeze([90,99,1222,922]),pivot:Object.freeze([938,1013]),kind:'creature',exact:false}),
  'field-xeno-neverland':Object.freeze({id:'field-xeno-neverland',path:'assets/raster-v12/field-xeno-neverland.png',width:1426,height:1103,bounds:Object.freeze([111,166,1213,792]),source:Object.freeze([103,158,1229,808]),pivot:Object.freeze([941,958]),kind:'creature',exact:false}),
  'field-eye-caged':Object.freeze({id:'field-eye-caged',path:'assets/raster-v12/field-eye-caged.png',width:1426,height:1103,bounds:Object.freeze([169,105,1143,894]),source:Object.freeze([161,97,1159,910]),pivot:Object.freeze([680,999]),kind:'creature',exact:false}),
  'field-eye-host':Object.freeze({id:'field-eye-host',path:'assets/raster-v12/field-eye-host.png',width:1103,height:1426,bounds:Object.freeze([314,48,467,1338]),source:Object.freeze([306,40,483,1354]),pivot:Object.freeze([547.5,1386]),kind:'creature',exact:false}),
  'facehugger-rest':Object.freeze({id:'facehugger-rest',path:'assets/raster-v12/facehugger-rest.png',width:1983,height:793,bounds:Object.freeze([31,70,1922,661]),source:Object.freeze([23,62,1938,677]),pivot:Object.freeze([1130,731]),kind:'creature',exact:false}),
  'fly-hover':Object.freeze({id:'fly-hover',path:'assets/raster-v12/fly-hover.png',width:1774,height:887,bounds:Object.freeze([37,39,1701,805]),source:Object.freeze([29,31,1717,821]),pivot:Object.freeze([887.5,844]),kind:'creature',exact:false}),
  'orchid-closed':Object.freeze({id:'orchid-closed',path:'assets/raster-v12/orchid-closed.png',width:1024,height:1536,bounds:Object.freeze([130,7,723,1523]),source:Object.freeze([122,0,739,1536]),pivot:Object.freeze([600,1530]),kind:'creature',exact:false}),
  'orchid-open':Object.freeze({id:'orchid-open',path:'assets/raster-v12/orchid-open.png',width:1024,height:1536,bounds:Object.freeze([37,13,957,1504]),source:Object.freeze([29,5,973,1520]),pivot:Object.freeze([545,1517]),kind:'creature',exact:false}),
  mcsx:Object.freeze({id:'mcsx',path:'assets/raster-v12/mcsx.png',width:1774,height:887,bounds:Object.freeze([34,51,1713,784]),source:Object.freeze([26,43,1729,800]),pivot:Object.freeze([540,390]),kind:'weapon',exact:false}),
  'species19-adult':Object.freeze({id:'species19-adult',path:'assets/raster-v12/species19-adult.png',width:2172,height:724,bounds:Object.freeze([73,80,2032,559]),source:Object.freeze([65,72,2048,575]),pivot:Object.freeze([1086,639]),kind:'creature',exact:false}),
  'joe-mcsx-idle':Object.freeze({id:'joe-mcsx-idle',path:'assets/raster-v12/joe-mcsx-idle.png',width:1024,height:1536,bounds:Object.freeze([198,24,650,1495]),source:Object.freeze([190,16,666,1511]),pivot:Object.freeze([462,1519]),kind:'human',includesWeapon:'mcsx',exact:false}),
  'arthur-idle':Object.freeze({id:'arthur-idle',path:'assets/raster-v12/arthur-idle.png',width:1024,height:1536,bounds:Object.freeze([301,11,404,1521]),source:Object.freeze([293,3,420,1533]),pivot:Object.freeze([506,1532]),kind:'human',exact:false}),
  'wendy-idle':Object.freeze({id:'wendy-idle',path:'assets/raster-v12/wendy-idle.png',width:1024,height:1536,bounds:Object.freeze([265,23,428,1494]),source:Object.freeze([257,15,444,1510]),pivot:Object.freeze([479,1517]),kind:'human',costumeChapter:2,exact:false}),
  'kirsh-idle':Object.freeze({id:'kirsh-idle',path:'assets/raster-v12/kirsh-idle.png',width:1024,height:1536,bounds:Object.freeze([276,24,436,1501]),source:Object.freeze([268,16,452,1517]),pivot:Object.freeze([488,1525]),kind:'human',exact:false}),
  'curly-idle':Object.freeze({id:'curly-idle',path:'assets/raster-v12/curly-idle.png',width:1024,height:1536,bounds:Object.freeze([285,20,420,1507]),source:Object.freeze([277,12,436,1523]),pivot:Object.freeze([485,1527]),kind:'human',costumeChapter:2,exact:false}),
  'curly-neverland-idle':Object.freeze({id:'curly-neverland-idle',path:'assets/raster-v12/curly-neverland-idle.png',width:1024,height:1536,bounds:Object.freeze([284,20,425,1505]),source:Object.freeze([276,12,441,1521]),pivot:Object.freeze([496.5,1525]),kind:'human',costumeChapter:5,nativeRoom:'R21',nativeTask:'AE-21',exact:false}),
  'nibs-idle':Object.freeze({id:'nibs-idle',path:'assets/raster-v12/nibs-idle.png',width:1024,height:1536,bounds:Object.freeze([286,19,399,1504]),source:Object.freeze([278,11,415,1520]),pivot:Object.freeze([478,1523]),kind:'human',costumeChapter:2,exact:false}),
  'morrow-idle':Object.freeze({id:'morrow-idle',path:'assets/raster-v12/morrow-idle.png',width:1024,height:1536,bounds:Object.freeze([272,17,439,1510]),source:Object.freeze([264,9,455,1526]),pivot:Object.freeze([491.5,1527]),kind:'human',costumeChapter:4,exact:false}),
  'sylvia-idle':Object.freeze({id:'sylvia-idle',path:'assets/raster-v12/sylvia-idle.png',width:1024,height:1536,bounds:Object.freeze([315,10,388,1520]),source:Object.freeze([307,2,404,1534]),pivot:Object.freeze([509,1530]),kind:'human',costumeChapter:0,exact:false}),
  'boy-idle':Object.freeze({id:'boy-idle',path:'assets/raster-v12/boy-idle.png',width:1024,height:1536,bounds:Object.freeze([297,10,373,1516]),source:Object.freeze([289,2,389,1532]),pivot:Object.freeze([483.5,1526]),kind:'human',costumeChapter:7,exact:false}),
  'smee-idle':Object.freeze({id:'smee-idle',path:'assets/raster-v12/smee-idle.png',width:1024,height:1536,bounds:Object.freeze([265,19,444,1502]),source:Object.freeze([257,11,460,1518]),pivot:Object.freeze([487,1521]),kind:'human',costumeChapter:2,catalogueOnly:true,exact:false}),
  'slightly-idle':Object.freeze({id:'slightly-idle',path:'assets/raster-v12/slightly-idle.png',width:1024,height:1536,bounds:Object.freeze([292,40,398,1469]),source:Object.freeze([284,32,414,1485]),pivot:Object.freeze([491,1509]),kind:'human',costumeChapter:2,catalogueOnly:true,exact:false}),
  'tootles-idle':Object.freeze({id:'tootles-idle',path:'assets/raster-v12/tootles-idle.png',width:1024,height:1536,bounds:Object.freeze([279,21,403,1496]),source:Object.freeze([271,13,419,1512]),pivot:Object.freeze([480.5,1517]),kind:'human',costumeChapter:2,catalogueOnly:true,exact:false}),
  'siberian-idle':Object.freeze({id:'siberian-idle',path:'assets/raster-v12/siberian-idle.png',width:1024,height:1536,bounds:Object.freeze([286,22,434,1506]),source:Object.freeze([278,14,450,1522]),pivot:Object.freeze([503,1528]),kind:'human',catalogueOnly:true,costumeSource:'fx-portrait',exact:false}),
  'rashidi-idle':Object.freeze({id:'rashidi-idle',path:'assets/raster-v12/rashidi-idle.png',width:1024,height:1536,bounds:Object.freeze([273,9,440,1521]),source:Object.freeze([265,1,456,1535]),pivot:Object.freeze([493,1530]),kind:'human',catalogueOnly:true,costumeSource:'fx-portrait',exact:false}),
  'atom-idle':Object.freeze({id:'atom-idle',path:'assets/raster-v12/atom-idle.png',width:1024,height:1536,bounds:Object.freeze([289,19,427,1510]),source:Object.freeze([281,11,443,1525]),pivot:Object.freeze([502.5,1529]),kind:'human',catalogueOnly:true,costumeSource:'fx-portrait',exact:false}),
  'yutani-idle':Object.freeze({id:'yutani-idle',path:'assets/raster-v12/yutani-idle.png',width:1024,height:1536,bounds:Object.freeze([304,14,401,1513]),source:Object.freeze([296,6,417,1529]),pivot:Object.freeze([507.0,1527]),kind:'human',catalogueOnly:true,costumeSource:'fx-portrait',exact:false}),
  'zaveri-idle':Object.freeze({id:'zaveri-idle',path:'assets/raster-v12/zaveri-idle.png',width:1024,height:1536,bounds:Object.freeze([299,18,402,1503]),source:Object.freeze([291,10,418,1519]),pivot:Object.freeze([502.5,1521]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'rahim-idle':Object.freeze({id:'rahim-idle',path:'assets/raster-v12/rahim-idle.png',width:1024,height:1536,bounds:Object.freeze([265,8,466,1523]),source:Object.freeze([257,0,482,1536]),pivot:Object.freeze([509.0,1531]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'clem-idle':Object.freeze({id:'clem-idle',path:'assets/raster-v12/clem-idle.png',width:1024,height:1536,bounds:Object.freeze([277,17,459,1511]),source:Object.freeze([269,9,475,1527]),pivot:Object.freeze([506.5,1528]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'teng-idle':Object.freeze({id:'teng-idle',path:'assets/raster-v12/teng-idle.png',width:1024,height:1536,bounds:Object.freeze([256,16,451,1511]),source:Object.freeze([248,8,467,1527]),pivot:Object.freeze([481.5,1527]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'chibuzo-idle':Object.freeze({id:'chibuzo-idle',path:'assets/raster-v12/chibuzo-idle.png',width:1024,height:1536,bounds:Object.freeze([288,17,429,1505]),source:Object.freeze([280,9,445,1521]),pivot:Object.freeze([502.5,1522]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'malachite-idle':Object.freeze({id:'malachite-idle',path:'assets/raster-v12/malachite-idle.png',width:1024,height:1536,bounds:Object.freeze([261,15,435,1508]),source:Object.freeze([253,7,451,1524]),pivot:Object.freeze([478.5,1523]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'shmuel-idle':Object.freeze({id:'shmuel-idle',path:'assets/raster-v12/shmuel-idle.png',width:1024,height:1536,bounds:Object.freeze([257,11,465,1515]),source:Object.freeze([249,3,481,1531]),pivot:Object.freeze([489.5,1526]),kind:'human',catalogueOnly:true,costumeSource:'fx-episode5',exact:false}),
  'petrovich-idle':Object.freeze({id:'petrovich-idle',path:'assets/raster-v12/petrovich-idle.png',width:1024,height:1536,bounds:Object.freeze([268,16,446,1512]),source:Object.freeze([260,8,462,1528]),pivot:Object.freeze([491.0,1528]),kind:'human',catalogueOnly:true,costumeSource:'fx-opening-scene',exact:false}),
  'zoo-cylinder':Object.freeze({id:'zoo-cylinder',path:'assets/raster-v12/zoo-cylinder.png',width:887,height:1774,bounds:Object.freeze([186,53,511,1640]),source:Object.freeze([178,45,527,1656]),pivot:Object.freeze([441.5,1693]),kind:'prop',exact:false}),
  'zoo-console':Object.freeze({id:'zoo-console',path:'assets/raster-v12/zoo-console.png',width:1536,height:1024,bounds:Object.freeze([407,49,762,910]),source:Object.freeze([399,41,778,926]),pivot:Object.freeze([788,959]),kind:'prop',exact:false}),
  'zoo-lab-table':Object.freeze({id:'zoo-lab-table',path:'assets/raster-v12/zoo-lab-table.png',width:1774,height:887,bounds:Object.freeze([41,146,1691,627]),source:Object.freeze([33,138,1707,643]),pivot:Object.freeze([886.5,773]),kind:'prop',exact:false}),
  'zoo-cabinet':Object.freeze({id:'zoo-cabinet',path:'assets/raster-v12/zoo-cabinet.png',width:1086,height:1448,bounds:Object.freeze([96,82,895,1306]),source:Object.freeze([88,74,911,1322]),pivot:Object.freeze([543.5,1388]),kind:'prop',exact:false}),
  'zoo-wall-light':Object.freeze({id:'zoo-wall-light',path:'assets/raster-v12/zoo-wall-light.png',width:1774,height:887,bounds:Object.freeze([115,134,1544,655]),source:Object.freeze([107,126,1560,671]),pivot:Object.freeze([887,789]),kind:'prop',exact:false}),
  'zoo-wall-light-off':Object.freeze({id:'zoo-wall-light-off',path:'assets/raster-v12/zoo-wall-light-off.png',width:1774,height:887,bounds:Object.freeze([113,131,1548,657]),source:Object.freeze([105,123,1564,673]),pivot:Object.freeze([887,788]),kind:'prop',variant:'unlit',exact:false}),
  'zoo-pipette':Object.freeze({id:'zoo-pipette',path:'assets/raster-v12/zoo-pipette.png',width:1024,height:1536,bounds:Object.freeze([310,63,378,1415]),source:Object.freeze([302,55,394,1431]),pivot:Object.freeze([499,1478]),kind:'prop',exact:false}),
  'room-r01':earthPanoramaV12('R01','C01','neverland',1880,457),
  'room-r02':earthPanoramaV12('R02','C01','neverland',2240,474),
  'room-r03':earthPanoramaV12('R03','C01','courtyard',2520,484),
  'room-r04':earthPanoramaV12('R04','C01','neverland',1880,481),
  'room-r05':earthPanoramaV12('R05','C02','city',2720,456),
  'room-r06':earthPanoramaV12('R06','C02','wreck',2360,470),
  'room-r07':earthPanoramaV12('R07','C02','tower',2480,487),
  'room-r08':earthPanoramaV12('R08','C02','tower',2040,491),
  'room-r09':earthPanoramaV12('R09','C03','tower',2280,479),
  'room-r10':earthPanoramaV12('R10','C03','tower',2520,469),
  'room-r11':earthPanoramaV12('R11','C03','wreck',1880,482),
  'room-r12':earthPanoramaV12('R12','C03','city',2480,482),
  'room-r13':earthPanoramaV12('R13','C04','dock',2520,461),
  'room-r14':earthPanoramaV12('R14','C04','lab',2400,481),
  'room-r15':earthPanoramaV12('R15','C04','lab',1920,485),
  'room-r16':earthPanoramaV12('R16','C04','lab',2400,455),
  'room-r17':earthPanoramaV12('R17','C05','maginot',2120,474),
  'room-r18':earthPanoramaV12('R18','C05','maginot',2600,465),
  'room-r19':earthPanoramaV12('R19','C05','maginot',2400,481),
  'room-r20':earthPanoramaV12('R20','C05','maginot',2000,470),
  'room-r21':earthPanoramaV12('R21','C06','courtyard',2560,484),
  'room-r22':earthPanoramaV12('R22','C06','neverland',2160,479),
  'room-r23':earthPanoramaV12('R23','C06','lab',2600,481),
  'room-r24':earthPanoramaV12('R24','C06','lab',2240,481),
  'room-r25':earthPanoramaV12('R25','C07','tunnel',2160,485),
  'room-r26':earthPanoramaV12('R26','C07','jungle',2800,469),
  'room-r27':earthPanoramaV12('R27','C07','jungle',2600,471),
  'room-r28':earthPanoramaV12('R28','C07','dock',2320,463),
  'room-r29':earthPanoramaV12('R29','C08','lab',2040,483),
  'room-r30':earthPanoramaV12('R30','C08','lab',2800,458),
  'room-r31':earthPanoramaV12('R31','C08','neverland',2520,462),
  'room-r32':earthPanoramaV12('R32','C08','courtyard',2760,511),
  'room-r33':earthPanoramaV12('R33','C01','courtyard',1740,456),
  'room-r34':earthPanoramaV12('R34','C01','neverland',1560,475),
  'room-r35':earthPanoramaV12('R35','C02','city',1880,481),
  'room-r36':earthPanoramaV12('R36','C02','tower',1980,486),
  'room-r37':earthPanoramaV12('R37','C03','tower',1600,478),
  'room-r38':earthPanoramaV12('R38','C03','tower',1780,461),
  'room-r39':earthPanoramaV12('R39','C04','lab',1900,470),
  'room-r40':earthPanoramaV12('R40','C04','lab',1560,478),
  'room-r41':earthPanoramaV12('R41','C05','maginot',1700,485),
  'room-r42':earthPanoramaV12('R42','C05','maginot',2140,471),
  'room-r43':earthPanoramaV12('R43','C06','neverland',1760,477),
  'room-r44':earthPanoramaV12('R44','C06','lab',1920,493),
  'room-r45':earthPanoramaV12('R45','C07','jungle',1660,482),
  'room-r46':earthPanoramaV12('R46','C07','dock',1940,477),
  'room-r47':earthPanoramaV12('R47','C08','lab',1820,482),
  'room-r48':earthPanoramaV12('R48','C08','courtyard',2060,477),
  'room-r49':earthPanoramaV12('R49','C01','tunnel',1660,444,'DT-01'),
  'room-r50':earthPanoramaV12('R50','C02','tower',1900,462,'DT-02'),
  'room-r51':earthPanoramaV12('R51','C03','tower',1780,466,'DT-03'),
  'room-r52':earthPanoramaV12('R52','C04','lab',2020,454,'DT-04'),
  'room-r53':earthPanoramaV12('R53','C05','maginot',2140,434,'DT-05'),
  'room-r54':earthPanoramaV12('R54','C06','lab',1900,461,'DT-06'),
  'room-r55':earthPanoramaV12('R55','C07','tunnel',2260,445,'DT-07'),
  'room-r56':earthPanoramaV12('R56','C08','lab',2020,474,'DT-08'),
  'room-r57':earthPanoramaV12('R57','C01','neverland',1900,477),
  'room-r58':earthPanoramaV12('R58','C01','neverland',1900,483),
  'room-r59':earthPanoramaV12('R59','C05','maginot',1900,489),
  'room-r60':earthPanoramaV12('R60','C05','maginot',2300,466),
  'room-r61':earthPanoramaV12('R61','C05','maginot',1900,467),
  'room-r62':earthPanoramaV12('R62','C05','maginot',1900,485),
  'room-r63':earthPanoramaV12('R63','C05','maginot',2200,469),
  'room-r64':earthPanoramaV12('R64','C05','maginot',2500,458),
  'room-r65':earthPanoramaV12('R65','C05','maginot',2300,477),
  'room-r66':earthPanoramaV12('R66','C01','neverland',2200,487),
  'room-r67':earthPanoramaV12('R67','C01','neverland',2450,484),
  'room-r68':earthPanoramaV12('R68','C01','neverland',1900,496),
  'room-r69':earthPanoramaV12('R69','C04','neverland',2250,478),
  'room-r70':earthPanoramaV12('R70','C04','neverland',2500,462),
});

// These are visual substitutions of existing Zoo objects, never new colliders.
// The foreground console, other cryo props/rooms and cargo remain unchanged.
export const EARTH_RASTER_PROP_OVERRIDES_V12=Object.freeze({
  'R18-0':Object.freeze({room:'R18',type:'cryo',asset:'zoo-cylinder',layout:'rack-three'}),
  'R18-4':Object.freeze({room:'R18',type:'cryo',asset:'zoo-cylinder',layout:'rack-three'}),
  'R18-wall1':Object.freeze({room:'R18',type:'wall-panel',asset:'zoo-console',layout:'wall'}),
  'R18-wall3':Object.freeze({room:'R18',type:'wall-panel',asset:'zoo-console',layout:'wall'}),
  'R18-wall0':Object.freeze({room:'R18',type:'wall-light',asset:'zoo-wall-light',offAsset:'zoo-wall-light-off',layout:'wall-light'}),
  'R18-wall2':Object.freeze({room:'R18',type:'wall-light',asset:'zoo-wall-light',offAsset:'zoo-wall-light-off',layout:'wall-light'}),
  'R18-wall4':Object.freeze({room:'R18',type:'wall-light',asset:'zoo-wall-light',offAsset:'zoo-wall-light-off',layout:'wall-light'}),
  'R18-island':Object.freeze({room:'R18',type:'console',asset:'zoo-lab-table',layout:'table'})
});

const earthRasterCacheV12=new Map(),earthRasterDrawsV12=new Map();
let earthRasterEnvironmentV12=null,earthRasterEpochV12=0;
const rasterOwnV12=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
const rasterAssetV12=id=>typeof id==='string'&&rasterOwnV12(EARTH_RASTER_ASSETS_V12,id)?EARTH_RASTER_ASSETS_V12[id]:null;

function earthRasterEnvironmentNowV12(){
  const override=earthRasterEnvironmentV12||{};
  return {
    ImageCtor:rasterOwnV12(override,'ImageCtor')?override.ImageCtor:globalThis.Image,
    baseURI:rasterOwnV12(override,'baseURI')?override.baseURI:globalThis.document?.baseURI,
    inline:rasterOwnV12(override,'inline')?override.inline:globalThis.EARTH_RASTER_INLINE_V12,
    notify:rasterOwnV12(override,'notify')?override.notify:null
  };
}

function notifyEarthRasterV12(record){
  const env=earthRasterEnvironmentNowV12(),detail={id:record.id,status:record.status,error:record.error||null};
  if(typeof env.notify==='function'){try{env.notify(detail);}catch{}return;}
  const doc=globalThis.document,EventCtor=globalThis.CustomEvent;
  if(typeof doc?.dispatchEvent==='function'&&typeof EventCtor==='function'){
    try{doc.dispatchEvent(new EventCtor('earth-raster-ready-v12',{detail}));}catch{}
  }
}

export function resolveEarthRasterURLV12(id,environment=earthRasterEnvironmentNowV12()){
  const asset=rasterAssetV12(id);if(!asset)return null;
  const inline=environment.inline?.[asset.path];
  if(typeof inline==='string'&&inline.startsWith('data:image/png;base64,'))return inline;
  if(typeof environment.baseURI!=='string'||!environment.baseURI)return null;
  try{return new URL(asset.path,environment.baseURI).href;}catch{return null;}
}

function requestEarthRasterV12(id){
  const asset=rasterAssetV12(id);if(!asset)return null;
  if(earthRasterCacheV12.has(id))return earthRasterCacheV12.get(id);
  const env=earthRasterEnvironmentNowV12(),url=resolveEarthRasterURLV12(id,env);
  const record={id,path:asset.path,status:'unavailable',error:null,image:null,source:url?(url.startsWith('data:')?'inline':'relative'):null,epoch:earthRasterEpochV12};
  earthRasterCacheV12.set(id,record);
  if(typeof env.ImageCtor!=='function'||!url){record.error='image-environment-unavailable';return record;}
  try{
    const image=new env.ImageCtor();record.image=image;record.status='loading';
    image.onload=()=>{
      if(record.epoch!==earthRasterEpochV12)return;
      if(image.naturalWidth!==asset.width||image.naturalHeight!==asset.height){record.status='error';record.error='unexpected-image-dimensions';}
      else{record.status='ready';record.error=null;}
      notifyEarthRasterV12(record);
    };
    image.onerror=()=>{
      if(record.epoch!==earthRasterEpochV12)return;
      record.status='error';record.error='image-load-failed';notifyEarthRasterV12(record);
    };
    image.decoding='async';image.src=url;
  }catch{record.status='error';record.error='image-load-failed';notifyEarthRasterV12(record);}
  return record;
}

function readyEarthRasterV12(id){
  const item=requestEarthRasterV12(id),asset=rasterAssetV12(id);
  if(item?.status!=='ready'||!item.image?.complete||item.image.naturalWidth!==asset.width||item.image.naturalHeight!==asset.height)return null;
  return item;
}

export function preloadEarthRasterV12(){
  for(const id of Object.keys(EARTH_RASTER_ASSETS_V12))requestEarthRasterV12(id);
  return getEarthRasterDiagnosticsV12();
}

export function getEarthRasterDiagnosticsV12(){
  return {assets:Object.values(EARTH_RASTER_ASSETS_V12).map(asset=>{
    const item=earthRasterCacheV12.get(asset.id),draw=earthRasterDrawsV12.get(asset.id);
    return {id:asset.id,path:asset.path,status:item?.status||'not-requested',error:item?.error||null,source:item?.source||null,draws:draw?.count||0,lastDraw:draw?.last?{...draw.last}:null};
  })};
}

// Explicit injection supports loader/error tests without a DOM or world changes.
export function resetEarthRasterV12(environment=null){
  earthRasterEpochV12++;earthRasterEnvironmentV12=environment;
  earthRasterCacheV12.clear();earthRasterDrawsV12.clear();
}

export function getEarthRasterPlacementV12(id,{x=0,y=0,maxWidth=null,maxHeight=null,scale=1,facing=1,frame=null}={}){
  const asset=rasterAssetV12(id);if(!asset)return null;
  if(asset.kind==='cycle')return earthCyclePlacementV13(asset,frame,x,y-(asset.lifts?.[frame]||0)*scale,scale);
  if(![x,y,scale].every(Number.isFinite)||scale<=0||![-1,1].includes(facing))return null;
  if(maxWidth!==null&&(!Number.isFinite(maxWidth)||maxWidth<=0)||maxHeight!==null&&(!Number.isFinite(maxHeight)||maxHeight<=0))return null;
  if(maxWidth===null&&maxHeight===null)return null;
  const factor=Math.min(maxWidth===null?Infinity:maxWidth/asset.bounds[2],maxHeight===null?Infinity:maxHeight/asset.bounds[3])*scale;
  const [sourceX,sourceY,sourceWidth,sourceHeight]=asset.source;
  return {id,path:asset.path,x,y,facing,sourceX,sourceY,sourceWidth,sourceHeight,offsetX:(sourceX-asset.pivot[0])*factor,offsetY:(sourceY-asset.pivot[1])*factor,width:sourceWidth*factor,height:sourceHeight*factor,visibleWidth:asset.bounds[2]*factor,visibleHeight:asset.bounds[3]*factor,pivotX:asset.pivot[0],pivotY:asset.pivot[1],factor};
}

function drawEarthRasterImageV12(c,id,options,usage,underlay=null){
  const placement=getEarthRasterPlacementV12(id,options);if(!placement||typeof c?.drawImage!=='function')return false;
  const item=readyEarthRasterV12(id);if(!item)return false;
  let drawn=false;c.save();
  try{
    if(underlay)underlay(c);
    c.translate(placement.x,placement.y);c.scale(placement.facing,1);
    c.drawImage(item.image,placement.sourceX,placement.sourceY,placement.sourceWidth,placement.sourceHeight,placement.offsetX,placement.offsetY,placement.width,placement.height);drawn=true;
  }catch{item.status='error';item.error='image-draw-failed';notifyEarthRasterV12(item);}
  finally{c.restore();}
  if(!drawn)return false;
  const previous=earthRasterDrawsV12.get(id);
  earthRasterDrawsV12.set(id,{count:(previous?.count||0)+1,last:{usage,...placement}});
  return true;
}

export function selectEarthRasterWeaponV12(id){return id==='mcsx'?'mcsx':null;}
export function drawEarthRasterWeaponV12(c,x,y,id){
  const asset=selectEarthRasterWeaponV12(id);if(!asset)return false;
  return drawEarthRasterImageV12(c,asset,{x,y,maxWidth:79,maxHeight:40},'weapon:'+id);
}

// One quartet per drawn profile. Advance by ground distance, never wall time.
export function drawEarthRelayV20(c,costume,actor,x,y,scale,reduced=false,escort=false){
  const wendy=costume==='wendy',right=actor?.facing===1;
  const id=wendy?'wendy-walk-'+(right?'right':'left'):costume+'-relay';
  if((!wendy&&!Object.hasOwn(EARTH_RELAY_SHEETS_V20,id))||![-1,1].includes(actor?.facing)||
     ![x,y,scale,actor.distance].every(Number.isFinite)||scale<=0||actor.distance<0)return false;
  const phase=actor.moving&&!reduced?Math.floor(actor.distance/30)%4:3;
  const frame=phase+(!wendy&&right?4:0);
  return drawEarthRasterImageV12(c,id,{x,y,scale,frame},(escort?'escort:':'relay:')+costume,ctx=>{
    ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(x,y+scale,29*scale,5*scale,0,0,Math.PI*2);ctx.fill();
  });
}

// Preload just the local speaker on greeting. Never slide a fallback still
// across the room if a sheet cannot load or has invalid dimensions.
export function earthSpeakerWalkReadyV22(costume){
  const id=costume+'-relay';
  return Object.hasOwn(EARTH_RELAY_SHEETS_V20,id)&&!!readyEarthRasterV12(id);
}

// Guides, speaker walks and Morrow all use the same campaign floor anchor.
// At rest (including reduced motion) retain the supplied still for this role.
export function drawEarthCampaignV21(c,role,actor,x,y,scale,reduced=false){
  const id=role+'-relay';
  if(!Object.hasOwn(EARTH_RELAY_SHEETS_V20,id)||![-1,1].includes(actor?.facing)||
     ![x,y,scale,actor.distance].every(Number.isFinite)||scale<=0||actor.distance<0)return false;
  const usage=(role==='yutani'?'transmission:':'campaign:')+role;
  const shadow=ctx=>{
    ctx.fillStyle=role==='yutani'?'#68f8eb88':'#0007';
    ctx.beginPath();ctx.ellipse(x,y+scale,29*scale,5*scale,0,0,Math.PI*2);ctx.fill();
  };
  if(actor.moving&&!reduced){
    const frame=(actor.facing===1?4:0)+Math.floor(actor.distance/30)%4;
    if(drawEarthRasterImageV12(c,id,{x,y,scale,frame},usage,shadow))return true;
  }
  return drawEarthRasterImageV12(c,role+'-idle',{x,y,maxHeight:122,scale,facing:actor.facing},usage+':idle',shadow);
}

// Signals are instructional portraits. No character pose is changed.
export function drawEarthSignalV19(c,role,frame,x,y,height,surface){
  const id=role+'-signal';
  if(!Object.hasOwn(EARTH_SIGNAL_SHEETS_V19,id)||!['terminal','drill'].includes(surface)||
     !Number.isInteger(frame)||frame<0||frame>3||!Number.isFinite(height)||height<=0)return 'error';
  const state=requestEarthRasterV12(id).status;
  if(state!=='ready')return state;
  const usage=surface+'-signal:'+role;
  return drawEarthRasterImageV12(c,id,{x,y,frame,scale:height/122},usage)?'ready':'error';
}

// Field guide and archive images have their own presentation. A plate never
// selects an actor pose. Align the visible rectangle, independent of its
// in-world pivot (the pivot can be a foot, tail base or ceiling attachment).
export function drawEarthRasterPlateV12(c,id,x,y,maxWidth,maxHeight,usage){
  const asset=rasterAssetV12(id);
  if(!asset||!['terminal','archive','codex'].includes(usage)||asset.kind!==(usage==='codex'?'creature':'human'))return false;
  const [left,top,width,height]=asset.bounds,scale=Math.min(maxWidth/width,maxHeight/height);
  return drawEarthRasterImageV12(c,id,{maxWidth,maxHeight,
    x:x+(asset.pivot[0]-left-width/2)*scale,
    y:y+(asset.pivot[1]-top-height)*scale},usage+':'+id);
}

export function selectEarthRasterHumanV12(role,pose={}){
  if(pose.raster===false||pose.moving||pose.acting||pose.crouching||pose.lowPassage||pose.carrying)return null;
  const weapon=pose.weapon??(role==='joe'?'mcsx':role==='morrow'?'wy-pistol':'none');
  if(role==='curly'&&pose.chapter===5&&pose.nativeRoomId==='R21'&&pose.nativeTaskId==='AE-21'&&weapon==='none'&&!pose.initial)return 'curly-neverland-idle';
  // An ordinary world pose never opts into a catalogue image. Optional
  // campaign guides have their own validated activation and drawing path.
  if(role==='sullivan')return pose.cataloguePreview===true&&pose.referenceCostume==='game-sullivan'&&weapon==='none'&&!pose.initial?'sullivan-idle':null;
  if(['smee','slightly','tootles'].includes(role))return pose.cataloguePreview===true&&pose.chapter===2&&weapon==='none'&&!pose.initial?role+'-idle':null;
  if(['siberian','rashidi','atom','yutani','zaveri','rahim','clem','teng','chibuzo','malachite','shmuel','petrovich'].includes(role))return pose.cataloguePreview===true&&pose.referenceCostume==='fx-'+role&&weapon==='none'&&!pose.initial?role+'-idle':null;
  if(role==='joe'&&weapon==='mcsx'&&pose.chapter!==6)return 'joe-mcsx-idle';
  if(role==='arthur'&&weapon==='none')return 'arthur-idle';
  if(role==='kirsh'&&weapon==='none')return 'kirsh-idle';
  if(['morrow','sylvia','boy'].includes(role)&&weapon==='none'&&pose.chapter===rasterAssetV12(role+'-idle').costumeChapter)return role+'-idle';
  if(['wendy','curly','nibs'].includes(role)&&weapon==='none'&&pose.chapter===2&&!pose.initial)return role+'-idle';
  return null;
}

export function isEarthRasterActionActiveV12(engine){
  return Boolean(engine?.hold||engine?.serviceAction||engine?.actionV3||engine?.reloadTime>0||engine?.fireCooldown>0||engine?.effects?.some(effect=>['blade-v10','arc-v10','resonance','push'].includes(effect.kind)));
}

// Catalogue-only preview of a documented costume; callers must not write this
// pose into an actor or save. Gameplay continues to use its actual chapter.
export function getEarthRasterPreviewPoseV12(role){
  if(role==='sullivan')return {weapon:'none',cataloguePreview:true,referenceCostume:'game-sullivan',
    referenceLabel:'Étude d’après la silhouette du jeu',referenceNote:'Membre du Maginot. Visage et tenue provisoires.'};
  const pass6Note={"chibuzo":"Chemise de travail olive et écusson Maginot. Bas de tenue, pose debout et vue opposée adaptés ; volume des cheveux et petits marquages non certifiés.","malachite":"Veste olive et écharpe claire. Bas de tenue, pose debout et vue opposée adaptés ; détails du devant masqués et marquages non certifiés.","shmuel":"Veste camel, lunettes relevées et mitaines. Bas de tenue, pose debout et vue opposée adaptés ; bretelles et détails masqués reconstitués.","petrovich":"Chemise grège, moustache, bande PETROVITCH et écusson Maginot du plan FX. Bas de tenue, pose debout et vue opposée adaptés ; couleurs, visage et petits marquages non certifiés."}[role];
  if(pass6Note)return {weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,cataloguePreview:true,referenceCostume:'fx-'+role,referenceLabel:'Référence FX · aperçu adapté',referenceNote:pass6Note};
  const pass5Note={clem:'Chemise grège retroussée et gilet olive. Pose debout, bas de tenue et vue opposée adaptés ; écussons simplifiés.',teng:'Veste marine à col brun. Coupe frontale, poches, bas de tenue et vue opposée adaptés.'}[role];
  if(pass5Note)return {weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,cataloguePreview:true,referenceCostume:'fx-'+role,referenceLabel:'Référence FX · aperçu adapté',referenceNote:pass5Note};
  const pass4Note={yutani:'Coiffure sculptée, boucles dorées et col blanc croisé. Bas de tenue adapté.',zaveri:'Carré sombre, débardeur écru et ceinture noire. Pose sans outil et bas de tenue adaptés.',rahim:'Barbe fournie, chemise olive et tricot ajouré. Insignes simplifiés ; bas de tenue adapté.'}[role];
  if(pass4Note)return {weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,cataloguePreview:true,referenceCostume:'fx-'+role,referenceLabel:'Référence FX · aperçu adapté',referenceNote:pass4Note};
  if(['siberian','rashidi','atom'].includes(role))return {weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,cataloguePreview:true,referenceCostume:'fx-'+role,referenceLabel:'Référence FX · aperçu adapté',referenceNote:role==='siberian'?'Tresses bordeaux, casque de communication et veste de secours. Bas de tenue adapté.':role==='rashidi'?'Débardeur gris, chaîne et boucle d’oreille. Bas de tenue adapté.':'Crâne chauve, costume marine et cravate. Bas de tenue adapté.'};
  if(['smee','slightly','tootles'].includes(role))return {chapter:2,weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,cataloguePreview:true,referenceLabel:'Tenue de sauvetage · aperçu de référence'};
  if(['morrow','sylvia','boy'].includes(role))return {chapter:rasterAssetV12(role+'-idle').costumeChapter,weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false,referenceLabel:role==='morrow'?'Tenue de bord · mains libres · aperçu':role==='boy'?'Ensemble brodé · aperçu':'Tenue de Neverland · aperçu'};
  if(!['wendy','curly','nibs'].includes(role)||!rasterAssetV12(role+'-idle'))return null;
  return {chapter:2,weapon:'none',initial:false,moving:false,acting:false,crouching:false,lowPassage:false,carrying:false};
}
export function drawEarthRasterHumanV12(c,x,y,role,pose={}){
  const motion=selectEarthGestureV18(role,pose)||selectEarthStrideV17(role,pose);
  const scale=pose.scale??1;
  const shadow=ctx=>{
    ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(x,y+scale,25*scale,6*scale,0,0,Math.PI*2);ctx.fill();
  };
  if(motion&&drawEarthRasterImageV12(c,motion.id,{x,y,scale,frame:motion.frame},motion.usage||'stride:'+role,shadow))return true;
  // Keep the still while a speaker's sheet loads. A low or moving player
  // must retain the native animated fallback until the right pose is ready.
  const asset=selectEarthRasterHumanV12(role,pose);if(!asset)return false;
  return drawEarthRasterImageV12(c,asset,{x,y,maxHeight:122,scale,facing:pose.facing===-1?-1:1},'human:'+role,shadow);
}

// Only authored encounters can use a single, stationary view. Source
// definitions, damage, pathing, telegraphs and saves remain authoritative.
export const EARTH_FIELD_POSES_V12=Object.freeze({
  xeno_maginot:Object.freeze(['EN-07','EN-10','EN-18','EN-20']),
  xeno_neverland:Object.freeze(['EN-30']),
  eye_caged:Object.freeze(['EN-16']),
  eye_host:Object.freeze(['EN-27'])
});
export const EARTH_CREATURE_POSES_PASS8=Object.freeze({
  facehugger:Object.freeze(['EN-08','EN-09','EN-24','EN-25','EN-36']),
  fly:Object.freeze(['EN-12','EN-14','EN-19','EN-23','EN-29','EN-38','EN-42','EN-44']),
  orchid:Object.freeze(['EN-26','EN-45'])
});
export function selectEarthRasterCreatureV12(enemy){
  if(enemy?.kind==='tick')return 'species19-adult';
  if(!enemy||!Number.isFinite(enemy.hp)||enemy.hp<=0||!Number.isFinite(enemy.x)||!Number.isFinite(enemy.z)
    ||Number(enemy.stun)>0)return null;
  if(Object.hasOwn(EARTH_FIELD_POSES_V12,enemy.kind)){
    if(!EARTH_FIELD_POSES_V12[enemy.kind].includes(enemy.id))return null;
    // The sheep is fixed and always looks right in the original drawing.
    if(enemy.kind==='eye_caged')return enemy.mode==='observing'&&enemy.stationary===true?'field-eye-caged':null;
    if(enemy.mode!=='cooldown'||enemy.stationary||!(enemy.timer>0&&enemy.timer<=1.6))return null;
    if(enemy.kind==='eye_host')return enemy.facing===-1?'field-eye-host':null;
    if(enemy.facing!==1)return null;
    return enemy.kind==='xeno_maginot'?'field-xeno-maginot':'field-xeno-neverland';
  }
  if(!Object.hasOwn(EARTH_CREATURE_POSES_PASS8,enemy.kind)||!EARTH_CREATURE_POSES_PASS8[enemy.kind].includes(enemy.id))return null;
  if(enemy.kind==='facehugger'){
    if(enemy.mode!=='cooldown')return null;
    return enemy.facing===-1?'facehugger-left':'facehugger-rest';
  }
  if(!['patrol','investigate','hunt','windup','cooldown'].includes(enemy.mode))return null;
  if(enemy.kind==='fly')return enemy.facing===-1?'fly-left':'fly-hover';
  if(enemy.mode==='windup'&&enemy.timer>.66&&enemy.timer<=1.1)return 'orchid-opening';
  return ['windup','cooldown'].includes(enemy.mode)?'orchid-open':'orchid-closed';
}
function drawEarthCycleV13(c,x,y,enemy,motion,scale,pose){
  if(!pose)return false;
  const {id,frame}=pose;
  let rise=pose.rise||0;
  if(enemy.kind==='fly')rise=86-Math.sin(motion.seconds*5)*7;
  if(enemy.kind==='orchid')rise=243-(enemy.mode==='cooldown'?68:0);
  return drawEarthRasterImageV12(c,id,{x,y:y-rise*scale,scale,frame},'cycle:'+enemy.kind,ctx=>{
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    if(enemy.kind==='orchid'){
      ctx.strokeStyle='#4f7757';ctx.lineWidth=7;
      ctx.beginPath();ctx.moveTo(0,-310);ctx.bezierCurveTo(20,-230,-20,-195,0,-135);ctx.stroke();
    }else{
      const radius=enemy.kind==='eye_caged'?38:enemy.kind==='fly'?20:enemy.kind==='tick'?28:enemy.kind.startsWith('xeno')?31:26;
      ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(0,0,radius,5,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  });
}

export function drawEarthRasterCreatureV12(c,x,y,enemy,time,scale=1,motion=null){
  if(motion){
    if(drawEarthCycleV13(c,x,y,enemy,motion,scale,selectEarthCycleV14(enemy,motion)))return true;
    if(drawEarthCycleV13(c,x,y,enemy,motion,scale,selectEarthCycleV13(enemy,motion)))return true;
  }
  const asset=selectEarthRasterCreatureV12(enemy);if(!asset)return false;
  // New originals keep their authored side. No mirrored opposite view is claimed.
  const facing=1;
  if(asset.startsWith('field-')){
    const sheep=asset==='field-eye-caged',host=asset==='field-eye-host',ship=asset==='field-xeno-maginot';
    const maxWidth=sheep?94:host?52:225,maxHeight=sheep?70:host?122:ship?150:139;
    return drawEarthRasterImageV12(c,asset,{x,y,maxWidth,maxHeight,scale,facing},'creature:'+enemy.kind,ctx=>{
      ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(x,y,(sheep?38:host?25:31)*scale,7*scale,0,0,Math.PI*2);ctx.fill();
    });
  }
  if(asset==='facehugger-rest'||asset==='facehugger-left')return drawEarthRasterImageV12(c,asset,{x,y,maxWidth:112,maxHeight:42,scale,facing},'creature:'+enemy.kind);
  if(asset==='fly-hover'||asset==='fly-left'){
    const bob=Math.sin(time*5)*7;
    return drawEarthRasterImageV12(c,asset,{x,y:y+(-54+bob)*scale,maxWidth:116,maxHeight:78,scale,facing},'creature:'+enemy.kind,ctx=>{
      ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x,y,20*scale,5*scale,0,0,Math.PI*2);ctx.fill();
    });
  }
  if(asset==='orchid-open'||asset==='orchid-closed'||asset==='orchid-opening'){
    const length=enemy.mode==='cooldown'?68:0;
    return drawEarthRasterImageV12(c,asset,{x,y:y+(-53+length)*scale,maxWidth:144,maxHeight:190,scale,facing:1},'creature:'+enemy.kind,ctx=>{
      // Same ceiling attachment as the original renderer, behind the new pod.
      ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle='#4f7757';ctx.lineWidth=7;
      ctx.beginPath();ctx.moveTo(0,-310);ctx.bezierCurveTo(20,-230,-20,-195,0,-135);ctx.stroke();ctx.restore();
    });
  }
  // Single ground presentation, not an invented gait or attack animation. The
  // renderer still adds live telegraphs, foam, stun and containment after this.
  return drawEarthRasterImageV12(c,asset,{x,y,maxWidth:78,maxHeight:42,scale,facing:enemy.facing===-1?-1:1},'creature:'+enemy.kind,ctx=>{
    ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(x,y,30*scale,6*scale,0,0,Math.PI*2);ctx.fill();
  });
}

export function selectEarthRasterPropV12(prop,room,powered=true){
  if(!prop?.id||!Array.isArray(room?.props)||!rasterOwnV12(EARTH_RASTER_PROP_OVERRIDES_V12,prop.id))return null;
  const rule=EARTH_RASTER_PROP_OVERRIDES_V12[prop.id];
  if(room.id!==rule.room||prop.type!==rule.type||!room.props.some(p=>p.id===prop.id&&p.type===prop.type))return null;
  return rule.offAsset&&powered===false?rule.offAsset:rule.asset;
}

// Pure plans expose physical support, wall/floor anchors and camera placement.
// Nothing here rewrites a world coordinate, collider, interaction, or save.
export function getEarthRasterPropPlanV12(prop,room,{x=prop?.x,y=0,w=prop?.w,h=prop?.h,powered=true}={}){
  const asset=selectEarthRasterPropV12(prop,room,powered);if(!asset)return null;
  const depth=prop.d??0;
  if(![x,y,w,h,depth].every(Number.isFinite)||w<=0||h<=0||depth<0)return null;
  const rule=EARTH_RASTER_PROP_OVERRIDES_V12[prop.id];
  if(rule.layout==='wall')return {id:prop.id,asset,layout:'wall',support:{x,y:210,w,h:57},sprites:[{x:x+w*.5,y:267,maxWidth:w-4,maxHeight:57}]};
  if(rule.layout==='wall-light')return {id:prop.id,asset,layout:'wall-light',lightOn:powered!==false,support:{x,y:221,w,h:25},sprites:[{x:x+w*.5,y:245,maxWidth:w-3,maxHeight:28}]};
  if(rule.layout==='rack-three')return {id:prop.id,asset,layout:rule.layout,support:{x,y:y-h,w,h:h+depth*.9},sprites:[0,1,2].map(index=>({x:x+w*(index+.5)/3,y:y-7,maxWidth:w/3-5,maxHeight:h-13}))};
  if(rule.layout==='table'){
    const sprite={x:x+w*.5,y,maxWidth:w,maxHeight:h},table=getEarthRasterPlacementV12(asset,sprite);
    // Point (464,240) lies on the visible stainless top of the actual table PNG.
    // The pipette includes its own stand; its bottom rests on that source point.
    const detail={asset:'zoo-pipette',surfaceSource:[464,240],x:table.x+(464-table.pivotX)*table.factor,y:table.y+(240-table.pivotY)*table.factor,maxWidth:18,maxHeight:34};
    return {id:prop.id,asset,layout:'table',support:{x,y:y-h,w,h:h+depth*.9},sprites:[sprite],details:[detail]};
  }
  return null;
}

function drawEarthRasterSupportV12(c,support){
  c.fillStyle='#243630';c.fillRect(support.x,support.y,support.w,support.h);
  c.strokeStyle='#849083';c.lineWidth=2;c.strokeRect(support.x+.5,support.y+.5,support.w-1,support.h-1);
}

export function drawEarthRasterPropV12(c,prop,x,y,w,h,engine){
  // R18 is natively dark. A distinct unlit PNG preserves its actual power
  // state without a tint, a painted-over emitter or a gameplay-state override.
  const plan=getEarthRasterPropPlanV12(prop,engine?.room,{x,y,w,h,powered:Boolean(engine?.powered)});
  if(!plan||typeof c?.drawImage!=='function'||!readyEarthRasterV12(plan.asset))return false;
  c.save();
  try{
    drawEarthRasterSupportV12(c,plan.support);
    if(plan.layout==='wall-light'&&plan.lightOn){
      const glow=c.createRadialGradient(x+w*.5,233,0,x+w*.5,233,90);
      glow.addColorStop(0,'#c7d8de15');glow.addColorStop(1,'#c7d8de00');c.fillStyle=glow;c.fillRect(x-65,175,w+130,160);
    }
    if(plan.layout==='rack-three'||plan.layout==='table'){
      c.fillStyle=plan.layout==='table'?'#304039':'#48584c';c.fillRect(x,y-6,w,(prop.d??0)*.9+6);
      c.fillStyle='#849083';c.fillRect(x,y-6,w,3);
      if(plan.layout==='table'){
        const front=y+(prop.d??0)*.9;
        c.fillStyle='#172b26';for(let row=y+4;row<front-5;row+=8)c.fillRect(x+5,row,w-10,2);
        c.fillRect(x,front-4,w,4);c.fillStyle='#627468';c.fillRect(x,y-3,4,front-y-1);c.fillRect(x+w-4,y-3,4,front-y-1);
      }
    }
    if(!plan.sprites.every(sprite=>drawEarthRasterImageV12(c,plan.asset,sprite,'prop:'+prop.id)))return false;
    // A failed optional detail never removes the table; a failed table never
    // leaves a detail suspended in the air over its historical fallback.
    for(const detail of plan.details||[])drawEarthRasterImageV12(c,detail.asset,detail,'prop-detail:'+prop.id);
    return true;
  }finally{c.restore();}
}

export function getEarthRasterBackdropPlanV12(room,camera=0){
  if(room?.id!=='R18'||room.setDressing!=='zoo'||!Number.isFinite(camera))return null;
  // Keep clear of the raised Zoo room sign (x230..460, y146..214), the panel at
  // x530 and every threshold. This wall detail deliberately has no collider.
  return {id:'R18-wall-cabinet-v12',asset:'zoo-cabinet',support:{x:425-camera,y:233,w:50,h:69},sprite:{x:450-camera,y:300,maxWidth:48,maxHeight:65}};
}

export function drawEarthRasterBackdropV12(c,room,camera=0){
  const plan=getEarthRasterBackdropPlanV12(room,camera);
  if(!plan||plan.support.x+plan.support.w<0||plan.support.x>1280)return false;
  return drawEarthRasterImageV12(c,plan.asset,plan.sprite,'backdrop:'+plan.id,ctx=>drawEarthRasterSupportV12(ctx,plan.support));
}

// The elevated part keeps square pixels. Use the same horizontal window on
// the floor to keep reflections under their sources. Project just the floor
// depth onto the native 419..720 band. Camera and collision space are intact.
export function getEarthRoomPanoramaPlanV12(room,camera){
  if(typeof room?.id!=='string'||!Number.isFinite(camera))return null;
  const asset=rasterAssetV12('room-'+room.id.toLowerCase());
  if(!asset||asset.room!==room.id||asset.kit!==room.kit||asset.chapter!==room.chapter||
     asset.roomWidth!==room.width||room.task?.id!=='AE-'+room.id.slice(1))return null;
  if(asset.ductId ? room.duct?.id!==asset.ductId||room.duct.task!==room.task.id : room.duct)return null;
  // Duct machinery and lower panels frame V7's full service and crawl area.
  // Leave [305,628) untouched, including the sign and solid floor at y=546.
  const floorY=asset.ductId?305:419,lowerY=asset.ductId?628:419;
  const baseline=asset.pivot[1],width=1280*baseline/floorY;
  if(width>=asset.width)return null;
  const progress=Math.max(0,Math.min(1,camera/(room.width-1280)));
  return {id:asset.id,room:room.id,x:(asset.width-width)*progress,width,baseline,
    height:asset.height,floorY,lowerY,progress};
}

export function drawEarthRoomPanoramaV12(c,room,camera,repaint){
  const plan=getEarthRoomPanoramaPlanV12(room,camera);
  if(!plan||typeof c?.drawImage!=='function')return false;
  const item=readyEarthRasterV12(plan.id);if(!item)return false;
  const {x,width,baseline,height,floorY,lowerY}=plan;
  c.save();
  try{
    c.imageSmoothingEnabled=true;
    c.drawImage(item.image,x,0,width,baseline,0,0,1280,floorY);
    c.drawImage(item.image,x,baseline,width,height-baseline,0,lowerY,1280,720-lowerY);
  }catch{
    item.status='error';item.error='image-draw-failed';notifyEarthRasterV12(item);
    // If only the first band painted, restore the native duct underneath.
    // Regular rooms fall through to the scenery call in the renderer.
    repaint?.();
    return false;
  }finally{c.restore();}
  const previous=earthRasterDrawsV12.get(plan.id);
  earthRasterDrawsV12.set(plan.id,{count:(previous?.count||0)+1,last:{usage:'panorama:'+room.id,...plan}});
  return true;
}

// Fit a whole motion to a single preview viewport. Reuse one origin and
// magnification for all four poses so that the ground and torso stay fixed.
export function drawEarthMotionPlateV14(c,id,frame){
  const sheet=rasterAssetV12(id);
  if(sheet?.kind!=='cycle'||!Number.isInteger(frame)||frame<0||frame>3)return 'error';
  const state=requestEarthRasterV12(id).status;
  if(state!=='ready')return state;
  let left=0,right=0,top=0,bottom=0;
  for(const [i,[x,y,w,h,ax,ay,scale]] of sheet.frames.entries()){
    left=Math.max(left,(ax-x)*scale);right=Math.max(right,(x+w-ax)*scale);
    top=Math.max(top,(ay-y)*scale+(sheet.lifts?.[i]||0));bottom=Math.max(bottom,(y+h-ay)*scale);
  }
  const scale=Math.min(292/(left+right),152/(top+bottom));
  const x=160+(left-right)*scale/2,y=90+(top-bottom)*scale/2;
  return drawEarthRasterImageV12(c,id,{frame,x,y,scale},'codex:motion')?'ready':'error';
}
