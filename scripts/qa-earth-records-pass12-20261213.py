"""Check archive terminals, field guide and conditional poses using real Chromium.

python scripts/qa-earth-records-pass12-20261213.py URL OUTPUT_DIRECTORY
URL points to the module directory on localhost. Campaign state is isolated
in an ephemeral browser. The in-game QA fixture positions the observer.
"""
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def run(url, out):
    out.mkdir(parents=True, exist_ok=True)
    errors, reports = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.set_default_timeout(12000)

        def start(language):
            page.goto(url.rstrip("/") + "/?qa=1&lang=" + language)
            return page.evaluate("""async()=>{
              window.q=window.__EARTH_QA;
              const r=await import('./src/alien-earth-records-pass12.js');
              const api=await import('./src/alien-earth-raster-v12.js');
              window.info=id=>api.getEarthRasterDiagnosticsV12().assets.find(row=>row.id===id);
              window.drawn=(id,where)=>info(id).lastDraw?.usage===where+':'+id;
              return {links:r.EARTH_FIELD_RECORDS_V12,plates:r.EARTH_ORGANISM_PLATES_V12};
            }""")

        def approach(row):
            actual = page.evaluate("""room=>{
              q.loadRoom(room);q.freeze();const a=q.engine().room.archive;
              q.place(a.x,a.z);return q.engine().nearestInteraction()?.id;
            }""", row["room"])
            assert actual == row["archive"], (row, actual)

        def photo(name):
            page.screenshot(path=out / (name + ".png"))

        for lang in ["fr", "en"]:
            data = start(lang)
            assert len(data["links"]) == 20 and len(data["plates"]) == 8
            report = {"language": lang, "archives": [], "guide": []}
            for row in data["links"]:
                approach(row)
                page.wait_for_function("id=>drawn(id,'terminal')", arg=row["asset"])
                if row["role"] == "sullivan":
                    photo("terminal-" + lang)
                assert page.evaluate("q.interact().id") == row["archive"]
                page.wait_for_function("id=>drawn(id,'archive')", arg=row["asset"])
                assert page.locator("canvas[data-record]").get_attribute("data-record") == row["archive"]
                line = "Portrait associé" if lang == "fr" else "Related portrait"
                page.wait_for_function("line=>document.querySelector('#panel').innerText.includes(line)", arg=line)
                assert row["name"] in page.locator("#panel").inner_text()
                assert page.evaluate("q.state().archives") == [row["archive"]]
                if row["role"] == "sullivan":
                    photo("archive-" + lang)
                    page.keyboard.press("Escape")
                    page.keyboard.press("o")
                    page.locator('#panel [data-act="archiveIndex"]').click()
                    page.locator('#panel [data-act="reviewArchive"]').click()
                    assert row["name"] in page.locator("#panel").inner_text()
                    assert page.evaluate("q.state().archives") == [row["archive"]]
                    assert page.locator("canvas[data-record]").count() == 1
                    report["reread"] = row["archive"]
                report["archives"].append(row["archive"])
            page.evaluate("q.codex()")
            for index, kind in enumerate(page.evaluate("q.data.creatures.map(c=>c.id)")):
                page.locator(f'#panel [data-act="codexItem"][data-index="{index}"]').click()
                page.wait_for_function("id=>drawn(id,'codex')", arg=data["plates"][kind])
                assert page.locator("canvas[data-organism]").get_attribute("data-organism") == kind
                if kind == "eye_caged":
                    photo("guide-" + lang)
                report["guide"].append(kind)
            assert page.evaluate("q.state().research") == []
            assert page.evaluate("localStorage.getItem('atf.dlc.alien-earth.s1.profile-1')") is None
            reports.append(report)
        # Live renderer with native enemy IDs. Freeze the timer for the PNG load.
        poses = [
            ("R07", "cooldown", 1, "field-xeno-maginot"),
            ("R30", "cooldown", 1, "field-xeno-neverland"),
            ("R16", "observing", 1, "field-eye-caged"),
            ("R27", "cooldown", -1, "field-eye-host"),
            ("R24", "cooldown", -1, "facehugger-left"),
            ("R12", "patrol", -1, "fly-left"),
            ("R26", "windup", 1, "orchid-opening"),
        ]
        for room, mode, facing, asset in poses:
            page.evaluate("""([room,mode,side])=>{
              q.loadRoom(room);q.freeze();const e=q.engine().enemies[0];
              q.place(e.x-160,e.z);Object.assign(e,{mode,facing:side,timer:0.95,stun:0});
              if(mode==='windup')e.target={x:e.x-20,z:e.z};
            }""", [room, mode, facing])
            page.wait_for_function("id=>info(id)?.lastDraw?.usage.startsWith('creature:')", arg=asset)
            photo("pose-" + room)
        # Missing PNGs must preserve the rendered fallback and collection.
        page.route("**/sullivan-idle.png", lambda route: route.abort())
        page.route("**/field-xeno-maginot.png", lambda route: route.abort())
        data = start("en")
        row = next(r for r in data["links"] if r["role"] == "sullivan")
        approach(row)
        page.wait_for_function("info('sullivan-idle').status==='error'")
        assert page.evaluate("q.interact().id") == row["archive"]
        assert page.evaluate("""()=>{
          const c=document.querySelector('canvas[data-record]').getContext('2d');
          return c.getImageData(0,0,224,300).data.some(x=>x>0);
        }""")
        page.evaluate("q.codex()")
        page.wait_for_function("info('field-xeno-maginot').status==='error'")
        assert page.evaluate("""()=>{
          const c=document.querySelector('canvas[data-organism]').getContext('2d');
          return new Set(c.getImageData(0,0,640,360).data).size>40;
        }""")
        browser.close()
    assert not errors, errors
    result = {"languages": reports, "poses": poses, "fallbacks": ["sullivan-idle", "field-xeno-maginot"],
              "pageErrors": errors}
    (out / "earth-browser.json").write_text(json.dumps(result, indent=2) + "\n")
    print("20 archive terminals and pickups in FR and EN, reread, 8 guide plates, 7 poses, 2 fallbacks")


if __name__ == "__main__":
    run(sys.argv[1], Path(sys.argv[2]))
