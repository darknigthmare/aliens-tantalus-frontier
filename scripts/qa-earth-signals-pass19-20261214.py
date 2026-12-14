"""Check directional archive displays and the independent silent signal drill.

Supply the Earth module URL and a fresh output folder. The in-room observer
only loads rooms and places the player. The English drill has no QA hook.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SETUP = """async()=>{
  const r=await import('./src/alien-earth-raster-v12.js');
  const a=await import('./src/alien-earth-records-pass12.js');
  window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(row=>row.id===id);
  window.q=window.__EARTH_QA;
  window.place=(row,side)=>{
    const ar=q.engine().room.archive;
    q.place(ar.x+side*32,ar.z);
    if(q.engine().nearestInteraction()?.id!==row.archive)throw Error('Wrong terminal '+row.room);
  };
  return a.EARTH_FIELD_RECORDS_V12;
}"""
WATCH = """([row,side])=>{
  place(row,side);
  const id=row.role+'-signal',start=diag(id).draws;
  window.seen=[];
  function watch(){
    const item=diag(id),d=item.lastDraw;
    if(item.draws>start&&d.usage==='terminal-signal:'+row.role){
      if((d.frame>=2)!==(side>0)||d.facing!==1)throw Error('Wrong profile '+id);
      if(!seen.some(p=>p.frame===d.frame)){
        seen.push({frame:d.frame,source:[d.sourceX,d.sourceY,d.sourceWidth,d.sourceHeight]});
      }
    }
    if(seen.length<2||d.frame%2!==1)requestAnimationFrame(watch);
    else {q.freeze();window.locked=true;}
  }
  window.locked=false;q.resume();requestAnimationFrame(watch);
}"""


def terminals(page, records, out):
    rows = []
    for row in records:
        name = row["role"] + "-signal"
        page.evaluate("room=>q.loadRoom(room)", row["room"])
        frames = []
        for side in (-1, 1):
            page.evaluate(WATCH, [row, side])
            page.wait_for_function("window.locked")
            frames += page.evaluate("window.seen")
            if side == 1:
                page.screenshot(path=out / (name + ".png"))
        assert sorted(f["frame"] for f in frames) == [0, 1, 2, 3]
        assert len({tuple(f["source"]) for f in frames}) == 4
        page.evaluate("q.resume()")
        page.keyboard.press("KeyE")
        page.locator('canvas[data-record="' + row["archive"] + '"]').wait_for()
        assert page.evaluate("q.state().archives") == [row["archive"]]
        page.wait_for_function("id=>diag(id).lastDraw?.usage==='archive:'+id", arg=row["asset"])
        rows.append(dict(room=row["room"], archive=row["archive"], sheet=name, frames=frames))
        print("FIELD", row["room"], name, flush=True)
    assert page.evaluate("localStorage.length===0 && sessionStorage.length===0")
    return rows


def exercise(page, out):
    def start():
        page.locator('#panel [data-act="fidelity"]').first.tap()
        page.locator('[data-tab="cast"]').tap()
        page.locator('[data-act="signals"]').tap()

    def ready():
        page.locator('[data-act="signalAnswer"]:enabled').first.wait_for()
        return page.evaluate("""()=>{
          const canvas=document.querySelector('#signalView');
          const frame=Number(canvas.dataset.frame);
          const box=canvas.getBoundingClientRect();
          if(box.x<0||box.right>390||canvas.dataset.source!=='sheet')throw Error('Bad plate');
          return {frame,name:document.querySelector('#signalCaption').textContent};
        }""")

    assert page.evaluate("typeof __EARTH_QA==='undefined'")
    start()
    cards = []
    for i in range(40):
        item = ready()
        if i == 2:
            page.reload()
            start()
            assert ready() == item
            assert page.locator("progress").get_attribute("value") == "2"
            page.screenshot(path=out / "touch-en.png")
        assert item["frame"] in [1, 3]
        side = 1 if item["frame"] == 3 else -1
        answer = -side if i == 1 else side
        cards.append(dict(**item, answer=answer))
        if i % 2:
            page.keyboard.press("ArrowLeft" if answer == -1 else "ArrowRight")
        else:
            page.locator(f'[data-act="signalAnswer"][data-side="{answer}"]').tap()
    assert len({(item["name"], item["frame"]) for item in cards}) == 40
    assert "39 / 40" in page.locator("#signalResult").inner_text()
    page.locator('[data-act="signalRestart"]').tap()
    ready()
    assert page.locator("progress").get_attribute("value") == "0"
    assert page.evaluate("localStorage.length===0 && sessionStorage.length===1")
    return cards


def verify(url, out, scenario):
    out.mkdir(parents=True, exist_ok=True)
    errors, blocked = [], []
    result = dict(scenario=scenario)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        result["browser"] = browser.version

        def start(touch=False, reduced=False, missing=False):
            page = browser.new_page(viewport={"width": 390 if touch else 1280, "height": 800},
                                    has_touch=touch, reduced_motion="reduce" if reduced else "no-preference")
            page.set_default_timeout(25000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda r: (blocked if missing and r.url.endswith("-signal.png") else errors).append(r.url))
            if missing:
                page.route("**/*-signal.png", lambda route: route.abort())
            page.goto(url.rstrip("/") + ("/?lang=en" if touch else "/?lang=fr&qa=1"))
            records = page.evaluate(SETUP)
            assert len(records) == 20
            return page, records

        if scenario in ("all", "field"):
            page, links = start()
            result["terminals"] = terminals(page, links, out)
            page.close()
        if scenario in ("all", "drill"):
            page, links = start(touch=True, reduced=True)
            result["exercise"] = exercise(page, out)
            result["reloadedAfter"] = 2
            page.close()
            page, links = start(reduced=True)
            page.evaluate("r=>{q.loadRoom(r.room);place(r,-1)}", links[0])
            page.wait_for_function("diag('kirsh-idle').lastDraw?.usage==='terminal:kirsh-idle'")
            assert page.evaluate("diag('kirsh-signal').status==='not-requested'")
            page.close()
            result["reduced"] = True
            page, links = start(missing=True)
            page.evaluate("r=>{q.loadRoom(r.room);place(r,-1)}", links[0])
            page.wait_for_function("diag('kirsh-idle').draws>0 && diag('kirsh-signal').status==='error'")
            page.keyboard.press("KeyE")
            page.locator("canvas[data-record]").wait_for()
            assert page.evaluate("q.state().archives") == [links[0]["archive"]]
            assert len(blocked) == 1
            page.close()
            page, _ = start(touch=True, missing=True)
            page.locator('#panel [data-act="fidelity"]').first.tap()
            page.locator('[data-tab="cast"]').tap()
            page.locator('[data-act="signals"]').tap()
            page.locator('#signalView[data-source="arrow"]').wait_for()
            assert len(blocked) == 2
            page.locator('[data-act="signalAnswer"]').first.tap()
            assert page.locator("progress").get_attribute("value") == "1"
            result["missingSheetFallback"] = True
            page.close()
        browser.close()
    assert not errors, errors
    result["errors"] = errors
    result["deliberatelyBlocked"] = blocked
    (out / ("signals-" + scenario + ".json")).write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    target = sys.argv[3] if len(sys.argv) > 3 else "all"
    assert target in ("all", "field", "drill")
    verify(sys.argv[1], Path(sys.argv[2]), target)
