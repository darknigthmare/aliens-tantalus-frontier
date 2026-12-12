"""Chromium check for Alien Earth V12 room backdrops in a built static tree.

The production renderer runs normally. Opt-in QA helpers stage rooms, stop
simulation for camera captures and position the player at the actual portals.
For traversal tests only, the fixture supplies the goals required by the door.
These tests do not represent a complete playthrough or screen certification.
"""
import argparse
import base64
import hashlib
import http.server
import json
import os
import shutil
import threading
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


ROOMS = [f"R{i:02d}" for i in range(1, 9)]
PREFIX = "/dlc/alien-earth/v12/"
SAVE_KEY = "atf.dlc.alien-earth.s1.profile-1"


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def inspect_rooms(page, output, report, failed):
    page.wait_for_function("() => !!window.__EARTH_QA")
    page.evaluate("""async () => {
      const raster=await import('./src/alien-earth-raster-v12.js');
      window.qa=window.__EARTH_QA;
      window.diag=room=>raster.getEarthRasterDiagnosticsV12().assets
        .find(a=>a.id==='room-'+room.toLowerCase());
      window.stage=room=>{
        qa.loadRoom(room);
        qa.freeze();
        qa.place(120,125);
      };
    }""")
    for room in ROOMS:
        width = page.evaluate("room=>{stage(room);return qa.engine().room.width}", room)
        if failed:
            page.wait_for_function("room=>diag(room).status==='error'", arg=room)
            poses = [("error", 120)]
        else:
            page.wait_for_function("room=>diag(room).draws>0", arg=room)
            poses = [("center", (width-1280)/2+490), ("left", 120), ("right", width-80)]
        for label, x in poses:
            before = page.evaluate("x=>{qa.place(x,125);return qa.state()}", x)
            if failed:
                page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
            else:
                page.wait_for_function("""([room,label])=>{
                  const pos=diag(room).lastDraw?.progress;
                  return label==='center'?Math.abs(pos-.5)<.004:pos===(label==='left'?0:1);
                }""", arg=[room, label])
            data = page.evaluate("""room=>({
              state:qa.state(), diag:diag(room),
              image:document.querySelector('#game').toDataURL('image/png')
            })""", room)
            assert before == data["state"], f"Simulation advanced during capture {room}"
            diag = data["diag"]
            if failed:
                assert diag["draws"] == 0 and diag["status"] == "error"
            else:
                assert diag["status"] == "ready" and diag["lastDraw"]["room"] == room
            png = base64.b64decode(data["image"].split(",", 1)[1])
            assert len(png)>30000 and png[16:24]==bytes.fromhex("00000500000002d0")
            name = f"{room}-{label}.png"
            (output/name).write_bytes(png)
            report["captures"][name] = {"sha256": sha256(png), "lastDraw": diag["lastDraw"]}
        print("PASS", room, "fallback" if failed else "center, left, right", flush=True)
    assert page.evaluate("(key)=>localStorage.getItem(key)", SAVE_KEY) is None


def inspect_doors(page, report):
    # Traverse all direct links inside each chapter, including the shortcuts.
    edges = page.evaluate("""rooms=>qa.data.rooms.filter(r=>rooms.includes(r.id))
      .flatMap(r=>r.portals.filter(p=>p.kind==='door'&&rooms.includes(p.to))
        .map(p=>({start:r.id,to:p.to,goals:p.requires||[],arrival:[p.arrivalX,p.arrivalZ]})))""", ROOMS)
    assert len(edges) == 16
    for edge in edges:
        for locked in ([True, False] if edge["goals"] else [False]):
            before = page.evaluate("""({edge,locked})=>{
              stage(edge.start);
              const e=qa.engine(),d=e.room.portals.find(p=>p.to===edge.to);
              if(!locked)e.state.completed=[...new Set([...e.state.completed,...edge.goals])];
              qa.place(d.x,d.z);
              if(e.nearestInteraction()?.id!==d.id)throw Error('Incorrect door fixture '+d.id);
              qa.resume();
              return qa.state().completed;
            }""", {"edge": edge, "locked": locked})
            previous = page.evaluate("room=>diag(room).draws", edge["to"])
            page.keyboard.press("e")
            after = page.evaluate("()=>{qa.freeze();return qa.state()}")
            target = edge["start"] if locked else edge["to"]
            assert after["room"] == target and after["completed"] == before, (edge, locked, after["room"])
            if not locked:
                assert [after["player"]["x"], after["player"]["z"]] == edge["arrival"]
                page.wait_for_function("([room,count])=>diag(room).draws>count", arg=[target, previous])
            report["doors"].append({**edge, "locked": locked, "result": target})
    assert page.evaluate("(key)=>localStorage.getItem(key)", SAVE_KEY) is None
    print("PASS", len(report["doors"]), "keyboard door probes", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True, help="Built static site root")
    parser.add_argument("--output", type=Path, required=True, help="External evidence directory")
    parser.add_argument("--source-root", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((args.source_root/"docs/development/alien-earth-v12/manifest.json").read_text())
    ids = {f"room-{room.lower()}" for room in ROOMS}
    expected = {a["id"]: a["sha256"] for a in manifest["assets"] if a["id"] in ids}
    assert expected.keys() == ids

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(args.root.resolve()), **kw)

        def log_message(self, *args):
            pass

    report = {"ok": False, "scope": __doc__, "captures": {}, "doors": [], "received": {},
              "injected503": [], "errors": []}
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=os.environ.get("ATF_CHROMIUM_EXECUTABLE") or shutil.which("chromium"),
                args=["--no-sandbox"], ignore_default_args=["--disable-dev-shm-usage"])
            report["browser"] = browser.version
            url = f"http://127.0.0.1:{server.server_port}{PREFIX}index.html?qa=1"
            for failed in (False, True):
                context = browser.new_context(viewport={"width": 1440, "height": 900})
                page = context.new_page()
                page.set_default_timeout(12000)
                page.on("pageerror", lambda e: report["errors"].append(str(e)))
                page.on("requestfailed", lambda req: report["errors"].append(str(req.failure)))
                responses = []

                def record(res):
                    path = urlparse(res.url).path
                    key = Path(path).stem
                    if failed and key in ids and res.status == 503:
                        report["injected503"].append(key)
                    elif res.status >= 400:
                        report["errors"].append([path, res.status])
                    elif key in ids and path == PREFIX+"assets/raster-v12/"+key+".png":
                        responses.append((key, res))

                page.on("response", record)
                if failed:
                    page.route("**/assets/raster-v12/room-r*.png", lambda route: route.fulfill(status=503, body="QA"))
                page.goto(url, wait_until="networkidle")
                inspect_rooms(page, args.output, report, failed)
                if not failed:
                    inspect_doors(page, report)
                    for key, res in responses:
                        report["received"][key] = sha256(res.body())
                    assert len(responses) == len(ids) and report["received"] == expected
                else:
                    assert sorted(report["injected503"]) == sorted(ids) and not responses
                context.close()
            browser.close()
        assert len({c["sha256"] for c in report["captures"].values()}) == 32
        assert not report["errors"], report["errors"]
        report["ok"] = True
    finally:
        server.shutdown()
        server.server_close()
        (args.output/"room-qa.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n")
    print("PASS room QA", flush=True)


if __name__ == "__main__":
    main()
