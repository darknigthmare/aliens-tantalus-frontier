"""Check the four speaker walks on the actual campaign canvas in Chromium.

The opt-in test API prepares rooms with prior chapter objectives complete
and places the player within speaking distance. A separate touch run imports
one of those fixtures, uses the UI and reloads the actual mid-walk save.
"""
import json
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

SETUP = """async()=>{
  const raster=await import('./src/alien-earth-raster-v12.js');
  const {blocked,SAVE_KEY}=await import('./src/alien-earth-core.js');
  const {EARTH_SPEAKER_WALKS_V22}=await import('./src/alien-earth-guides-pass21.js');
  window.diag=id=>raster.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
  window.q=window.__EARTH_QA;
  window.e=()=>q.engine();
  window.stored=()=>JSON.parse(localStorage.getItem(SAVE_KEY));
  window.place=(route,side,seed=false)=>{
    q.loadRoom(route.room);
    q.place(route.x+side*63,route.z);
    if(e().nearestInteraction()?.id!==route.task)throw Error('Unreachable task');
    if(seed)localStorage.setItem(SAVE_KEY,JSON.stringify(q.state()));
  };
  window.watch=route=>{
    const engine=e(),samples=[];
    window.poses=samples;
    let prior=diag(route.sheet).draws;
    function sample(){
      if(engine!==e())return;
      const a=engine.speakerActor;
      if(a?.moving){
        const d=diag(route.sheet);
        if(d.draws>prior){
          const p=d.lastDraw;
          if(engine.relay||engine.room.id!==route.room||
              p.usage!=='campaign:'+route.costume||p.facing!==1||
              (p.frame>=4)!==(a.facing===1)||p.y!==411+route.z*1.08||
              p.x<0||p.x>1280||blocked(engine.room,a.x,a.z))throw Error('Wrong speaker render');
          if(!samples.some(v=>v.frame===p.frame)){
            samples.push({frame:p.frame,source:[p.sourceX,p.sourceY,p.sourceWidth,p.sourceHeight],
              x:a.x,z:a.z,screenX:p.x,floor:p.y,facing:a.facing,usage:p.usage});
          }
          prior=d.draws;
        }
      }
      if(a||!engine.state.completed.includes(route.task))requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  };
  return EARTH_SPEAKER_WALKS_V22;
}"""


def start_dialogue(page, route, touch=False):
    if touch:
        page.locator("[data-hold=KeyE]").tap()
    else:
        page.keyboard.press("KeyE")
    actor = page.locator("#earthSpeaker")
    actor.wait_for()
    assert actor.get_attribute("data-role") == route["role"]
    assert page.evaluate("!e().speakerActor && e().pending.type==='talk'")
    assert page.locator("#panel").evaluate("p=>p.scrollWidth<=p.clientWidth+1")


def field(page, route, out):
    page.evaluate("r=>place(r,-1)", route)
    start_dialogue(page, route)
    page.wait_for_function("id=>diag(id).status==='ready'", arg=route['sheet'])
    page.wait_for_function("id=>diag(id).lastDraw?.usage.startsWith('dialog:')",
                           arg=route['costume']+'-gesture-left')
    page.evaluate("r=>watch(r)", route)
    page.locator('[data-act="dialogChoice"][data-choice="0"]').click()
    page.wait_for_function("poses.length>=3")
    photo = route["costume"]+"-walk.png"
    page.screenshot(path=out/photo)
    page.wait_for_function("e().speakerActor && !e().speakerActor.moving")
    turn = page.evaluate("e().speakerActor")
    assert turn["x"] == route["x"]+route["right"]
    page.wait_for_function("e().speakerActor===null")
    assert page.evaluate("r=>e().state.completed.includes(r.task)&&e().state.choices[r.task]===0", route)
    frames = page.evaluate("poses")
    assert [p["frame"] for p in frames] == [4, 5, 6, 7, 0, 1, 2, 3], frames
    assert len({tuple(p["source"]) for p in frames}) == 8
    assert page.evaluate("id=>diag(id).draws>0", route["costume"]+'-idle')
    print(route["room"], route["costume"], len(frames), "poses", flush=True)
    return dict(room=route["room"], costume=route["costume"], task=route["task"], sheet=route["sheet"],
                turn=turn, frames=frames, capture=photo)


