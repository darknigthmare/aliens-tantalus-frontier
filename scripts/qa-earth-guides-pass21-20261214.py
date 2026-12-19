"""Exercise the campaign (not relays) with keyboard and touch in Chromium.

A QA fixture starts each room at its own archive with the previous chapters
complete. Only R11 and R31 start from a seeded local save. All interactions,
movement and subsequent saves go through the campaign controls.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SETUP = """async()=>{
  const raster=await import('./src/alien-earth-raster-v12.js');
  const {blocked,SAVE_KEY}=await import('./src/alien-earth-core.js');
  const {EARTH_GUIDES_V21}=await import('./src/alien-earth-guides-pass21.js');
  window.diag=id=>raster.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
  window.q=window.__EARTH_QA;
  window.e=()=>q.engine();
  window.stored=()=>JSON.parse(localStorage.getItem(SAVE_KEY));
  window.placeArchive=(id,seed)=>{
    q.loadRoom(id);
    const a=e().room.archive;q.place(a.x,a.z);
    if(e().nearestInteraction()?.id!==a.id)throw Error('Wrong archive '+id);
    if(seed)localStorage.setItem(SAVE_KEY,JSON.stringify(q.state()));
  };
  window.watch=g=>{
    const engine=e(),player=g.mode==='player';
    window.poses=[];
    const start=diag(g.sheet).draws;
    function sample(){
      if(engine!==e())return;
      const item=diag(g.sheet),d=item.lastDraw;
      const a=player?engine.player:engine.guideActor;
      if(item.draws>start&&a&&(player?engine.moving:a.moving)&&
         d.usage===(g.mode==='transmission'?'transmission:':'campaign:')+g.role){
        if(blocked(engine.room,a.x,a.z)||d.y!==411+a.z*1.08||d.facing!==1||
           (d.frame>=4)!==(a.facing===1)||engine.relay)throw Error('Ground or profile '+g.role);
        if(!poses.some(p=>p.frame===d.frame)){
          poses.push({frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight],
                      x:a.x,z:a.z,floor:d.y,facing:a.facing,usage:d.usage});
        }
      }
      if(poses.length<8)requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  };
  return EARTH_GUIDES_V21;
}"""


def walk(page, key, condition, touch=False):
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


def reload_campaign(page):
    # A room change queues its panorama and portraits on the next frame.
    # Finish the actual transfers before tearing down this document.
    page.wait_for_function("diag('room-'+e().room.id.toLowerCase()).status==='ready'")
    page.wait_for_load_state("networkidle")
    page.reload()
    page.evaluate(SETUP)
    page.wait_for_load_state("networkidle")
    page.locator('#panel [data-act=continue]').click()
    page.wait_for_function("document.querySelector('#shell').dataset.state==='playing'")


def trigger(page, g, touch=False):
    if touch:
        page.locator("[data-hold=KeyE]").tap()
    else:
        page.keyboard.press("KeyE")
    page.locator('[data-state=archive] canvas[data-record="' + g['archive'] + '"]').wait_for()
    assert page.evaluate("e().state.archives.includes(e().room.archive.id)&&!e().guideStep&&!e().relay")
    button = page.locator('[data-act=campaignGuide]')
    if g['mode'] == 'player':
        assert not button.count()
        page.locator('#panel [data-act=close]').last.click()
        return
    assert button.get_attribute("data-archive") == g['archive']
    if touch:
        button.tap()
    else:
        button.click()


def field(page, g, out):
    room, mode = g["room"], g["mode"]
    real_save = room in ("R11", "R31")
    page.evaluate('([id,seed])=>placeArchive(id,seed)', [room, real_save])
    if real_save:
        reload_campaign(page)
    assert page.evaluate("!e().relay && !e().guideActor")
    page.evaluate("g=>watch(g)", g)
    trigger(page, g)
    photo = g["role"]+"-campaign.png"
    if mode == "player":
        assert page.evaluate("e().character.id==='morrow' && !e().guideActor")
        walk(page, "ArrowRight", "e().player.x>=856")
        page.keyboard.down("ArrowLeft")
        page.wait_for_function("poses.length>=6")
        page.screenshot(path=out/photo)
        page.wait_for_function("poses.length===8")
        page.keyboard.up("ArrowLeft")
        assert page.evaluate("!e().guideActor && !e().state.guidesV21")
    else:
        page.wait_for_function("poses.length>=2")
        page.screenshot(path=out/photo)
        if room == "R02":
            walk(page, "ArrowRight", "e().player.x>=551")
        walk(page, "ArrowDown", "e().player.z>=163")
        page.wait_for_function("e().guideAction==='meeting'")
        assert page.evaluate("poses.length") == 4, (room, page.evaluate("poses"))
        page.keyboard.press('KeyE')
        assert page.evaluate("e().guideStep.phase==='lead'")
        page.wait_for_function("poses.length===8")
        frames = page.evaluate("poses")
        if real_save:
            page.keyboard.press("Escape")
            page.locator('#shell[data-state=pause]').wait_for()
            page.locator('#panel [data-act=title]').click()
            save = page.evaluate("stored()")
            assert save['guidesV21'][room]['phase'] == 'lead'
            reload_campaign(page)
            assert page.evaluate("e().guideStep.x") >= save['guidesV21'][room]['x']
            assert page.evaluate("e().guideStep.x") <= save['guidesV21'][room]['x']+48
        walk(page, "ArrowRight", "e().player.x>=e().localGuide.end-60")
        page.wait_for_function("e().guideAction==='arrival'")
        page.keyboard.press("KeyE")
        assert page.evaluate("e().guideStep.phase==='charted'&&!e().guideActor&&e().state.journal.at(-1).type==='guide'")
        assert page.evaluate("!e().state.completed.includes(e().room.task.id)")
        if real_save:
            page.wait_for_function("stored().guidesV21[e().room.id].phase==='charted'")
            reload_campaign(page)
            assert page.evaluate("e().guideStep.phase==='charted'&&!e().guideActor")
    if mode == 'player':
        frames = page.evaluate("poses")
    assert sorted(p['frame'] for p in frames) == list(range(8))
    print(room, g["role"], mode, "saved" if real_save else "fixture", flush=True)
    return dict(room=room, role=g["role"], mode=mode, capture=photo, frames=frames,
                archive=g["archive"], task=g["task"], sheet=g["sheet"], saveReload=real_save)


def extra(page, guide, out, missing=False):
    page.evaluate("id=>placeArchive(id,false)",guide['room'])
    trigger(page, guide, not missing)
    page.wait_for_function("e().guideStep.phase==='meeting'")
    if not missing:
        page.screenshot(path=out/'touch-en.png')
    walk(page,'ArrowDown',"e().player.z>=163",not missing)
    assert page.evaluate("e().guideAction==='meeting'")
    if missing:
        page.keyboard.press('KeyE')
    else:
        page.locator("[data-hold=KeyE]").tap()
    page.wait_for_function("e().guideStep.phase==='lead'")
    assert page.evaluate("diag('smee-idle').lastDraw.usage==='campaign:smee:idle'")
    assert page.evaluate("diag('smee-relay').status") == ("error" if missing else "not-requested")


def verify(url, out, scenario):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked = [], []
    result = dict(scenario=scenario)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        result["browser"] = browser.version

        def start(touch=False, missing=False):
            p = browser.new_page(viewport={"width": 390 if touch else 1280, "height": 840},
                                 has_touch=touch, reduced_motion="reduce" if touch else "no-preference")
            p.set_default_timeout(20000)
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            p.on("requestfailed", lambda r: (blocked if missing and r.url.endswith("smee-relay.png") else errors).append(r.url))
            if missing:
                p.route("**/smee-relay.png", lambda route: route.abort())
            p.goto(url.rstrip("/") + "/?qa=1&lang=" + ("en" if touch else "fr"))
            guides = p.evaluate(SETUP)
            assert len(guides) == 20
            return p, guides

        if scenario in ("all", "field"):
            page, guides = start()
            rows = []
            for g in guides:
                rows.append(field(page, g, out))
                page.evaluate("()=>window.__EARTH_QA.freeze()")
            page.close()
            result["guides"] = rows
        if scenario in ("all", "other"):
            page, guides = start(touch=True)
            smee = next(g for g in guides if g["role"] == "smee")
            extra(page, smee, out)
            page.close()
            page, guides = start(missing=True)
            extra(page, smee, out, missing=True)
            assert len(blocked) == 1
            page.close()
            result.update(touch=True, reduced=True, missingSheetFallback=True)
        browser.close()
    assert not errors, errors
    result.update(errors=errors, deliberatelyBlocked=blocked)
    (out / ("guides-" + scenario + ".json")).write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    target = sys.argv[3] if len(sys.argv) > 3 else "all"
    assert target in ("all", "field", "other")
    verify(sys.argv[1], Path(sys.argv[2]), target)
