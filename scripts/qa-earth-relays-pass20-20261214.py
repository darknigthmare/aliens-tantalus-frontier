"""Exercise every relay via the real in-game controls and observe native PNG draws.

Usage: python scripts/qa-earth-relays-pass20-20261214.py URL OUTPUT [all|field|other]
The only room placement is for the existing Joe rescue in the campaign.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SETUP = """async()=>{
  const raster=await import('./src/alien-earth-raster-v12.js');
  const {blocked,clamp}=await import('./src/alien-earth-core.js');
  const {EARTH_RELAYS_V20,EARTH_RELAY_KEY_V20}=await import('./src/alien-earth-relays-pass20.js');
  window.diag=id=>raster.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
  window.e=()=>window.__EARTH_QA.engine();
  window.progress=()=>JSON.parse(sessionStorage.getItem(EARTH_RELAY_KEY_V20));
  window.follow=()=>{
    const engine=e(),r=engine.relay,p=engine.player;
    const cam=clamp((r.marks[0].x+r.marks[2].x)/2-640,0,engine.room.width-1280);
    window.poses=[];
    function sample(){
      if(engine!==e()||engine.arrived)return;
      const id=r.sheets[r.sheets.length===2&&p.facing===1?1:0],d=diag(id).lastDraw;
      if(engine.moving&&d?.usage==='relay:'+r.costume){
        if(blocked(engine.room,p.x,p.z)||p.z!==r.z||d.x!==p.x-cam||d.y!==411+p.z*1.08||
          d.facing!==1||d.x<70||d.x>1210||d.y<420||d.y>680||
          (r.sheets.length===1&&(d.frame>=4)!==(p.facing===1)))throw Error('Invalid placement '+id);
        if(!poses.some(row=>row.id===id&&row.frame===d.frame)){
          poses.push({id,frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight],
                      x:p.x,z:p.z,floor:d.y,facing:p.facing});
        }
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  };
  return EARTH_RELAYS_V20;
}"""


def move(page, key, condition, touch=False):
    if touch:
        box = page.locator(f'[data-hold="{key}"]').bounding_box()
        finger = {"x": box["x"] + box["width"]/2, "y": box["y"] + box["height"]/2}
        session = page.context.new_cdp_session(page)
        session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [finger]})
    else:
        page.keyboard.down(key)
    page.wait_for_function(condition)
    if touch:
        session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        session.detach()
    else:
        page.keyboard.up(key)


def play(page, routes, out):
    page.locator('#panel [data-act="relays"]').click()
    assert page.locator('[data-act="relayStart"]').count() == 26
    seen = []
    for i, r in enumerate(routes):
        costume = r["costume"]
        page.locator(f'[data-act=relayStart][data-costume="{costume}"]').click()
        page.wait_for_function("()=>e().relay.sheets.every(id=>diag(id).draws>0||diag(id).status==='not-requested')"
                               "&&e().relay.sheets.some(id=>diag(id).draws>0)&&diag('room-'+e().room.id.toLowerCase()).draws>0")
        assert page.evaluate("e().room.id") == r["room"]
        assert page.evaluate("e().room.archive.id") == r["archive"]
        page.keyboard.press("KeyE")
        assert page.evaluate("!e().loaded && !e().arrived")
        page.evaluate("follow()")
        left, right = ("ArrowLeft", "ArrowRight") if r["sign"] > 0 else ("ArrowRight", "ArrowLeft")
        move(page, left, "e().inReach")
        page.keyboard.press("KeyE")
        assert page.evaluate("e().loaded && !e().arrived && progress().current.loaded")
        if not i:
            move(page, right, "Math.abs(e().player.x-e().relay.marks[1].x)<30")
            page.keyboard.press("KeyE")
            assert page.evaluate("e().loaded && !e().arrived && progress().done.length===0")
        capture = costume + "-relay.png"
        page.keyboard.down(right)
        page.wait_for_function("poses.length===8")
        # A slow PNG capture used to carry the player past a middle receiver.
        page.keyboard.up(right)
        page.screenshot(path=out / capture)
        if not page.evaluate("e().inReach"):
            move(page, right, "e().inReach")
        assert page.evaluate("e().inReach")
        frames = page.evaluate("poses")
        assert sorted(a["frame"] for a in frames) == (list(range(8)) if len(r["sheets"]) == 1 else sorted(list(range(4))*2))
        assert all(len([a for a in frames if a["facing"] == side]) == 4 for side in (-1, 1))
        page.keyboard.press("KeyE")
        page.locator('#shell[data-state=relayReport]').wait_for()
        assert page.evaluate("e().arrived && !progress().current && e().room.archive.text===document.querySelector('#panel p:last-of-type').textContent")
        assert page.evaluate("progress().done.length") == i + 1
        seen.append(dict(**r, capture=capture, observed=frames))
        print(i + 1, costume, r["room"], flush=True)
    page.locator("#panel [data-act=relayTitle]").click()
    page.locator('#shell[data-state=title]').wait_for()
    assert page.evaluate("!e().relay && e().room.id==='R01' && !localStorage.length && sessionStorage.length===1")
    page.reload()
    page.evaluate(SETUP)
    assert page.evaluate("progress().done.length===26")
    return seen


def mobile(page, out):
    page.locator("#panel [data-act=relays]").tap()
    page.locator("[data-costume=joe]").tap()
    page.wait_for_function("diag('joe-relay').draws>0")
    move(page, "ArrowLeft", "e().inReach", True)
    assert page.evaluate("diag('joe-relay').lastDraw.frame===3")
    page.locator("[data-hold=KeyE]").tap()
    assert page.evaluate("progress().current.loaded")
    page.locator(".wordmark").tap()
    page.locator('#shell[data-state=relayPause]').wait_for()
    pending = page.evaluate("progress()")
    page.reload()
    page.evaluate(SETUP)
    page.locator("#panel [data-act=relays]").tap()
    page.locator("[data-costume=joe]").tap()
    assert page.evaluate("e().relayProgress()") == pending
    move(page, "ArrowRight", "e().inReach", True)
    assert page.evaluate("diag('joe-relay').lastDraw.frame===7")
    page.screenshot(path=out/"touch-en.png")
    page.locator("[data-hold=KeyE]").tap()
    page.locator('#shell[data-state=relayReport]').wait_for()
    assert page.locator("#modalHeading").inner_text() == "Report delivered"
    page.locator("#panel [data-act=relayTitle]").tap()
    assert page.evaluate("!localStorage.length && sessionStorage.length===1 && progress().done[0]==='joe'")


def escort(page, out):
    page.evaluate("""()=>{
      const q=window.__EARTH_QA;
      q.loadRoom('R11');q.place(e().room.task.x,e().room.task.z);
      if(e().nearestInteraction()?.id!=='AE-11')throw Error('Not at rescue');
    }""")
    move(page, "KeyE", "e().state.escort")
    page.wait_for_function("diag('joe-relay').lastDraw?.usage==='escort:joe'")
    page.keyboard.down("ArrowRight")
    page.wait_for_function("e().escortActor.x>1450 && [4,6].includes(diag('joe-relay').lastDraw.frame)")
    page.screenshot(path=out/"joe-escort.png")
    page.keyboard.up("ArrowRight")
    move(page, "ArrowLeft", "e().escortActor.x<1390 && [0,2].includes(diag('joe-relay').lastDraw.frame)")
    assert page.evaluate("e().state.completed.includes('AE-11') && diag('joe-relay').lastDraw.usage==='escort:joe'")


def verify(url, out, scenario):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked = [], []
    result = dict(scenario=scenario)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        result["browser"] = browser.version

        def start(touch=False, missing=False):
            page = browser.new_page(viewport={"width": 390 if touch else 1280, "height": 840},
                                    has_touch=touch, reduced_motion="reduce" if touch else "no-preference")
            page.set_default_timeout(20000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda r: (blocked if missing and r.url.endswith("joe-relay.png") else errors).append(r.url))
            if missing:
                page.route("**/joe-relay.png", lambda route: route.abort())
            page.goto(url.rstrip("/") + "/?qa=1&lang=" + ("en" if touch else "fr"))
            routes = page.evaluate(SETUP)
            assert len(routes) == 26
            return page, routes

        if scenario in ("all", "field"):
            page, routes = start()
            result["relays"] = play(page, routes, out)
            page.close()
        if scenario in ("all", "other"):
            page, _ = start(touch=True)
            mobile(page, out)
            page.close()
            result.update(touch=True, reduced=True, reloadedAfterCollection=True)
            page, _ = start(missing=True)
            page.locator("#panel [data-act=relays]").click()
            page.locator("[data-costume=joe]").click()
            page.wait_for_function("diag('joe-relay').status==='error'")
            move(page, "ArrowLeft", "e().inReach")
            page.keyboard.press("KeyE")
            assert page.evaluate("e().loaded && !diag('joe-relay').draws")
            assert len(blocked) == 1
            page.close()
            result["missingSheetFallback"] = True
            page, _ = start()
            escort(page, out)
            page.close()
            result["escortBothWays"] = True
        browser.close()
    assert not errors, errors
    result["errors"] = errors
    result["deliberatelyBlocked"] = blocked
    (out / ("relays-" + scenario + ".json")).write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    target = sys.argv[3] if len(sys.argv) > 3 else "all"
    assert target in ("all", "field", "other")
    verify(sys.argv[1], Path(sys.argv[2]), target)
