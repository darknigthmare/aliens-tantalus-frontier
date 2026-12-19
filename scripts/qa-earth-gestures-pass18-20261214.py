"""Verify low traversal and conversations on a running Earth module.

Arguments are the served module URL and an output folder. The room fixture
sets a spawn and nothing else. Real inputs, timers, actions and saves are
left to the game. Touch passes use a fresh normal page with an initial save.
"""
import json
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


LOW_ROOMS = ["R09", "R10", "R11", "R12", "R37", "R38", "R51"]
SPEAKERS = [
    ("R01", "sylvia", "sylvia"),
    ("R04", "arthur", "arthur"),
    ("R21", "curly", "curly-neverland"),
    ("R31", "boy", "boy"),
]
KEY = "atf.dlc.alien-earth.s1.profile-1"
LOW = ["wendy-crouch-left", "wendy-crouch-right"]
SETUP = """async ()=>{
  const r=await import('./src/alien-earth-raster-v12.js');
  window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
  window.q=window.__EARTH_QA;
  window.enter=(room,side)=>{
    q.loadRoom(room);
    const task=q.engine().room.task;
    if(side)q.place(task.x+side*63,task.z);
    else q.place(555,['R37','R51'].includes(room)?125:174);
  };
  window.watch=(id,usage)=>{
    const frames=window.framesSeen=[];
    let count=diag(id).draws;
    function tick(){
      const a=diag(id),d=a.lastDraw;
      if(a.draws>count&&d.usage===usage&&!frames.some(p=>p.frame===d.frame)){
        if(d.facing!==1)throw Error('Reflected source '+id);
        frames.push({frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight]});
      }
      count=a.draws;
      if(frames.length<4)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };
}"""


def four_frames(page):
    page.wait_for_function("framesSeen.length===4")
    frames = page.evaluate("framesSeen")
    assert sorted(row["frame"] for row in frames) == [0, 1, 2, 3]
    assert len({tuple(row["source"]) for row in frames}) == 4
    return frames


def speakers(page, out):
    rows = []
    for room, role, costume in SPEAKERS:
        for side, direction, choice in [(-1, "left", 0), (1, "right", 1)]:
            sheet = costume + "-gesture-" + direction
            task = "AE-" + room[1:]
            page.evaluate("([room,side,sheet,usage])=>{enter(room,side);watch(sheet,usage)}",
                          [room, side, sheet, "gesture:" + role])
            field = four_frames(page)
            assert page.evaluate("q.engine().nearestInteraction().id") == task
            page.evaluate("([sheet,usage])=>watch(sheet,usage)", [sheet, "dialog:" + role])
            page.keyboard.press("KeyE")
            actor = page.locator("#earthSpeaker")
            actor.wait_for()
            assert actor.get_attribute("data-role") == role and int(actor.get_attribute("data-facing")) == side
            elapsed = page.evaluate("q.engine().state.playSeconds")
            page.wait_for_function("framesSeen.some(f=>f.frame===2)")
            page.screenshot(path=out / (sheet + ".png"))
            dialog = four_frames(page)
            assert sorted(field, key=lambda f: f["frame"]) == sorted(dialog, key=lambda f: f["frame"])
            assert page.evaluate("q.engine().state.playSeconds") == elapsed
            assert page.locator("#panel").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            page.locator(f'[data-act="dialogChoice"][data-choice="{choice}"]').click()
            page.wait_for_function("id=>q.engine().state.completed.includes(id)", arg=task)
            assert page.evaluate("id=>q.engine().state.choices[id]", task) == choice
            rows.append(dict(room=room, sheet=sheet, choice=choice, task=task, actor=role,
                             field=field, dialogue=dialog, simulationPaused=True))
            print(room, direction, task, choice, flush=True)
    page.evaluate("enter('R32',-1)")
    page.keyboard.press("KeyE")
    page.locator('#shell[data-state="dialog"]').wait_for()
    assert page.locator("#earthSpeaker").count() == 0
    page.keyboard.press("Escape")
    assert page.evaluate("q.engine().pending===null")
    return rows


