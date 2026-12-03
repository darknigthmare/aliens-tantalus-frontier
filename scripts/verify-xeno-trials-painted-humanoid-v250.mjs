import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {getXenoTrialsArtV96,getXenoTrialsFighterV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241 as normalize} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V249 as previous,getXenoTrialsPaintedEntriesV249 as oldGetter} from '../src/xeno-trials-painted-atlas-v249.js';
import {drawXenoTrialsPaintedFrameV240 as draw} from '../src/xeno-trials-painted-atlas-v240.js';
import {getXenoTrialsGeometryV105 as geometry} from '../src/xeno-trials-geometry-v105.js';
import {XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V250 as entries,XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V250 as assets,XENO_TRIALS_PAINTED_HUMANOID_PRODUCTION_V250 as production,XENO_TRIALS_PAINTED_HUMANOID_REFUSALS_V250 as refusals} from '../src/xeno-trials-painted-humanoid-v250.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
const key=f=>f.action?`${f.action}:${f.phase}`:f.kind;
const policy={revision:250,prefix:'/assets/openai/xeno-trials-v250/',actions:['heavy','low'],passiveKinds:['guard','evade']};
const specs=new Map([
  [
    "import-engineer-armorsuit",
    {
      "profile": "pose-v105-import-engineer-armorsuit",
      "source": {
        "path": "/assets/openai/sprites/static-import-v105/engineer-armorsuit.png",
        "sha256": "8ec6c6e19885f2ff4f1a368d1944f01dce11423e62f59271fb03da9a528faddc",
        "width": 904,
        "height": 1739,
        "rect": [
          0,
          0,
          904,
          1739
        ],
        "facing": 1,
        "textureWidth": 904,
        "textureHeight": 1739
      },
      "sha": "a337991bc74adbafa07d62eb20fc44692bec883174c706c8fa8989656f8fc74d",
      "stature": 495,
      "keys": [
        "heavy:windup",
        "heavy:contact",
        "heavy:recovery",
        "guard"
      ],
      "rects": [
        [
          0,
          0,
          750,
          504
        ],
        [
          750,
          0,
          786,
          500
        ],
        [
          0,
          504,
          750,
          520
        ],
        [
          750,
          500,
          786,
          524
        ]
      ]
    }
  ],
  [
    "import-engineer-battlesuit",
    {
      "profile": "pose-v106-import-engineer-battlesuit",
      "source": {
        "path": "/assets/openai/sprites/static-import-v106/engineer-battlesuit.png",
        "sha256": "ac70046fea2137b88645df096713e9a8740d8916c7fde59f03d4514d7d055a5d",
        "width": 1119,
        "height": 1405,
        "rect": [
          0,
          0,
          1119,
          1405
        ],
        "facing": -1,
        "textureWidth": 1119,
        "textureHeight": 1405
      },
      "sha": "6545cc01ea7ffa0375a1042fa675c2046ff5dde9324628a0692becc1f6b278d4",
      "stature": 503,
      "keys": [
        "heavy:windup",
        "heavy:contact",
        "heavy:recovery",
        "guard"
      ],
      "rects": [
        [
          0,
          0,
          700,
          490
        ],
        [
          700,
          0,
          836,
          489
        ],
        [
          0,
          490,
          700,
          534
        ],
        [
          700,
          489,
          836,
          535
        ]
      ]
    }
  ],
  [
    "import-engineer-respirator",
    {
      "profile": "pose-v106-import-engineer-respirator",
      "source": {
        "path": "/assets/openai/sprites/static-import-v106/engineer-respirator.png",
        "sha256": "f28aaede973fe09efba81c2ed631587f41999741fb1366c80f3f65fec584a97d",
        "width": 1085,
        "height": 1449,
        "rect": [
          0,
          0,
          1085,
          1449
        ],
        "facing": 1,
        "textureWidth": 1085,
        "textureHeight": 1449
      },
      "sha": "e9c3a77d29af8978a3caaee2a9ad329bb35afc43eaa28663ccd3cb9587efd605",
      "stature": 538,
      "keys": [
        "low:windup",
        "low:contact",
        "low:recovery",
        "guard"
      ],
      "rects": [
        [
          0,
          0,
          750,
          466
        ],
        [
          750,
          0,
          786,
          453
        ],
        [
          0,
          466,
          750,
          558
        ],
        [
          750,
          453,
          786,
          571
        ]
      ]
    }
  ],
  [
    "drive-v123-prometheus-engineer-chair-suit-v16",
    {
      "profile": "pose-v123-drive-prometheus-engineer-chair-suit-v16",
      "source": {
        "path": "/assets/user/drive-v123/enemies/prometheus-engineer-chair-suit-v16.png",
        "sha256": "8c39f9677bd34a97ff3e64e8189c9c31dcbea8b34d792f5372312d340d8da743",
        "width": 1024,
        "height": 1536,
        "rect": [
          0,
          0,
          1024,
          1536
        ],
        "facing": 1,
        "textureWidth": 1024,
        "textureHeight": 1536
      },
      "sha": "99eb7707a2d566318d64a2a090a77d269385d97b066e73037cff806de16dd8a6",
      "stature": 515,
      "keys": [
        "low:windup",
        "low:contact",
        "low:recovery",
        "evade"
      ],
      "rects": [
        [
          0,
          0,
          750,
          487
        ],
        [
          750,
          0,
          786,
          486
        ],
        [
          0,
          487,
          750,
          537
        ],
        [
          750,
          486,
          786,
          538
        ]
      ]
    }
  ]
]);
function decodePng(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let width, height; const parts = [];
  for (let at = 8; at < bytes.length;) {
    const count = bytes.readUInt32BE(at), type = bytes.toString('ascii', at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + count);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8); assert.equal(body[9], 6); assert.equal(body[12], 0);
    }
    if (type === 'IDAT') parts.push(body);
    at += count + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts));
  const rgba = Buffer.alloc(width * height * 4);
  assert.equal(raw.length, height * (stride + 1));
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, a = x >= 4 ? rgba[at - 4] : 0;
      const b = y ? rgba[at - stride] : 0, c = x >= 4 && y ? rgba[at - stride - 4] : 0;
      const predictor = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c);
      rgba[at] = (raw[y * (stride + 1) + 1 + x] + predictor) & 255;
    }
  }
  return { width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}