def touch_reload(page, route, out):
    page.evaluate("r=>place(r,1,true)", route)

    def resume():
        page.wait_for_load_state("networkidle")
        page.reload()
        page.evaluate(SETUP)
        page.locator('#panel [data-act="continue"]').tap()
        page.wait_for_function("document.querySelector('#shell').dataset.state==='playing'")

    resume()
    start_dialogue(page, route, touch=True)
    page.wait_for_function("id=>diag(id).status==='ready'", arg=route['sheet'])
    page.locator('[data-act="dialogChoice"][data-choice="1"]').tap()
    page.wait_for_function("e().speakerActor?.distance>=42")
    page.keyboard.press("Escape")
    page.locator('#shell[data-state=pause]').wait_for()
    step = page.evaluate("e().state.speakerWalkV22")
    assert step["facing"] == -1 and step["elapsed"] > 0
    page.wait_for_timeout(250)
    assert page.evaluate("e().state.speakerWalkV22") == step
    resume()
    assert page.evaluate("stored().speakerWalkV22") == step
    assert page.evaluate("e().state.speakerWalkV22.elapsed") >= step["elapsed"]
    page.wait_for_function("e().speakerActor?.moving && e().speakerActor.facing===1")
    page.wait_for_function("id=>diag(id).lastDraw?.frame>=4", arg=route["sheet"])
    page.screenshot(path=out/"touch-en-reload.png")
    page.wait_for_function("!e().speakerActor && !stored().speakerWalkV22")
    assert page.evaluate("r=>stored().choices[r.task]===1&&stored().completed.includes(r.task)", route)
    return step


def fallback(page, route, missing):
    page.evaluate("r=>place(r,-1)", route)
    start_dialogue(page, route)
    if missing:
        page.wait_for_function("id=>diag(id).status==='error'", arg=route["sheet"])
    page.locator('[data-act="dialogChoice"][data-choice="0"]').click()
    page.wait_for_function("e().speakerActor?.distance>72")
    assert page.evaluate("id=>diag(id).status", route["sheet"]) == ("error" if missing else "not-requested")
    assert page.evaluate("id=>diag(id).draws", route["sheet"]) == 0
    idle = route["costume"]+'-idle'
    page.wait_for_function("id=>diag(id).draws>0", arg=idle)
    anchor = page.evaluate("id=>diag(id).lastDraw.x", idle)
    page.wait_for_function("e().speakerActor?.facing===-1 && e().speakerActor.moving")
    assert page.evaluate("id=>diag(id).lastDraw.x", idle) == anchor
    assert page.evaluate("r=>e().state.choices[r.task]===0", route)


def verify(url, out):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        result = dict(browser=browser.version, fixture="Room selection and initial player placement through QA")

        def start(touch=False, reduced=False, missing=False):
            p = browser.new_page(viewport={"width": 390 if touch else 1366, "height": 844 if touch else 768},
                                 has_touch=touch, reduced_motion="reduce" if reduced else "no-preference")
            p.set_default_timeout(45000)
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            p.on("requestfailed", lambda r: (blocked if missing and r.url.endswith("arthur-relay.png") else errors).append(r.url))
            if missing:
                p.route("**/arthur-relay.png", lambda route: route.abort())
            p.goto(url.rstrip("/") + "/?qa=1&lang=" + ("en" if touch else "fr"))
            routes = p.evaluate(SETUP)
            assert len(routes) == 4
            return p, routes

        p, routes = start()
        result["walks"] = [field(p, route, out) for route in routes]
        p.close()
        p, routes = start(touch=True)
        result["savedStep"] = touch_reload(p, next(r for r in routes if r["room"]=="R21"), out)
        p.close()
        for missing in (False, True):
            p, routes = start(reduced=not missing, missing=missing)
            fallback(p, next(r for r in routes if r["room"]=="R04"), missing)
            p.close()
        browser.close()
    assert not errors and len(blocked) == 1, (errors, blocked)
    result.update(touch=True, reduced=True, missingSheetFallback=True, deliberatelyBlocked=blocked, errors=errors)
    (out/"walks-all.json").write_text(json.dumps(result, indent=2, ensure_ascii=False)+"\n")


if __name__ == "__main__":
    verify(sys.argv[1], Path(sys.argv[2]))