def crouch(page, out):
    rows = []
    for i, room in enumerate(LOW_ROOMS):
        sheet = LOW[i % 2]
        direction = "ArrowRight" if i % 2 else "ArrowLeft"
        page.evaluate("([room,sheet])=>{enter(room);watch(sheet,'crouch:wendy')}", [room, sheet])
        if room != "R51":
            page.keyboard.down("KeyC")
        page.keyboard.down(direction)
        frames = four_frames(page)
        assert page.evaluate("q.engine().moving && q.engine().crouching")
        assert page.evaluate("q.engine().player.x>555") == (direction == "ArrowRight")
        page.evaluate("q.freeze()")
        if room in ("R09", "R10", "R51"):
            page.screenshot(path=out / (sheet + ("-R51" if room == "R51" else "") + ".png"))
        page.keyboard.up(direction)
        page.keyboard.up("KeyC")
        page.evaluate("q.resume()")
        page.wait_for_function("!q.engine().moving")
        assert page.evaluate("q.engine().crouching") == (room == "R51")
        rows.append(dict(room=room, sheet=sheet, frames=frames, forced=room == "R51"))
        print(room, sheet, flush=True)
    return rows


def guide(page, lang, out):
    page.locator('#panel [data-act="codex"]').first.click()
    page.locator('[data-tab="people"]').click()
    cards = page.locator('[data-act="codexItem"]')
    assert cards.count() == 7
    rows = []
    for index in [0, 3, 4, 5, 6]:
        cards.nth(index).click()
        field = page.locator("#studySheet")
        role = page.locator("[data-stride]").get_attribute("data-stride")
        expected = LOW if index == 0 else [SPEAKERS[index-3][2] + "-gesture-" + side for side in ("left", "right")]
        options = field.locator("option").evaluate_all("a=>a.slice(-2).map(o=>[o.value,o.text])")
        assert [o[0] for o in options] == expected
        assert ("gauche" if lang == "fr" else "left") in options[0][1]
        assert ("droite" if lang == "fr" else "right") in options[1][1]
        for sheet, label in options:
            field.select_option(sheet)
            page.wait_for_function("id=>diag(id).lastDraw?.usage==='codex:motion' && diag(id).lastDraw.frame===0", arg=sheet)
            frames = page.evaluate("""id=>{
              const frames=[];
              for(const name of ['studyPrev','studyNext','studyNext','studyNext','studyNext']){
                document.querySelector('[data-act="'+name+'"]').click();
                const d=diag(id).lastDraw;
                if(d.offsetX+d.x<0||d.offsetY+d.y<0||d.offsetX+d.x+d.width>320||
                  d.offsetY+d.y+d.height>180)throw Error('Clipped '+id);
                frames.push(d.frame);
              }
              return frames;
            }""", sheet)
            assert frames == [3, 0, 1, 2, 3]
            assert page.locator(".motion-plate").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            rows.append(dict(lang=lang, role=role, sheet=sheet, label=label, frames=frames))
        if role == "curly":
            page.locator(".motion-plate").scroll_into_view_if_needed()
            page.screenshot(path=out / ("guide-" + lang + ".png"))
        field.select_option("")
        assert page.locator("#studyControls").is_hidden()
    return rows


def touch(page, out):
    page.locator('#panel [data-act="continue"]').tap()
    page.wait_for_function("diag('wendy-idle').draws>0")
    points = []
    for code in ["KeyC", "ArrowRight"]:
        button = page.locator(f'#touch [data-hold="{code}"]')
        assert button.is_visible()
        box = button.bounding_box()
        assert box["x"] >= 0 and box["x"]+box["width"] <= 390
        points.append(dict(id=len(points), x=box["x"]+box["width"]/2, y=box["y"]+box["height"]/2))
    cdp = page.context.new_cdp_session(page)
    page.evaluate("watch('wendy-crouch-right','crouch:wendy')")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": points})
    poses = four_frames(page)
    page.screenshot(path=out / "touch-en.png")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    n = page.evaluate("diag('wendy-idle').draws")
    page.wait_for_function("n=>diag('wendy-idle').draws>n", arg=n)
    return poses


