"""Chromium check for Alien Earth V12 room backdrops in a built static tree.

The production renderer runs normally. Opt-in QA helpers stage rooms, stop
simulation for camera captures and position the player at the actual portals.
For traversal tests only, the fixture stages local goals as missing or met.
Access hatches are already open when testing an allowed passage.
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


LOTS = {"pass10": range(1, 9), "pass11": range(9, 71), "all": range(1, 71)}
PREFIX = "/dlc/alien-earth/v12/"
SAVE_KEY = "atf.dlc.alien-earth.s1.profile-1"


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def inspect_rooms(page, output, report, rooms, failed, compact, responses):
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
    for room in rooms:
        width = page.evaluate("room=>{stage(room);return qa.engine().room.width}", room)
        if failed:
            page.wait_for_function("room=>diag(room).status==='error'", arg=room)
            poses = [("error", 120)]
        else:
            page.wait_for_function("room=>diag(room).draws>0", arg=room)
            poses = [("center", (width-1280)/2+490), ("left", 120), ("right", width-80)]
        for label, x in poses:
            before = page.evaluate("""([x,label])=>{
              // resetCamera uses x-400, the follow target uses x-490.
              // Prepare the same center for both, then let the live renderer draw.
              if(label==='center'){
                qa.place(x-90,125);
                qa.engine().player.x=x;
              }else qa.place(x,125);
              return qa.state();
            }""", [x, label])
            if failed:
                page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
            else:
                page.wait_for_function("""([room,label])=>{
                  const pos=diag(room).lastDraw?.progress;
                  return label==='center'?Math.abs(pos-.5)<.004:pos===(label==='left'?0:1);
                }""", arg=[room, label])
            retain = not compact or label == "center"
            data = page.evaluate("""async ([room,retain])=>{
              const canvas=document.querySelector('#game');
              const state=qa.state(), snapshot=diag(room);
              const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
              const raw=await png.arrayBuffer();
              const hash=await crypto.subtle.digest('SHA-256',raw);
              const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
              const image=retain?await new Promise(resolve=>{
                const reader=new FileReader();
                reader.onload=()=>resolve(reader.result);
                reader.readAsDataURL(png);
              }):null;
              return {state,diag:snapshot,bytes:raw.byteLength,dimensions:hex(raw.slice(16,24)),hash:hex(hash),image};
            }""", [room, retain])
            assert before == data["state"], f"Simulation advanced during capture {room}"
            diag = data["diag"]
            if failed:
                assert diag["draws"] == 0 and diag["status"] == "error"
            else:
                assert diag["status"] == "ready" and diag["lastDraw"]["room"] == room
            assert data["bytes"] > 30000 and data["dimensions"] == "00000500000002d0"
            name = f"{room}-{label}.png"
            if retain:
                png = base64.b64decode(data["image"].split(",", 1)[1])
                assert len(png) == data["bytes"] and sha256(png) == data["hash"]
                (output/name).write_bytes(png)
            report["captures"][name] = {"sha256": data["hash"], "saved": retain, "lastDraw": diag["lastDraw"]}
        # Collect this response while the browser still retains its body.
        while responses:
            key, res = responses.pop()
            assert key not in report["received"], key
            report["received"][key] = sha256(res.body())
        print("PASS", room, "fallback" if failed else "center, left, right", flush=True)
    assert page.evaluate("(key)=>localStorage.getItem(key)", SAVE_KEY) is None


def inspect_doors(page, report, rooms):
    # Traverse all direct links inside each chapter, including the shortcuts.
    edges = page.evaluate("""rooms=>qa.data.rooms.filter(r=>rooms.includes(r.id))
      .flatMap(r=>r.portals.filter(p=>p.kind==='door'&&rooms.includes(p.to))
        .map(p=>({start:r.id,to:p.to,goals:p.requires||[],hatch:p.hatchKey||null,portal:[p.arrivalX,p.arrivalZ],
          arrival:[p.arrivalX,qa.data.rooms.find(t=>t.id===p.to).mode==='SIDE'?125:p.arrivalZ]})))""", rooms)
    # Expected directed links, locked links and one-way hatch traversals.
    links, locks, hatches = {8: (16, 8, 0), 62: (160, 116, 28), 70: (204, 144, 32)}[len(rooms)]
    assert len(edges) == links
    assert len({(e["start"], e["to"]) for e in edges}) == len(edges)
    assert all(any(e["to"] == rev["start"] and e["start"] == rev["to"] for rev in edges) for e in edges)
    assert sum(bool(e["goals"]) for e in edges) == locks
    assert sum(bool(e["hatch"]) for e in edges) == hatches
    # In SIDE rooms EarthEngine.enter fixes depth to the single playable lane.
    normalized = {(e["start"], e["to"]) for e in edges if e["portal"] != e["arrival"]}
    assert normalized == ({("R52","R40"), ("R53","R42")} if hatches else set())
    for n, edge in enumerate(edges):
        if n % 20 == 0:
            print("Door", n + 1, "of", len(edges), edge["start"], flush=True)
        for locked in ([True, False] if edge["goals"] else [False]):
            before = page.evaluate("""({edge,locked})=>{
              stage(edge.start);
              const e=qa.engine(),d=e.room.portals.find(p=>p.to===edge.to);
              e.state.completed=locked?e.state.completed.filter(g=>!edge.goals.includes(g)):
                [...new Set([...e.state.completed,...edge.goals])];
              if(edge.hatch){
                const ducts=e.state.ducts;
                ducts.opened=ducts.opened.filter(k=>k!==edge.hatch);
                if(!locked)ducts.opened.push(edge.hatch);
                ducts.stats.opened=ducts.opened.length;
              }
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
                assert [after["player"]["x"], after["player"]["z"]] == edge["arrival"], (edge, after["player"])
                page.wait_for_function("([room,count])=>diag(room).draws>count", arg=[target, previous])
            report["doors"].append({**edge, "locked": locked, "result": target})
    assert page.evaluate("(key)=>localStorage.getItem(key)", SAVE_KEY) is None
    print("PASS", len(report["doors"]), "keyboard door probes", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True, help="Built static site root")
    parser.add_argument("--output", type=Path, required=True, help="External evidence directory")
    parser.add_argument("--source-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--lot", choices=LOTS, default="pass10", help="Panoramas of R01–08, R09–70 or all rooms")
    parser.add_argument("--compact", action="store_true", help="Save centered PNGs only, hash every view")
    args = parser.parse_args()
    rooms = [f"R{i:02d}" for i in LOTS[args.lot]]
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((args.source_root/"docs/development/alien-earth-v12/manifest.json").read_text())
    ids = {f"room-{room.lower()}" for room in rooms}
    expected = {a["id"]: a["sha256"] for a in manifest["assets"] if a["id"] in ids}
    assert expected.keys() == ids

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(args.root.resolve()), **kw)

        def log_message(self, *args):
            pass

    report = {"ok": False, "lot": args.lot, "scope": __doc__, "captures": {}, "doors": [], "received": {},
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
                page.set_default_timeout(30000)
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
                    page.route("**/assets/raster-v12/room-r*.png", lambda route: (
                        route.fulfill(status=503, body="QA") if Path(urlparse(route.request.url).path).stem in ids
                        else route.continue_()))
                page.goto(url, wait_until="networkidle")
                inspect_rooms(page, args.output, report, rooms, failed, args.compact, responses)
                if not failed:
                    inspect_doors(page, report, rooms)
                    assert not responses and report["received"] == expected
                else:
                    assert sorted(report["injected503"]) == sorted(ids) and not responses
                context.close()
            browser.close()
        assert len({c["sha256"] for c in report["captures"].values()}) == 4 * len(rooms)
        assert not report["errors"], report["errors"]
        report["ok"] = True
    finally:
        server.shutdown()
        server.server_close()
        (args.output/"room-qa.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n")
    print("PASS room QA", flush=True)


if __name__ == "__main__":
    main()
