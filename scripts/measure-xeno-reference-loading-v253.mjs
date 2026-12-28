// Same cold browser, production renderer and deterministic seed for both builds.
// The isolated simulation uses the normal operation ticket. Service-worker cache
// policy is checked separately so speculative downloads do not mask a preload.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
const runs = [];
try {
  for (let i=0; i<3; i++) {
    const page = await browser.newPage({ viewport: {width:1280, height:800}, serviceWorkers:'block' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status()>=400) errors.push(r.url()); });
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:4753/');
    const result = await page.evaluate(async () => {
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
      const intervals = [];
      let prev = await new Promise(requestAnimationFrame);
      for (let j=0;j<90;j++) {
        const next=await new Promise(requestAnimationFrame);
        intervals.push(next-prev);prev=next;
      }
      const state=runtime.getState();
      runtime.stop();
      intervals.sort((a,b)=>a-b);
      return {readyMs,medianFrameMs:intervals[45],p95FrameMs:intervals[85],tick:state.tick,
        roster:state.fighters.map(f=>f.id),decodedRGBABytes:loads.reduce((n,a)=>n+a.bytes,0),
        transferBytes:performance.getEntriesByType('resource').filter(r=>r.name.includes('/reference-')).reduce((n,r)=>n+r.encodedBodySize,0),
        files:loads.map(a=>a.path).sort()};
    });
    assert.deepEqual(errors,[]);
    assert.ok(result.tick>0 && result.decodedRGBABytes>0 && result.transferBytes>0, JSON.stringify(result));
    runs.push(result);
    await page.close();
  }
  const metrics = ['readyMs','medianFrameMs','p95FrameMs','decodedRGBABytes','transferBytes'];
  const median = Object.fromEntries(metrics.map(key=>[key,runs.map(r=>r[key]).sort((a,b)=>a-b)[1]]));
  const result = { browser:browser.version(),viewport:[1280,800],frames:90,seed:25301,worker:'blocked',
    note:'RGBA is a decoded image budget (width × height × 4), not browser process memory. Load time includes explicit image decoding.', median,runs };
  if (process.argv[2]) await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
  console.log({median,files:runs.map(r=>r.files.length),roster:runs[0].roster});
} finally { await browser.close(); }
