"""Exercise the eight narrative exits with declared saves, on the normal Earth route.

Run from the project root, passing an evidence directory. No QA hook, route
interception, or storage write occurs after the initial neutral document.
"""
import argparse
import http.server
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "modules/alien-earth/v12"
SPEC = importlib.util.spec_from_file_location("earth_qa", ROOT / "scripts/qa-alien-earth-integration-v12.py")
QA = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(QA)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(GAME), **kwargs)

    def do_GET(self):
        if self.path == QA.STORAGE_PATH:
            return QA.serve_storage_document(self)
        super().do_GET()

    def log_message(self, *_):
        pass


def checkpoints():
    """Create two valid, independently loaded fixtures per exit. Only the last goal differs."""
    source = """
    import {EARTH_DATA as data} from './src/alien-earth-data.js';
    import {EarthEngine, newState, sanitizeSave} from './src/alien-earth-core.js';
    const cases = data.chapters.map((chapter, index) => {
      const rooms = data.rooms.filter(r => r.chapter === chapter.id);
      const exit = rooms.find(r => r.portals.some(p => p.kind === 'chapter'));
      const door = exit.portals.find(p => p.kind === 'chapter');
      const current = newState();
      current.chapter=index; current.room=exit.id; current.playSeconds=35.5;
      current.player.x=door.x; current.player.z=door.z;
      current.completed=data.chapters.slice(0, index+1).flatMap(c=>c.goals);
      current.visited=data.rooms.filter(r=>current.completed.includes(r.task.id)).map(r=>r.id);
      const optional=rooms.filter(r=>r.optional);
      current.visited.push(optional[0].id);
      current.completed.unshift(optional[0].task.id);
      current.archives=[optional[0].archive.id];
      const ready=JSON.stringify(sanitizeSave(current));
      const missing=current.completed.pop();
      const locked=JSON.stringify(sanitizeSave(current));
      for (const save of [ready,locked]) {
        if (new EarthEngine(JSON.parse(save)).nearestInteraction()?.id !== door.id) throw Error(door.id);
      }
      return {id:chapter.id, index, from:exit.id, door:door.id, missing, rooms:rooms.length,
        optional:optional.length, next:data.chapters[index+1]?.rooms[0] ?? null, ready, locked};
    });
    process.stdout.write(JSON.stringify(cases));
    """
    cases = json.loads(subprocess.check_output(["node", "--input-type=module", "-"], cwd=GAME, input=source, text=True))
    assert len(cases) == 8 and sum(c["rooms"] for c in cases) == 70
    assert sum(c["optional"] for c in cases) == 38
    return cases


