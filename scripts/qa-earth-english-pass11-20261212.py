"""Language switch, save compatibility and localized field report in Chromium.

Usage: python scripts/qa-earth-english-pass11-20261212.py URL OUT
URL can serve the source or the built /dlc/alien-earth/v12/ directory.
Only the final room sweep and conversation use the built-in ?qa=1 fixtures.
"""
import json
import shutil
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

SAVE = 'atf.dlc.alien-earth.s1.profile-1'
LANG = 'atf-language-v185'


def verify(url, out):
    out.mkdir(parents=True, exist_ok=True)
    errors, checks = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        p = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        p.set_default_timeout(15000)
        p.on("pageerror", lambda e: errors.append(str(e)))

        def expect(selector, part):
            p.wait_for_function("([q,t])=>document.querySelector(q)?.textContent.includes(t)",
                                arg=[selector, part])
            checks.append(part)

        def click(action):
            p.locator('#panel [data-act="' + action + '"]').first.click()

        def value(key):
            return p.evaluate("k=>localStorage.getItem(k)", key)

        def photo(name):
            p.screenshot(path=out / (name + ".png"))

        # Start a normal French campaign, switch from the title, then reload
        # according to the host preference. Do not initialize any save by hand.
        p.goto(urljoin(url, '?entry=test'))
        expect('#panel', 'Commencer')
        click('new')
        expect('#panel', 'Une seconde naissance')
        click('start')
        expect('#objectiveLabel', 'Retrouver ses repères')
        p.keyboard.press('Escape')
        click('title')
        before = value(SAVE)
        assert before and value(LANG) is None
        click('earthLanguage')
        expect('#panel', 'Continue the campaign')
        assert 'entry=test' in p.url and 'lang=en' in p.url and value(SAVE) == before
        assert value(LANG) is None
        click('earthLanguage')
        expect('#panel', 'Continuer la campagne')
        assert value(SAVE) == before
        p.evaluate("k=>localStorage.setItem(k,'en')", LANG)
        p.goto(url)
        expect('#panel', 'Continue the campaign')
        assert value(SAVE) == before and p.locator('html').get_attribute('lang') == 'en'
        click('continue')
        expect('#objectiveLabel', 'Get your bearings')
        photo('earth-resume-en')
        for key, title in [('Tab', 'Sector routes'), ('o', 'Field journal'), ('i', 'What you carry'),
                           ('3', 'The evidence we keep'), ('4', 'Eyes of the complex'),
                           ('5', 'Locations, silhouettes & loadouts'), ('2', 'Latest observations')]:
            p.keyboard.press(key)
            expect('#panel', title)
            if key == 'Tab':
                expect('#panel', 'Power panel')
                assert 'Schematic map' in p.locator('svg.sector-map').get_attribute('aria-label')
                photo('earth-map-en')
            p.keyboard.press('Escape')
        p.keyboard.press('Escape')
        click('objectives')
        expect('#panel', 'What’s left to do')
        expect('#panel', 'Get your bearings')
        photo('earth-objectives-en')
        p.keyboard.press('Escape')
        p.keyboard.press('Escape')
        click('fieldReport')
        expect('#panel', 'The people behind the signals')
        with p.expect_download() as downloaded:
            click('exportFieldReport')
        report = json.loads(downloaded.value.path().read_text())
        assert report['chapters'][0]['title'] == 'A second birth'
        assert report['chapters'][0]['dossier']['title'] == 'A Name Is More Than a Badge'
        assert 'local save' in report['notice'].lower() and report['type'] == 'alien-earth-field-report'
        p.goto(urljoin(url, '?lang=fr'))
        expect('#panel', 'Continuer la campagne')
        assert value(LANG) == 'en'
        click('continue')
        expect('#objectiveLabel', 'Retrouver ses repères')
        # The QA helper selects the room and stages only progress prerequisites.
        p.goto(urljoin(url, '?qa=1&lang=en'))
        expect('#panel', 'Continue the campaign')
        baseline = value(SAVE)
        rooms = p.evaluate("""async () => {
          const qa=window.__EARTH_QA, rows=[];
          for (const r of qa.data.rooms) {
            qa.loadRoom(r.id);
            qa.place(qa.engine().player.x,qa.engine().player.z);
            qa.freeze();
            await new Promise(resolve=>requestAnimationFrame(resolve));
            rows.push({id:r.id, name:roomLabel.textContent, task:objectiveLabel.textContent,
                       untranslated:objectiveLabel.textContent.includes(r.task.label) && r.task.label !== 'Observation'});
          }
          return rows;
        }""")
        assert len(rooms) == 70 and not any(r['untranslated'] for r in rooms), [r for r in rooms if r['untranslated']]
        p.evaluate("""() => {const q=window.__EARTH_QA; q.loadRoom('R01');
          const t=q.engine().room.task; q.place(t.x,t.z); q.interact();}""")
        expect('#panel', 'I can walk. I want to try.')
        photo('earth-dialogue-en')
        click('dialogChoice')
        p.keyboard.press('o')
        expect('#panel', 'Field journal')
        assert value(SAVE) == baseline and not errors, errors
        browser.close()
    result = dict(checks=checks, host='en', overrides=['fr', 'en'], savedGame='fr → en → fr',
                  localizedFieldReport=True, roomFixtures=rooms, errors=errors)
    (out / 'english.json').write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n')
    print(len(checks), 'labels checked,', len(rooms), 'rooms, no page errors')


if __name__ == '__main__':
    verify(sys.argv[1], Path(sys.argv[2]))