def verify(url, out):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))

        def start(lang="fr", reduced=False, checkpoint=None, missing=None):
            loc = urlsplit(url)
            origin = f"{loc.scheme}://{loc.netloc}"
            session = {"cookies": [], "origins": [{"origin": origin, "localStorage": [{"name": KEY, "value": checkpoint}]}]}
            page = browser.new_page(viewport={"width": 1280 if lang == "fr" else 390, "height": 800},
                                    has_touch=checkpoint is not None, storage_state=session if checkpoint else None,
                                    reduced_motion="reduce" if reduced else "no-preference")
            page.set_default_timeout(20000)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda req: (blocked if missing and req.url.endswith(missing) else errors).append(req.url))
            if missing:
                page.route("**/" + missing, lambda route: route.abort())
            page.goto(url.rstrip("/") + ("/?lang=" if checkpoint else "/?qa=1&lang=") + lang)
            page.evaluate(SETUP)
            assert page.evaluate("typeof __EARTH_QA==='undefined'") == (checkpoint is not None)
            return page

        page = start()
        low_save = page.evaluate("()=>{enter('R09');return JSON.stringify(q.state())}")
        talk_save = page.evaluate("()=>{enter('R21',1);return JSON.stringify(q.state())}")
        terrain = crouch(page, out)
        meetings = speakers(page, out)
        assert page.evaluate("k=>localStorage.getItem(k)", KEY) is None
        page.close()
        page = start("en", checkpoint=low_save)
        mobile = touch(page, out)
        assert page.evaluate("k=>localStorage.getItem(k)", KEY) == low_save
        page.close()
        page = start("en", checkpoint=talk_save)
        page.locator('#panel [data-act="continue"]').tap()
        page.locator('[data-hold="KeyE"]').tap()
        page.wait_for_function("diag('curly-neverland-gesture-right').lastDraw?.usage==='dialog:curly'")
        assert page.locator("#panel").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        page.screenshot(path=out / "dialog-en.png")
        page.locator('[data-act="dialogChoice"][data-choice="1"]').tap()
        page.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).choices['AE-21']===1", arg=KEY)
        page.reload()
        page.locator('#panel [data-act="continue"]').tap()
        page.evaluate(SETUP)
        page.wait_for_function("diag('curly-neverland-idle').draws>0")
        assert page.evaluate("diag('curly-neverland-gesture-right').status") == "not-requested"
        assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).choices['AE-21']", KEY) == 1
        page.close()

        page = start(reduced=True)
        page.evaluate("enter('R04',1)")
        page.keyboard.press("KeyE")
        page.locator("#earthSpeaker").wait_for()
        page.wait_for_function("diag('arthur-idle').draws>0")
        assert page.evaluate("diag('arthur-gesture-right').status") == "not-requested"
        page.keyboard.press("Escape")
        page.evaluate("enter('R51')")
        page.keyboard.down("ArrowRight")
        page.wait_for_function("q.engine().player.x>660 && diag('wendy-crouch-right').draws>3")
        assert page.evaluate("diag('wendy-crouch-right').lastDraw.frame") == 0
        page.close()

        page = start(missing="arthur-gesture-left.png")
        page.evaluate("enter('R04',-1)")
        page.wait_for_function("diag('arthur-gesture-left').status==='error' && diag('arthur-idle').draws>0")
        page.keyboard.press("KeyE")
        page.locator('[data-act="dialogChoice"][data-choice="0"]').click()
        assert page.evaluate("q.engine().state.choices['AE-04']") == 0
        assert len(blocked) == 1
        page.close()
        cards = []
        for lang in ["fr", "en"]:
            page = start(lang, reduced=True)
            cards += guide(page, lang, out)
            page.close()
        version = browser.version
        browser.close()

    assert not errors, errors
    result = dict(browser=version, errors=errors, crouch=terrain, meetings=meetings, cards=cards,
                  mobileCrouch=mobile, mobileTalkSavedReloaded=True, monologueNoDouble=True,
                  missingSheetFallback=True, reducedMotion=True)
    (out / "gestures.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    verify(sys.argv[1], Path(sys.argv[2]))