def run_case(browser, origin, case, mode, language, native, report, output):
    cid, width = case["id"], 1280 if language == "fr" else 390
    label = f"{cid}-{mode}-{language}"
    context = browser.new_context(viewport={"width": width, "height": 800})
    page = context.new_page()
    page.set_default_timeout(12000)
    page.on("pageerror", lambda exc: report["errors"].append([label, str(exc)]))
    page.on("requestfailed", lambda req: report["errors"].append([label, req.url, req.failure]))
    page.on("response", lambda res: report["errors"].append([label, res.url, res.status]) if res.status >= 400 else None)
    raw = case[mode]
    before = json.loads(raw)
    result = {"chapter": cid, "from": case["from"], "mode": mode, "language": language, "width": width}
    button = lambda action: page.locator(f'#panel [data-act="{action}"]').first
    panel = lambda state: page.locator(f'#shell[data-state="{state}"]').wait_for()
    read = lambda: QA.read_storage(page, [QA.EARTH_KEY])[QA.EARTH_KEY]
    try:
        QA.prepare_storage(page, origin, {**native, QA.EARTH_KEY: raw}, report, label)
        page.goto(f"{origin}/?lang={language}")
        assert page.evaluate("()=>typeof window.__EARTH_QA") == "undefined"
        panel("title")
        button("chapters").click()
        panel("chapters")
        cards = page.locator("[data-sector-status]")
        assert cards.count() == 8
        assert cards.nth(case["index"]).get_attribute("data-sector-status") == "active"
        meter = page.locator(f'[data-sector-progress="{cid}"]')
        values = ["4/4" if mode == "ready" else "3/4", f'1/{case["optional"]}', f'1/{case["rooms"]}']
        assert all(value in meter.inner_text() for value in values), meter.inner_text()
        assert page.evaluate("()=>document.documentElement.scrollWidth<=innerWidth")
        if cid == "C08" and mode == "ready":
            cards.last.scroll_into_view_if_needed()
            page.screenshot(path=str(output / f"chapters-{language}.png"))
        page.keyboard.press("Escape")
        button("continue").click()
        panel("playing")
        page.keyboard.press("e")
        if mode == "locked":
            page.locator("#toast.show").wait_for()
            panel("playing")
            assert not button("nextChapter").is_visible()
            assert read() == raw
            result.update(missing=case["missing"], refused=True, toast=page.locator("#toast").inner_text())
        else:
            panel("chapterEnd")
            assert all(value in meter.inner_text() for value in values)
            button("fieldReport").click()
            panel("fieldReport")
            if case["index"]:
                page.locator('[data-act="fieldReport"][data-chapter="C01"]').click()
            if language == "fr":
                page.keyboard.press("Escape")
            else:
                page.locator('#panel [data-act="close"]').last.click()
            panel("chapterEnd")
            assert read() == raw
            button("staySector").click()
            panel("playing")
            assert read() == raw
            page.keyboard.press("e")
            panel("chapterEnd")
            if cid in ("C04", "C08"):
                page.screenshot(path=str(output / f"departure-{cid}-{language}.png"))
            button("nextChapter").click()
            panel("briefing" if case["next"] else "finished")
            saved = read()
            state = json.loads(saved)
            assert state["room"] == (case["next"] or case["from"])
            assert state["chapter"] == min(7, case["index"] + 1)
            assert state["finished"] == (case["next"] is None)
            assert state["completed"] == before["completed"] and state["archives"] == before["archives"]
            departure = state["investigations"]["departures"][cid]
            assert departure["provenance"] == "recorded" and departure["time"] >= before["playSeconds"]
            page.reload()
            panel("title")
            assert read() == saved
            button("chapters").click()
            assert cards.nth(case["index"]).get_attribute("data-sector-status") == "closed"
            page.keyboard.press("Escape")
            button("continue").click()
            panel("playing" if case["next"] else "finished")
            if not case["next"]:
                breakdown = "32 principales + 38 facultatives" if language == "fr" else "32 main + 38 optional"
                assert breakdown in page.locator("#panel").inner_text()
                result["breakdown"] = breakdown
                page.screenshot(path=str(output / f"finished-{language}.png"))
            result.update(reportReturned=True, stayAndRetry=True, destination=state["room"], departure=departure,
                          saveReloadPreserved=True, finished=state["finished"], counts=values)
        QA.verify_storage_bytes(page, native, report, label + "-after")
        assert not report["errors"], report["errors"]
        report["cases"].append(result)
        print("PASS", label, flush=True)
    except Exception:
        page.screenshot(path=str(output / f"failure-{label}.png"))
        raise
    finally:
        context.close()


def goal_checkpoints():
    source = """
    import {EARTH_DATA as data} from './src/alien-earth-data.js';
    import {EarthEngine, newState, sanitizeSave} from './src/alien-earth-core.js';
    const goals=data.chapters.flatMap(c=>c.goals);
    const fixtures=goals.map((id,index)=>{
      const r=data.rooms.find(r=>r.task.id===id);
      const s=newState();
      s.chapter=data.chapters.findIndex(c=>c.id===r.chapter);
      s.room=r.id; s.player.x=r.task.x; s.player.z=r.task.z;
      s.difficulty='story'; s.completed=goals.slice(0,index);
      s.visited=data.rooms.filter(r=>s.completed.includes(r.task.id)||r.task.id===id).map(r=>r.id);
      const profile=sanitizeSave(s);
      if(new EarthEngine(profile).nearestInteraction()?.id!==id) throw Error(id);
      return {id, room:r.id, chapter:r.chapter, kind:r.task.kind, save:JSON.stringify(profile),
        answer:r.task.kind==='scan'?r.task.sequence:r.task.pattern};
    });
    process.stdout.write(JSON.stringify(fixtures));
    """
    cases = json.loads(subprocess.check_output(["node", "--input-type=module", "-"], cwd=GAME, input=source, text=True))
    assert len(cases) == len({c["id"] for c in cases}) == 32
    return cases


