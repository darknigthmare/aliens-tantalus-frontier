"""Observe Wendy's rescue outfit in the game and the bilingual motion viewer.

Arguments: URL of the served Earth module and output directory. The opt-in
fixture supplies room and spawn only. The keyboard, clock, collision handling,
animation, pause and guide all use the running game. The touch pass starts
from a declared checkpoint without loading the QA interface.
"""
import json
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


SHEETS = [f"wendy-{pace}-{side}" for pace in ("walk", "run") for side in ("left", "right")]
ROOMS = ["R09", "R10", "R11", "R12", "R37", "R38"]
SAVE_KEY = "atf.dlc.alien-earth.s1.profile-1"




def touch_run(browser, url, checkpoint, out, errors):
    # A fresh context resumes a declared checkpoint, with no QA hook. Send
    # actual multi-touch events through Chromium so both captures coexist.
    origin = urlsplit(url)
    key = {"name": SAVE_KEY, "value": checkpoint}
    state = {"cookies": [], "origins": [{"origin": f"{origin.scheme}://{origin.netloc}", "localStorage": [key]}]}
    context = browser.new_context(has_touch=True, viewport={"width": 390, "height": 800}, storage_state=state)
    page = context.new_page()
    page.set_default_timeout(12000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda req: errors.append(req.url))
    page.goto(url.rstrip("/") + "/?lang=en")
    assert page.evaluate("typeof window.__EARTH_QA") == "undefined"
    page.locator('#panel [data-act="continue"]').tap()
    page.evaluate("""async ()=>{
      const r=await import('./src/alien-earth-raster-v12.js');
      window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
    }""")
    page.wait_for_function("diag('wendy-idle').draws>0")
    buttons = []
    for code in ["ShiftLeft", "ArrowRight"]:
        button = page.locator(f'#touch [data-hold="{code}"]')
        assert button.is_visible()
        box = button.bounding_box()
        assert box["x"] >= 0 and box["x"]+box["width"] <= 390
        buttons.append(dict(id=len(buttons), x=box["x"]+box["width"]/2, y=box["y"]+box["height"]/2))
    cdp = context.new_cdp_session(page)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": buttons})
    page.wait_for_function("diag('wendy-run-right').draws>4")
    assert page.evaluate("diag('wendy-run-right').lastDraw.usage") == "stride:wendy"
    page.screenshot(path=out / "touch-en.png")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    n = page.evaluate("diag('wendy-idle').draws")
    page.wait_for_function("n=>diag('wendy-idle').draws>n", arg=n)
    assert page.evaluate("key=>localStorage.getItem(key)", SAVE_KEY) == checkpoint
    context.close()
    return dict(width=390, language="en", action="ShiftLeft+ArrowRight", resumedSave=True,
                qaHook=False, released=True, sheet="wendy-run-right")


