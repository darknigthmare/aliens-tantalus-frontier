// Same cold browser, production renderer and deterministic seed for both builds.
// The isolated simulation uses the normal operation ticket. Service-worker cache
// policy is checked separately so speculative downloads do not mask a preload.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const options = process.argv.slice(2);
const pss = options.includes('--pss');
const output = options.find(value => !value.startsWith('--'));
const base = process.env.BASE_URL || (pss ? 'http://127.0.0.1:4756/' : 'http://127.0.0.1:4753/');
const baseline = process.env.BASELINE_URL || 'http://127.0.0.1:4753/';
const launch = () => chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});

// Optional Linux comparison. Only account for the processes of this disposable
// browser. A missing measurement must fail, never silently undercount a build.
async function browserPss(session) {
  const {processInfo} = await session.send('SystemInfo.getProcessInfo');
  const bytes = await Promise.all(processInfo.map(async ({id,type}) => {
    assert.ok(Number.isInteger(id) && id > 0);
    const rollup = await readFile('/proc/'+id+'/smaps_rollup','utf8');
    const size = Number(rollup.match(/^Pss:\s+(\d+) kB/m)?.[1]) * 1024;
    assert.ok(size > 0,'Missing PSS for Chromium '+type);
    return size;
  }));
  assert.ok(bytes.length);
  return bytes.reduce((sum,n) => sum+n,0);
}

async function record(browser,url) {
  const page = await browser.newPage({ viewport: {width:1280, height:800}, serviceWorkers:'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status()>=400) errors.push(r.url()); });
  const samples = [];
  if (pss) {
    const session = await browser.newBrowserCDPSession();
    await page.exposeFunction('sampleXenoMemory', async () => {
      samples.push(await browserPss(session));
    });
  }
  await page.goto(url, {waitUntil:pss ? 'networkidle' : 'load'});
  const result = await page.evaluate(async withMemory => {
    performance.setResourceTimingBufferSize(5000);
    const { createXenoTrialsRuntimeV96 } = await import('/src/xeno-trials-runtime-v96.js');
    const { createXenoTrialsProgressV96, beginXenoTrialsV96 } = await import('/src/xeno-trials-progress-v96.js');
    const ticket = beginXenoTrialsV96(createXenoTrialsProgressV96(), {
      playerId:'reference-v195-robot-xeno-obsidian',activityV119:{branch:'operations',id:'xto252-bioforge-escape-king'}
    });
    if (!ticket.applied) throw new Error('Missing native ticket');
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    document.body.replaceChildren(canvas);
    const loads = [];
    const runtime = createXenoTrialsRuntimeV96({ canvas, config:{...ticket.config,seed:25301},
      loadImage(path) {
        const image = new Image();
        image.src = path;
        return image.decode().then(() => {
          if (path.includes('/reference-')) loads.push({ path, bytes:image.naturalWidth*image.naturalHeight*4 });
          return image;
        });
      }
    });
    if (withMemory) await window.sampleXenoMemory();
    performance.clearResourceTimings();
    const start = performance.now();
    if (!await runtime.start()) throw new Error('Loading failed');
    const readyMs = performance.now()-start;
    const deadline = performance.now() + 15000;
    while (runtime.getState().tick < 12 && performance.now()<deadline) {
      const view=runtime.getState();
      if (view.paused) runtime.resume();
      if (view.presentation?.blocksSimulation) runtime.skipSequence();
      await new Promise(requestAnimationFrame);
    }
    if (runtime.getState().tick < 12) throw new Error('No simulation frames after startup');
    if (withMemory) await window.sampleXenoMemory();
    const intervals = [];
    let prev = await new Promise(requestAnimationFrame);
    for (let j=0;j<90;j++) {
      const next=await new Promise(requestAnimationFrame);
      intervals.push(next-prev);prev=next;
    }
    if (withMemory) await window.sampleXenoMemory();
    const state=runtime.getState();
    runtime.stop();
    intervals.sort((a,b)=>a-b);
    return {readyMs,medianFrameMs:intervals[45],p95FrameMs:intervals[85],tick:state.tick,
      roster:state.fighters.map(f=>f.id),decodedRGBABytes:loads.reduce((n,a)=>n+a.bytes,0),
      transferBytes:performance.getEntriesByType('resource').filter(r=>r.name.includes('/reference-')).reduce((n,r)=>n+r.encodedBodySize,0),
      files:loads.map(a=>a.path).sort()};
  },pss);
  assert.deepEqual(errors,[]);
  assert.ok(result.tick>0 && result.decodedRGBABytes>0 && result.transferBytes>0, JSON.stringify(result));
  await page.close();
  assert.deepEqual(result.roster,['reference-v195-robot-xeno-obsidian','reference-v195-robot-xeno-obsidian','reference-v195-robot-xeno-ivory']);
  if (pss) {
    assert.equal(samples.length,3);
    const [before,start,finish] = samples;
    result.memory = {before,start,finish,delta:finish-before};
  }
  return result;
}

const median = values => values.sort((a,b) => a-b)[Math.floor(values.length/2)];
const report = {viewport:[1280,800],frames:90,seed:25301,worker:'blocked',runs:[]};
if (pss) {
  assert.equal(process.platform,'linux','--pss needs Linux and readable Chromium smaps_rollup');
  assert.notEqual(new URL(base).href,new URL(baseline).href,'Supply two distinct Trials builds');
  report.note = 'Linux PSS in bytes, all processes reported by this Chromium instance. New browser per run. Read after network idle just before runtime.start(), at tick >=12, and after 90 measured animation frames.';
  for (const stage of ['before','after','after','before','after','before','before','after','before','after','after','before','before','after']) {
    const browser = await launch();
    try {
      report.browser = browser.version();
      const run = await record(browser,stage==='before' ? baseline : base);
      assert.equal(run.files.length,stage==='before' ? 42 : 9);
      report.runs.push({stage,...run});
      console.log(stage,run.memory);
    } finally { await browser.close(); }
  }
  report.median = {};
  for (const stage of ['before','after']) {
    const samples = report.runs.filter(run=>run.stage===stage);
    assert.equal(samples.length,7);
    report.median[stage] = Object.fromEntries(['before','start','finish','delta'].map(key =>
      [key,median(samples.map(run=>run.memory[key]))]));
  }
} else {
  const browser = await launch();
  try {
    report.browser = browser.version();
    for (let i=0;i<3;i++) report.runs.push(await record(browser,base));
  } finally { await browser.close(); }
  report.note = 'RGBA is a decoded image budget (width × height × 4), not browser process memory. Load time includes explicit image decoding.';
  const metrics = ['readyMs','medianFrameMs','p95FrameMs','decodedRGBABytes','transferBytes'];
  report.median = Object.fromEntries(metrics.map(key=>[key,median(report.runs.map(r=>r[key]))]));
}
if (output) await writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log({median:report.median,files:report.runs.map(r=>r.files.length),roster:report.runs[0].roster});
