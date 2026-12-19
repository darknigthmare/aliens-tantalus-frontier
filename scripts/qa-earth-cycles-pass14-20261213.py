"""Verify the additional walking, spring and swelling poses on the live Earth renderer.

Pass the base URL of the module and an output directory. Every new encounter
is checked at four known positions or times. A separate pass uses the untouched
simulation clock. No game profile or persistent progress is created.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


STRIDE = {"maginot": 29, "neverland": 24, "tick": 9}
ROOMS = {
    "maginot": [7, 10, 18, 20],
    "neverland": [30, 30],
    "tick": [5, 6, 13, 28, 35, 39, 46, 50, 51, 54, 55],
    "leap": [8, 9, 24, 25, 36, 52, 53, 56],
    "swell": [12, 14, 19, 23, 29, 38, 42, 44],
}


def cases():
    for family, numbers in ROOMS.items():
        for i, number in enumerate(numbers):
            mode = ["patrol", "investigate", "hunt"][i % 3]
            if family in ("leap", "swell"):
                mode = "strike" if family == "leap" else "windup"
            yield f"R{number:02}", family, mode, (-1 if i % 2 else 1)
    yield "R12", "swell", "cooldown", 1
    yield "R14", "swell", "cooldown", -1


def verify(url, out):
    errors, samples, captured = [], [], set()
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))

        def start(motion="no-preference", missing=None, lang="fr", width=1280):
            page = browser.new_page(viewport={"width": width, "height": 800}, reduced_motion=motion)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
            page.on("requestfailed", lambda req: errors.append(req.url) if not missing or not req.url.endswith(missing) else None)
            if missing:
                page.route("**/" + missing, lambda route: route.abort())
            page.goto(url.rstrip("/") + "/?qa=1&lang=" + lang)
            page.evaluate("""async()=>{
              window.q=window.__EARTH_QA;
              window.r=await import('./src/alien-earth-raster-v12.js');
              window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
              window.prepare=([room,mode,facing])=>{
                q.loadRoom(room);q.freeze();
                const e=q.engine().enemies[0];
                q.place(e.x-180,e.z);
                const timer={windup:.95,strike:.52,cooldown:1.1}[mode]||0;
                Object.assign(e,{mode,facing,timer,stun:0,target:{x:e.x+65*facing,z:e.z}});
                q.engine().state.playSeconds=0;
              };
            }""")
            return page

        page = start()
        for room, family, mode, side in cases():
            sheet = f"cycle-{family}-" + ("left" if side == -1 else "right")
            page.evaluate("row=>prepare(row)", [room, mode, side])
            page.wait_for_function("id=>diag(id)?.status==='ready'", arg=sheet)
            frames = page.evaluate("""async ([sheet,stride,side])=>{
              const engine=q.engine(),e=engine.enemies[0],start=e.x,seen=[];
              const tick=()=>new Promise(requestAnimationFrame);
              const timers={windup:[.95,.65,.4,.1],strike:[.52,.37,.24,.11],cooldown:[1.05,.95,.85,.75]};
              for(let i=0;i<4;i++){
                if(stride)e.x=start+i*side*stride;
                else e.timer=timers[e.mode][i];
                engine.state.playSeconds=i*.075;
                const before=diag(sheet).draws;
                await tick();await tick();
                const row=diag(sheet),d=row.lastDraw;
                if(row.draws<=before||d.usage!=='cycle:'+e.kind||d.facing!==1)throw Error('Unexpected rendering for '+sheet);
                seen.push({frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight],
                           pivot:[d.pivotX,d.pivotY],position:[d.x,d.y],usage:d.usage});
              }
              return seen;
            }""", [sheet, STRIDE.get(family), side])
            expected = [3, 2, 1, 0] if mode == "cooldown" else [0, 1, 2, 3]
            assert [f["frame"] for f in frames] == expected, (room, sheet, frames)
            assert len({tuple(f["source"]) for f in frames}) == 4
            if family == "leap":
                rise = frames[0]["position"][1] - frames[2]["position"][1]
                assert (16 < rise < 26) if int(room[1:]) >= 49 else (33 < rise < 49)
            samples.append(dict(room=room, mode=mode, side=side, sheet=sheet, frames=frames))
            if sheet not in captured or (family == "leap" and int(room[1:]) >= 49):
                page.screenshot(path=out / f"{sheet}-{room}-{mode}.png")
                captured.add(sheet)
            print(room, mode, sheet, expected, flush=True)
        assert len(captured) == 10 and len({row["room"] for row in samples}) == 32

        # Observe actual ground contacts, including any change of direction.
        page.evaluate("""()=>{
          q.loadRoom('R05');
          window.observed=new Set();
          const previous=new Map();
          function collect(){
            for(const side of ['left','right']){
              const row=diag('cycle-tick-'+side);
              if(row.draws>0&&row.draws>previous.get(side))observed.add(row.lastDraw.frame);
              previous.set(side,row.draws);
            }
            if(observed.size<4)requestAnimationFrame(collect);
          }
          requestAnimationFrame(collect);
        }""")
        page.wait_for_function("observed.size===4")
        live = page.evaluate("()=>({frames:[...observed],seconds:q.engine().state.playSeconds})")
        assert live["seconds"] > 0
        assert page.evaluate("localStorage.getItem('atf.dlc.alien-earth.s1.profile-1')") is None
        page.close()

        page = start(missing="cycle-leap-right.png")
        page.evaluate("prepare(['R24','strike',1])")
        page.wait_for_function("diag('cycle-leap-right').status==='error' && diag('cycle-crawl-right').draws>0")
        page.close()
        page = start(motion="reduce")
        page.evaluate("prepare(['R50','patrol',1])")
        page.wait_for_function("diag('species19-adult').draws>0")
        assert page.evaluate("diag('cycle-tick-right').status") == "not-requested"
        page.close()
        # Open each card through the normal UI, including a narrow display.
        cards = []
        for lang, width in [("fr", 1280), ("en", 390)]:
            page = start(motion="reduce", lang=lang, width=width)
            page.locator('#panel [data-act="codex"]').first.click()
            page.locator('[data-act="codexTab"][data-tab="organisms"]').click()
            items = page.locator('[data-act="codexItem"]')
            assert items.count() == 8
            for i in range(8):
                items.nth(i).click()
                kind = page.locator("[data-organism]").get_attribute("data-organism")
                field = page.locator("#studySheet")
                assert field.input_value() == ""
                label = page.locator('label[for="studySheet"]').inner_text()
                assert label == ("Movement study" if lang == "en" else "Étude du mouvement"), label
                options = field.locator("option").evaluate_all("options=>options.slice(1).map(o=>o.value)")
                assert options and page.locator("#studyControls").is_hidden()
                for sheet in options:
                    await_status = "id=>diag(id).lastDraw?.usage==='codex:motion' && diag(id).lastDraw.frame===0"
                    field.select_option(sheet)
                    page.wait_for_function(await_status, arg=sheet)
                    assert page.locator("#studyStatus").inner_text() == "Pose 1 / 4"
                    frames = page.evaluate("""id=>{
                      const poses=[];
                      for(const action of ['studyPrev','studyNext','studyNext','studyNext','studyNext']){
                        document.querySelector('[data-act="'+action+'"]').click();
                        const d=diag(id).lastDraw;
                        if(d.usage!=='codex:motion'||d.offsetX+d.x<0||d.offsetY+d.y<0||
                          d.offsetX+d.x+d.width>320||d.offsetY+d.y+d.height>180)throw Error('Outside preview '+id);
                        poses.push(d.frame);
                      }
                      return poses;
                    }""", sheet)
                    assert frames == [3, 0, 1, 2, 3], (sheet, frames)
                    assert page.evaluate("()=>document.querySelector('.motion-plate').scrollWidth<=document.querySelector('.motion-plate').clientWidth+1")
                    if sheet == "cycle-swell-left":
                        page.locator(".motion-plate").scroll_into_view_if_needed()
                        page.screenshot(path=out / f"codex-{lang}.png")
                field.select_option("")
                assert page.locator("#studyControls").is_hidden()
                cards.append(dict(language=lang, width=width, kind=kind, sheets=options))
            assert page.evaluate("localStorage.getItem('atf.dlc.alien-earth.s1.profile-1')") is None
            page.close()
        assert len({s for card in cards for s in card["sheets"]}) == 18

        page = start(missing="cycle-maginot-left.png")
        page.evaluate("q.codex()")
        page.locator("#studySheet").select_option("cycle-maginot-left")
        page.wait_for_function("diag('field-xeno-maginot').draws>0 && document.querySelector('#studyStatus').textContent==='Mouvement indisponible'")
        page.close()
        browser.close()
    assert not errors, errors
    result = dict(cards=cards, codexFallback=True, samples=samples, liveClock=live, missingSheetFallback=True, reducedMotion=True, errors=errors)
    (out / "cycles.json").write_text(json.dumps(result, indent=2) + "\n")
    print("OK", len(samples), "cases and live gait", live)


if __name__ == "__main__":
    verify(sys.argv[1], Path(sys.argv[2]))