const decoded=new Map(assets.map(path=>{const bytes=readFileSync(new URL('..'+path,import.meta.url));return[path,{bytes,...decodePng(bytes)}]}));
test('four exact existing Engineer identities add sixteen new drawings without a roster or refusal alias',()=>{
 assert.equal(entries.length,16);assert.equal(assets.length,4);assert.equal(new Set(entries.map(f=>f.id)).size,16);
 assert.equal(production.producedDrawings,16);assert.equal(production.producedPngs,4);assert.equal(production.normalInvocations,4);assert.equal(production.qualityEdits,0);assert.deepEqual(refusals,[]);
 assert.deepEqual([...new Set(entries.map(f=>f.fighterId))],[...specs.keys()]);assert.ok(Object.isFrozen(entries)&&Object.isFrozen(assets));
 assert.ok(!entries.some(f=>['mire-v209-bigchap','mire-v209-deacon','dd-darwin-era-cultist','import-wy-apesuit'].includes(f.fighterId)));
});
for(const[id,s]of specs)test(`${id}: exact source, edition qualification, immutable binding, facing and missing keys`,()=>{
 const fighter=getXenoTrialsFighterV96(id),art=getXenoTrialsArtV96(id,null),rows=entries.filter(f=>f.fighterId===id),old=oldGetter({...fighter,variant:null},art);
 assert.equal(fighter.profileId,s.profile);assert.equal(art.profileId,s.profile);assert.deepEqual(rows.map(key),s.keys);assert.deepEqual(rows.map(f=>f.sourceRect),s.rects);
 assert.equal(old.length,0);assert.equal(previous.filter(f=>f.fighterId===id&&(f.variant??null)===null).length,0);
 const sourceBytes=readFileSync(new URL('..'+s.source.path,import.meta.url)),source=decodePng(sourceBytes);
 assert.equal(hash(sourceBytes),s.source.sha256);assert.deepEqual([source.width,source.height],[s.source.textureWidth,s.source.textureHeight]);
 assert.deepEqual([art.sourceWidth,art.sourceHeight],[s.source.width,s.source.height]);assert.equal(art.sourceFacing,s.source.facing);
 for(const f of rows){
  assert.equal(f.profileId,s.profile);assert.equal(f.variant,null);assert.equal(f.sourceFacing,s.source.facing);assert.equal(f.statureHeight,s.stature);assert.equal(f.sha256,s.sha);assert.deepEqual(f.referenceSource,s.source);
  assert.equal(f.visualRevision,250);assert.equal(f.canonExact,false);assert.equal(f.sourceKind,'user-provided-project-pose-adaptation');assert.equal(f.sourceStatus,'source-qualified-project-adaptation');assert.ok(f.editionQualification.length>40);assert.ok(Object.isFrozen(f)&&Object.isFrozen(f.sourceRect)&&Object.isFrozen(f.supports));
  assert.deepEqual(normalize(f,policy),f);for(const patch of[{profileId:'wrong-profile'},{variant:'wrong'},{canonExact:true},{sourceFacing:0},{sourceRect:[-1,0,10,10]}])assert.equal(normalize({...f,...patch},policy),null);
  assert.equal(f.groundExtensionPx,undefined);assert.equal(f.groundExtensionPart,undefined);
  if(f.referenceOriginal){const b=readFileSync(new URL('..'+f.referenceOriginal.path,import.meta.url));assert.equal(hash(b),f.referenceOriginal.sha256);assert.match(f.edition,/design utilisateur/);assert.deepEqual(f.referenceUrls,[]);}
  else{assert.equal(id,'drive-v123-prometheus-engineer-chair-suit-v16');assert.match(f.editionQualification,/Altered/);assert.match(f.editionQualification,/separate/);assert.equal(f.edition,'Prometheus (2012)');assert.ok(f.referenceUrls.includes('https://store.necaonline.com/blogs/news/prometheus-has-landed'));}
 }
});
for(const path of assets)test(`${path.split('/').at(-1)}: unchanged RGBA with measured alpha gutters, opaque soles and distinct complete cells`,()=>{
 const im=decoded.get(path),rows=entries.filter(f=>f.path===path);assert.deepEqual([im.width,im.height],[1536,1024]);assert.equal(hash(im.bytes),rows[0].sha256);
 let zero=0,mass=0,low=0;for(let n=3;n<im.rgba.length;n+=4){const a=im.rgba[n];if(!a)zero++;mass+=a;if(a<16)low+=a;}
 assert.ok(zero/(im.width*im.height)>.65);assert.ok(low/mass<.002);
 const distinct=new Set();for(const[fIndex,f]of rows.entries()){
  const[sx,sy,w,h]=f.sourceRect;assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  let l=w,t=h,r=0,b=0,edge=0;const pixels=Buffer.alloc(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(pixels,(y*w+x)*4,at,at+4);if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}if(!x||!y||x===w-1||y===h-1)edge=Math.max(edge,a);}
  assert.deepEqual(f.alphaBounds,[l,t,r,b]);assert.ok(l>=4&&t>=4&&r<=w-4&&b<=h-4);assert.equal(edge,f.cutEdgeAlphaMax);assert.ok(edge<=2);
  assert.equal(f.transparentFraction,zero/(im.width*im.height));assert.equal(f.lowAlphaMassFraction,low/mass);assert.equal(f.alphaThreshold,16);assert.equal(f.supportAlphaMin,128);
  assert.ok(f.rootY>=b-3&&f.rootY<b);assert.equal(f.rootX,f.supports.reduce((sum,p)=>sum+p[0],0)/f.supports.length);assert.equal(f.rootY,Math.max(...f.supports.map(p=>p[1])));
  assert.equal(f.supports.length,f.kind==='evade'?1:2);for(const[x,y]of f.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<r&&y>=t&&y<b&&f.rootY-y<=35);assert.ok(im.alpha(sx+x,sy+y)>=128);}
  for(const p of rows.slice(0,fIndex)){const[x,y,pw,ph]=p.sourceRect;assert.ok(sx+w<=x||x+pw<=sx||sy+h<=y||y+ph<=sy);}
  distinct.add(hash(pixels));
 }assert.equal(distinct.size,4);
});
test('all sixteen native V240 renderer crops preserve both facings and native V105 ground anchors',()=>{
 assert.equal(previous.length,476);for(const f of entries)for(const facing of[-1,1]){
  const calls=[],ctx={save(){},restore(){},translate(...v){calls.push(['translate',...v])},scale(...v){calls.push(['scale',...v])},drawImage(...v){calls.push(['drawImage',...v.slice(1)])}},image={complete:true,naturalWidth:f.sourceWidth,naturalHeight:f.sourceHeight};
  const visibleHeight=geometry(f.fighterId,null).visibleHeight,r=draw(ctx,image,f,{x:320,ground:420,visibleHeight,facing});assert.equal(r.drawn,true);assert.deepEqual(r.poseV240.sourceRect,f.sourceRect);assert.deepEqual(r.poseV240.support,[320,420]);assert.deepEqual(calls[1],['scale',facing===f.sourceFacing?1:-1,1]);assert.deepEqual(calls[2].slice(1,5),f.sourceRect);assert.ok(r.poseV240.bounds.bottom>=420&&r.poseV240.bounds.bottom<422);assert.equal(r.poseV240.canonExact,false);
 }
});
