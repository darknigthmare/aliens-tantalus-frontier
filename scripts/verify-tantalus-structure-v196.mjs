import assert from 'node:assert/strict';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {auditWeaponPngV120} from './audit-weapon-png-v120.mjs';
import {getTantalusHullLayoutV193} from '../src/tantalus-hull-layout-v193.js';
import {drawTantalusHullV193} from '../src/tantalus-hull-renderer-v193.js';
import {HUB_TANTALUS_STRUCTURE_ASSETS_V196 as assets,TANTALUS_STRUCTURE_CELLS_V196 as cells,getTantalusStructurePlanV196,paintTantalusStructureV196,paintTantalusCeilingTrayV196} from '../src/tantalus-structure-materials-v196.js';
const a=assets[0],images=new Map([[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]]);
const fixture=()=>{let depth=0;const calls=[],ctx=new Proxy({save(){depth++;},restore(){assert.ok(depth>0);depth--;},drawImage(...args){calls.push(['image',...args]);}}, {get:(o,k)=>k in o?o[k]:(...args)=>calls.push([k,...args])});return{ctx,calls,balanced:()=>assert.equal(depth,0)};};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('original structure PNG is pinned and every admitted material face is solid without the external matte fringe',()=>{
  const path=fileURLToPath(new URL('..'+a.path,import.meta.url)),png=auditWeaponPngV120(path);assert.equal(png.sha256,a.sha256);assert.equal(readFileSync(path).length,a.bytes);
  assert.deepEqual([png.width,png.height],[2172,724]);
  for(const c of Object.values(cells))for(let y=c.source.y;y<c.source.y+c.source.h;y++)for(let x=c.source.x;x<c.source.x+c.source.w;x++)assert.ok(png.pixelAlpha(x,y)>=240);
});
test('all four native hulls retain their exact rings and an orthonormal local basis at every cut face',()=>{
  for(let deck=0;deck<4;deck++){const layout=getTantalusHullLayoutV193(deck),before=structuredClone(layout),p=getTantalusStructurePlanV196(layout,{cameraX:0,width:5120});assert.ok(p.parts.length>0);
    for(const part of p.parts){const t=part.tangent;near(t.x*t.x+t.y*t.y,1);near(t.x*(-t.y)+t.y*t.x,0);
      const band=p.bands.find(b=>b.id===part.id),j=(part.edge+1)%band.inner.length;assert.deepEqual(part.polygon,[band.inner[part.edge],band.inner[j],band.outer[j],band.outer[part.edge]]);
    }
    const moved={...layout};for(const key of ['inner','structure','armor','outer'])moved[key]=layout[key].map(v=>({x:v.x+733,y:v.y}));
    const q=getTantalusStructurePlanV196(moved,{cameraX:733,width:5120});assert.equal(p.parts.length,q.parts.length);
    p.parts.forEach((v,i)=>{near(q.parts[i].origin.x-v.origin.x,733);near(q.parts[i].localBounds.w,v.localBounds.w);near(q.parts[i].tangent.x,v.tangent.x);near(q.parts[i].tangent.y,v.tangent.y);});assert.deepEqual(layout,before);
  }
  assert.equal(getTantalusStructurePlanV196({inner:[],structure:[],armor:[],outer:[]}),null);
});
test('the native hull renderer inserts texture between its filled rings and readable native seams, restoring context on failure',()=>{
  const f=fixture(),layout=getTantalusHullLayoutV193(0),p=drawTantalusHullV193(f.ctx,layout,{materialPainter:(c,l,o)=>paintTantalusStructureV196(c,images,l,o)});
  assert.ok(p.materialsV196.drawn>0);const image=f.calls.findIndex(c=>c[0]==='image'),firstFill=f.calls.findIndex(c=>c[0]==='fill');assert.ok(image>firstFill);assert.ok(f.calls.slice(image).some(c=>c[0]==='stroke'));f.balanced();
  const empty=fixture();assert.equal(paintTantalusStructureV196(empty.ctx,new Map(),layout),null);assert.equal(empty.calls.length,0);
  const broken=fixture();broken.ctx.drawImage=()=>{throw Error('draw failed');};assert.throws(()=>paintTantalusStructureV196(broken.ctx,images,layout));broken.balanced();
});
test('complete cable trays stay in the actual38px ceiling envelope and subtract overlapping human/portal holes as a union',()=>{
  const f=fixture(),holes=[{x:120,y:120,w:80,h:80},{x:170,y:130,w:80,h:60}],o={id:'actual-ceiling-test',art:'ceilingCables',x:40,y:-16,w:420,h:124};
  const p=paintTantalusCeilingTrayV196(f.ctx,images,o,holes,{phase:'front'});assert.deepEqual(p.bounds,{x:40,y:132,w:420,h:38});assert.ok(p.drawn>0);
  for(const r of p.regions)for(const h of holes)assert.equal(r.x<h.x+h.w&&r.x+r.w>h.x&&r.y<h.y+h.h&&r.y+r.h>h.y,false);
  assert.equal(p.collidable,false);f.balanced();assert.equal(paintTantalusCeilingTrayV196(f.ctx,images,{...o,art:'maintenancePipe'}),null);
});