def verify(url, out):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked, rounds, studies = [], [], [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))

        def start(lang="fr", width=1280, reduced=False, missing=None):
            page = browser.new_page(viewport={"width": width, "height": 800},
                                    reduced_motion="reduce" if reduced else "no-preference")
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda req: (blocked if missing and req.url.endswith(missing)
                                                  else errors).append(req.url))
            if missing:
                page.route("**/" + missing, lambda route: route.abort())
            page.goto(url.rstrip("/") + "/?qa=1&lang=" + lang)
            page.set_default_timeout(12000)
            page.evaluate("""async ()=>{
              window.q=__EARTH_QA;
              const r=await import('./src/alien-earth-raster-v12.js');
              window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
              window.load=room=>{q.loadRoom(room);q.place(555,room==='R37'?125:174)};
              window.watch=id=>{
                let previous=diag(id).draws;
                const seen=window.seen=[];
                function collect(){
                  const row=diag(id),d=row.lastDraw;
                  if(row.draws>previous){
                    previous=row.draws;
                    if(d.usage!=='stride:wendy'||d.facing!==1)throw Error('Wrong source '+id);
                    if(!seen.some(s=>s.frame===d.frame)){
                      seen.push({frame:d.frame,x:q.engine().player.x,seconds:q.engine().state.playSeconds,
                        y:d.y,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight]});
                    }
                  }
                  if(seen.length<4)requestAnimationFrame(collect);
                }
                requestAnimationFrame(collect);
              };
            }""")
            return page

        def close(page):
            assert page.evaluate("key=>localStorage.getItem(key)", SAVE_KEY) is None
            page.close()

        page = start()
        checkpoint = page.evaluate("""()=>{
            load('R09');
            return JSON.stringify(q.state());
        }""")
        for i, room in enumerate(ROOMS):
            sheet = SHEETS[i % 4]
            page.evaluate("room=>load(room)", room)
            page.wait_for_function("!q.engine().moving && diag('wendy-idle').status==='ready'")
            page.evaluate("id=>watch(id)", sheet)
            direction = "ArrowLeft" if sheet.endswith("left") else "ArrowRight"
            if "run" in sheet:
                page.keyboard.down("Shift")
            page.keyboard.down(direction)
            page.wait_for_function("seen.length===4")
            frames = page.evaluate("seen")
            assert sorted(f["frame"] for f in frames) == [0, 1, 2, 3]
            assert len({tuple(f["source"]) for f in frames}) == 4
            speed = (frames[-1]["x"] - frames[0]["x"]) / (frames[-1]["seconds"] - frames[0]["seconds"])
            expected = (225 if "walk" in sheet else 321.75) * (-1 if sheet.endswith("left") else 1)
            assert abs(speed - expected) < .001, (sheet, frames)
            # Preserve one live frame while taking the screenshot, then check
            # that the pose and location also freeze in the normal pause menu.
            page.evaluate("q.freeze()")
            if i < 4:
                page.screenshot(path=out / f"{sheet}-{room}.png")
            page.keyboard.up(direction)
            page.keyboard.up("Shift")
            page.evaluate("q.pause()")
            page.wait_for_function("document.querySelector('[data-act=resume]')")
            pose = "id=>[q.engine().player.x,q.engine().state.playSeconds,diag(id).lastDraw.frame]"
            paused = page.evaluate(pose, sheet)
            page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
            assert page.evaluate(pose, sheet) == paused
            before = page.evaluate("diag('wendy-idle').draws")
            page.locator('#panel [data-act="resume"]').first.click()
            page.wait_for_function("n=>!q.engine().moving && diag('wendy-idle').draws>n", arg=before)
            rounds.append(dict(room=room, sheet=sheet, frames=frames, speed=round(speed, 2)))
            print(room, sheet, [f["frame"] for f in frames], flush=True)
        close(page)

        # A missing body sheet must leave the player controllable. The one
        # intentional network cancellation is recorded and checked by name.
        page = start(missing="wendy-walk-right.png")
        page.evaluate("load('R09')")
        page.keyboard.down("ArrowRight")
        page.wait_for_function("diag('wendy-walk-right').status==='error' && q.engine().player.x>670")
        failure = page.evaluate("diag('wendy-walk-right')")
        assert failure["draws"] == 0 and failure["error"] == "image-load-failed" and len(blocked) == 1
        page.keyboard.up("ArrowRight")
        close(page)

        for room, reduced, crouch in [("R09", True, False), ("R10", False, True), ("R51", False, False)]:
            page = start(reduced=reduced)
            page.evaluate("room=>load(room)", room)
            if crouch:
                page.keyboard.down("KeyC")
            page.keyboard.down("ArrowLeft")
            page.wait_for_function("q.engine().player.x<490")
            assert page.evaluate("ids=>ids.every(id=>diag(id).status==='not-requested')", SHEETS)
            close(page)

        for lang, width in [("fr", 1280), ("en", 390)]:
            page = start(lang, width, reduced=True)
            page.locator('#panel [data-act="codex"]').first.click()
            page.locator('[data-act="codexTab"][data-tab="people"]').click()
            field = page.locator("#studySheet")
            assert page.locator("[data-stride]").get_attribute("data-stride") == "wendy"
            options = field.locator("option").evaluate_all("opts=>opts.slice(1).map(o=>[o.value,o.text])")
            assert [o[0] for o in options] == SHEETS + ["wendy-crouch-left", "wendy-crouch-right"]
            assert options[0][1] == ("Walk left" if lang == "en" else "Marche vers la gauche")
            for sheet, label in options:
                field.select_option(sheet)
                page.wait_for_function("id=>diag(id).lastDraw?.usage==='codex:motion' && diag(id).lastDraw.frame===0", arg=sheet)
                poses = page.evaluate("""id=>{
                  const frames=[];
                  for(const action of ['studyPrev','studyNext','studyNext','studyNext','studyNext']){
                    document.querySelector('[data-act="'+action+'"]').click();
                    const d=diag(id).lastDraw;
                    if(d.offsetX+d.x<0||d.offsetY+d.y<0||
                      d.offsetX+d.x+d.width>320||d.offsetY+d.y+d.height>180)throw Error('Clipped '+id);
                    frames.push(d.frame);
                  }
                  return frames;
                }""", sheet)
                assert poses == [3, 0, 1, 2, 3]
                assert page.locator(".motion-plate").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                studies.append(dict(language=lang, width=width, sheet=sheet, label=label, frames=poses))
            page.locator(".motion-plate").scroll_into_view_if_needed()
            page.screenshot(path=out / f"people-{lang}.png")
            field.select_option("")
            assert page.locator("#studyControls").is_hidden()
            page.locator('[data-act="codexItem"]').nth(1).click()
            assert page.locator("#studySheet").count() == 0
            close(page)
        touch = touch_run(browser, url, checkpoint, out, errors)
        browser.close()
    assert not errors, errors
    result = dict(rounds=rounds, studies=studies, errors=errors, pause=True, resume=True,
                  reducedMotion=True, crouch=True, duct=True, noSaveChanges=True, missingSheet=failure, touch=touch)
    (out / "strides.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    verify(sys.argv[1], Path(sys.argv[2]))