def run_goal(browser, origin, case, native, report, output):
    """Use the local action and validate the game's own save, never a QA mutator."""
    goal = case["id"]
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    page = context.new_page()
    page.set_default_timeout(45000)
    page.on("pageerror", lambda exc: report["errors"].append([goal, str(exc)]))
    page.on("requestfailed", lambda req: report["errors"].append([goal, req.url, req.failure]))
    page.on("response", lambda res: report["errors"].append([goal, res.url, res.status]) if res.status >= 400 else None)
    try:
        QA.prepare_storage(page, origin, {**native, QA.EARTH_KEY: case["save"]}, report, goal)
        page.goto(f"{origin}/?lang=fr")
        assert page.evaluate("()=>typeof window.__EARTH_QA") == "undefined"
        page.locator('#panel [data-act="continue"]').click()
        page.locator('#shell[data-state="playing"]').wait_for()
        kind = case["kind"]
        page.keyboard.down("e")
        if kind != "rescue":
            page.keyboard.up("e")
        if kind == "talk":
            page.locator('[data-act="dialogChoice"][data-choice="1"]').click()
        elif kind in ("scan", "circuit", "contain"):
            page.locator('#shell[data-state="puzzle"]').wait_for()
            if goal in ("AE-02", "AE-03"):
                page.screenshot(path=str(output / f"objective-{goal}.png"))
            if kind == "scan":
                for value in case["answer"]:
                    page.locator(f'[data-act="tone"][data-tone="{value}"]').click()
            else:
                for i, value in enumerate(case["answer"]):
                    if value:
                        page.locator(f'[data-act="switch"][data-index="{i}"]').click()
            page.locator('[data-act="submitPuzzle"]').click()
        else:
            assert kind == "rescue", kind
        # The game explicitly asks for another press when a contact breaks
        # the rescue hold. Retain partial progress and use that prompt only.
        interrupted = 0
        while True:
            result = page.wait_for_function("""([key,id]) => {
              if (JSON.parse(localStorage.getItem(key)).completed.includes(id)) return 'done';
              if (document.querySelector('#shell[data-state="dead"]')) return 'dead';
              if (document.querySelector('#toast.show')?.textContent.startsWith('Action interrompue.')) return 'retry';
            }""", arg=[QA.EARTH_KEY, goal]).json_value()
            if kind == "rescue":
                page.keyboard.up("e")
            if result == "done":
                break
            assert result == "retry" and kind == "rescue" and interrupted < 6, (goal, result)
            interrupted += 1
            page.keyboard.down("e")
        after = json.loads(QA.read_storage(page, [QA.EARTH_KEY])[QA.EARTH_KEY])
        before = json.loads(case["save"])
        assert after["room"] == case["room"]
        assert after["completed"] == before["completed"] + [goal]
        assert after["archives"] == before["archives"]
        if kind == "talk":
            assert after["choices"][goal] == 1
        QA.verify_storage_bytes(page, native, report, goal + "-after")
        assert not report["errors"], report["errors"]
        report["cases"].append({"id": goal, "kind": kind, "room": case["room"], "chapter": case["chapter"],
                                "resumedHolds": interrupted,
                                "before": len(before["completed"]), "after": len(after["completed"])})
        print("PASS", goal, kind, flush=True)
    except Exception:
        page.screenshot(path=str(output / f"failure-{goal}.png"))
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--objectives", action="store_true", help="Check the 32 main actions instead of the departures")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    cases = goal_checkpoints() if args.objectives else checkpoints()
    native = QA.fixtures(ROOT)["native"]
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    report = {"ok": False, "cases": [], "errors": [], "scope": "Independent initial checkpoints near the 8 exits. No continuous playthrough."}
    name = "objectives" if args.objectives else "transfers"
    if args.objectives:
        report["scope"] = "32 independent story-mode saves at the local objective, previous main goals prefilled. No continuous playthrough."
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                executable_path=os.getenv("ATF_CHROMIUM_EXECUTABLE") or shutil.which("chromium"),
                headless=True, args=["--no-sandbox"])
            report["browser"] = browser.version
            origin = f"http://127.0.0.1:{server.server_port}"
            if args.objectives:
                for case in cases:
                    run_goal(browser, origin, case, native, report, args.output)
            else:
                for language, mode in [("fr", "ready"), ("en", "ready"), ("fr", "locked")]:
                    for case in cases:
                        run_case(browser, origin, case, mode, language, native, report, args.output)
            browser.close()
        report["ok"] = True
    finally:
        server.shutdown()
        server.server_close()
        (args.output / f"{name}.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
