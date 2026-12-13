"""Chromium exercise for the eight Earth animation sheets.

Run with the source or built module's base URL and an evidence directory.
An isolated QA context holds the authored encounters still while sampling
distance and native timers. A second run observes the unmodified game clock.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


CASES = [
    ("R08", "patrol", 1, "cycle-crawl-right"),
    ("R24", "hunt", -1, "cycle-crawl-left"),
    ("R52", "investigate", 1, "cycle-crawl-right"),
    ("R53", "hunt", -1, "cycle-crawl-left"),
    ("R56", "patrol", 1, "cycle-crawl-right"),
    ("R24", "strike", 1, "cycle-crawl-right"),
    ("R12", "patrol", 1, "cycle-flight-right"),
    ("R14", "hunt", -1, "cycle-flight-left"),
    ("R26", "windup", 1, "cycle-bloom"),
    ("R45", "cooldown", 1, "cycle-bloom"),
    ("R16", "observing", 1, "cycle-observation"),
    ("R27", "patrol", 1, "cycle-host-right"),
    ("R27", "hunt", -1, "cycle-host-left"),
]


def verify(url, out):
    errors = []
    out.mkdir(parents=True, exist_ok=True)
    evidence = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
        page.set_default_timeout(25000)
        page.on("pageerror", lambda error: errors.append(str(error)))

        def start():
            page.goto(url.rstrip("/") + "/?qa=1&lang=fr")
            page.evaluate("""async()=>{
              window.q=window.__EARTH_QA;
              window.r=await import('./src/alien-earth-raster-v12.js');
              window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
              window.prepare=([room,mode,facing,id])=>{
                q.loadRoom(room);q.freeze();const e=q.engine().enemies[0];
                q.place(e.x-180,e.z);
                Object.assign(e,{mode,facing,stun:0,timer:mode==='windup'?1.1:mode==='strike' ? .52 : 1.6});
                if(['windup','strike'].includes(mode))e.target={x:e.x+60*facing,z:e.z};
                q.engine().state.playSeconds=0;
              };
            }""")

        start()
        for case in CASES:
            room, mode, side, sheet = case
            page.evaluate("row=>prepare(row)", case)
            page.wait_for_function("id=>diag(id)?.status==='ready'", arg=sheet)
            frames = page.evaluate("""async ([room,mode,side,id])=>{
              const engine=q.engine(),e=engine.enemies[0],start=e.x,seen=[];
              const tick=()=>new Promise(requestAnimationFrame);
              for(let index=0;index<4;index++){
                if(id.startsWith('cycle-host') || (id.startsWith('cycle-crawl')&&mode!=='strike')){
                  e.x=start+index*side*(id.startsWith('cycle-host')?24:10);
                }
                if(mode==='strike')e.timer=.52-index*.13;
                if(mode==='windup')e.timer=1.1-index*.13;
                if(mode==='cooldown')e.timer=[1.4,.56,.33,.1][index];
                engine.state.playSeconds=mode==='observing'?[0,2.47,2.59,2.72][index]:index*.067;
                const before=diag(id).draws;
                await tick();await tick();
                const row=diag(id);
                if(row.draws<=before)throw Error(room+' no new rendering for '+id);
                const d=row.lastDraw;
                seen.push({frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight],
                           pivot:[d.pivotX,d.pivotY],position:[d.x,d.y],usage:d.usage});
              }
              return seen;
            }""", case)
            expected = [3, 2, 1, 0] if mode == "cooldown" else [0, 1, 2, 3]
            assert [row["frame"] for row in frames] == expected, (case, frames)
            assert len({str(row["source"]) for row in frames}) == len(set(expected))
            assert all(row["usage"].startswith("cycle:") for row in frames)
            evidence.append(dict(room=room, mode=mode, side=side, sheet=sheet, frames=frames))
            page.screenshot(path=out / f"{sheet}-{room}-{mode}.png")
            print(room, mode, sheet, expected, flush=True)

        # Let the normal game clock and enemy update drive one complete blink.
        page.evaluate("q.loadRoom('R16')")
        page.evaluate("""()=>{
          window.observed=new Set();
          function collect(){
            if(q.engine().enemies[0]?.mode==='observing'){
              const row=diag('cycle-observation');
              if(row.draws>0)observed.add(row.lastDraw.frame);
            }
            if(observed.size<4)requestAnimationFrame(collect);
          }
          requestAnimationFrame(collect);
        }""")
        page.wait_for_function("observed.size===4")
        live = page.evaluate("()=>({frames:[...observed],seconds:q.engine().state.playSeconds})")
        assert live["seconds"] > 2
        page.evaluate("q.freeze()")

        # Verify fallback in actual gameplay, not only the selector.
        page.route("**/cycle-observation.png", lambda route: route.abort())
        start()
        page.evaluate("row=>prepare(row)", CASES[10])
        page.wait_for_function("diag('cycle-observation').status==='error'&&diag('field-eye-caged').draws>0")
        page.emulate_media(reduced_motion="reduce")
        start()
        page.evaluate("row=>prepare(row)", CASES[10])
        page.wait_for_function("diag('field-eye-caged').draws>0")
        assert page.evaluate("diag('cycle-observation').status") == "not-requested"
        assert page.evaluate("localStorage.getItem('atf.dlc.alien-earth.s1.profile-1')") is None
        browser.close()
    assert not errors, errors
    result = dict(samples=evidence, liveClock=live, missingSheetFallback=True, reducedMotion=True, errors=errors)
    (out / "cycles.json").write_text(json.dumps(result, indent=2) + "\n")
    print("OK", len(evidence), "cases and live blink", live)


if __name__ == "__main__":
    verify(sys.argv[1], Path(sys.argv[2]))
