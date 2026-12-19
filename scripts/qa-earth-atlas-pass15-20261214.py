"""Check the Earth atlas, room guidance and pre-game fixture boundary in fresh Chromium contexts.

Run from the repository root with a writable evidence directory as argument.
The negative storage controls never run on a player's browser or profile.
"""
import http.server
import importlib.util
import json
from pathlib import Path
import shutil
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "modules/alien-earth/v12"
SPEC = importlib.util.spec_from_file_location("earth_qa", ROOT / "scripts/qa-alien-earth-integration-v12.py")
QA = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(QA)
ROOMS = {"earth-day": "R59", "earth-night": "R61", "vehicle-ambulance": "R35", "vehicle-launch": "R28"}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(GAME), **kwargs)

    def do_GET(self):
        if self.path == QA.STORAGE_PATH:
            return QA.serve_storage_document(self)
        super().do_GET()

    def log_message(self, *_):
        pass


def storage_checks(browser, origin, fixture):
    expected = {**fixture["native"], QA.EARTH_KEY: fixture["earth"]}
    cases = []
    for mode in ("existing", "fresh", "missing", "wrong-selection", "late-change"):
        context = browser.new_context()
        page = context.new_page()
        report = {"case": mode}
        if mode in ("missing", "wrong-selection"):
            # Simulate an incomplete initial transfer to an otherwise empty
            # document. Never run the application after a failed comparison.
            page.goto(origin + QA.STORAGE_PATH)
            partial = dict(expected)
            if mode == "missing":
                del partial[QA.NATIVE_KEYS[1]]
            else:
                partial[QA.SELECTED_KEY] = "3"
            page.evaluate("rows=>rows.forEach(([k,v])=>localStorage.setItem(k,v))", list(partial.items()))
            try:
                QA.verify_storage_bytes(page, expected, report, mode, initial=True)
            except AssertionError as exc:
                assert "before game" in str(exc)
                assert page.url == origin + QA.STORAGE_PATH
                assert QA.read_storage(page, list(partial)) == partial
            else:
                raise AssertionError("Incomplete injection was accepted")
        else:
            QA.prepare_storage(page, origin, fixture["native"] if mode == "fresh" else expected, report, mode)
            page.goto(origin + "/")
            QA.verify_storage_bytes(page, fixture["native"], report, "after-title")
            if mode == "late-change":
                page.evaluate("key=>localStorage.removeItem(key)", QA.NATIVE_KEYS[2])
                page.reload()
                try:
                    QA.verify_storage_bytes(page, fixture["native"], report, mode)
                except AssertionError as exc:
                    assert QA.NATIVE_KEYS[2] in str(exc)
                    assert QA.read_storage(page, [QA.NATIVE_KEYS[2]])[QA.NATIVE_KEYS[2]] is None
                else:
                    raise AssertionError("Late corruption was ignored or overwritten")
        try:
            QA.prepare_storage(page, origin, expected, report, "second-injection")
        except AssertionError as exc:
            assert "fresh page" in str(exc)
        else:
            raise AssertionError("Second injection accepted")
        cases.append(report)
        context.close()
        print("Storage", mode, "OK", flush=True)
    return cases


def verify(server, output):
    origin = f"http://127.0.0.1:{server.server_port}"
    output.mkdir(parents=True, exist_ok=True)
    fixture = QA.fixtures(ROOT)
    samples, errors = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        checks = storage_checks(browser, origin, fixture)
        (output / "storage.json").write_text(json.dumps(checks, indent=2) + "\n")

        def start(lang, width, missing=None):
            page = browser.new_page(viewport={"width": width, "height": 920})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda r: errors.append(r.url) if not missing or not r.url.endswith(missing) else None)
            if missing:
                page.route("**/" + missing, lambda route: route.abort())
            page.goto(origin + "/?qa=1&lang=" + lang)
            page.evaluate("""async()=>{
              window.q=window.__EARTH_QA;
              const r=await import('./src/alien-earth-raster-v12.js');
              window.diag=id=>r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
            }""")
            page.locator('#panel [data-act="codex"]').click()
            page.locator('[data-act="codexTab"][data-tab="atlas"]').click()
            return page

        for lang, width in [("fr", 1280), ("en", 390)]:
            page = start(lang, width)
            assert page.locator("#modalHeading").inner_text() == ("Earth atlas" if lang == "en" else "Atlas terrestre")
            for sheet, room in ROOMS.items():
                if sheet != "earth-day":
                    page.locator(f'#panel [data-act="atlas"][data-sheet="{sheet}"]').click()
                page.wait_for_function("id=>diag(id).draws>0 && document.querySelector('#atlasStatus').textContent===''", arg=sheet)
                row = page.evaluate("id=>diag(id)", sheet)
                assert row["lastDraw"]["usage"] == "atlas:" + room
                assert page.locator("#earthAtlas").get_attribute("data-sheet") == sheet
                assert not page.locator('#panel [data-act="track"]').count()
                assert page.evaluate("document.querySelector('#panel').scrollWidth<=document.querySelector('#panel').clientWidth+1")
                page.screenshot(path=output / f"{sheet}-{lang}.png")
                page.locator('[data-act="atlasRoom"]').click()
                page.locator(f'[data-act="atlas"][data-sheet="{sheet}"]').click()
                page.locator("#earthAtlas").wait_for()
                samples.append(dict(language=lang, width=width, sheet=sheet, room=room))
                print(sheet, room, lang, flush=True)
            assert page.evaluate("key=>localStorage.getItem(key)", QA.EARTH_KEY) is None
            page.close()

        page = start("fr", 1280, missing="earth-day.png")
        page.wait_for_function("diag('earth-day').status==='error' && document.querySelector('#atlasStatus').textContent.includes('indisponible')")
        page.locator('[data-act="atlasRoom"]').click()
        page.locator('[data-act="atlas"][data-sheet="earth-day"]').wait_for()
        page.close()

        page = start("fr", 1280)
        for sheet, room in ROOMS.items():
            page.evaluate("room=>{q.loadRoom(room);q.pause()}", room)
            page.locator('#panel [data-act="map"]').click()
            page.locator(f'#panel [data-act="atlas"][data-sheet="{sheet}"]').click()
            before = page.evaluate("q.state().completed")
            page.locator(f'#panel [data-act="track"][data-room="{room}"]').click()
            after = page.evaluate("q.state()")
            assert after["room"] == after["trackedRoom"] == room and after["completed"] == before
            print("Map", room, "OK", flush=True)
        page.close()
        browser.close()
    assert not errors, errors
    result = dict(samples=samples, fallback=True, routeTargets=list(ROOMS.values()), errors=errors)
    (output / "atlas.json").write_text(json.dumps(result, indent=2) + "\n")


if __name__ == "__main__":
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            verify(server, Path(sys.argv[1]))
        finally:
            server.shutdown()
