"""Depuis la racine, lancer python tests/atelier-navigateur.py avec Playwright et Chromium."""
from pathlib import Path
from os import getenv
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

url = Path('atelier-produit.html').resolve().as_uri()
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=getenv('CHROMIUM_PATH'))
    for width in (320, 390, 1366):
        page = browser.new_page(reduced_motion='reduce', viewport=dict(width=width, height=800),
                                is_mobile=width < 600, has_touch=width < 600)
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://**/*', lambda route: route.abort())
        page.goto(url + '?reprise=1')
        ids = page.evaluate('TESTIA_PRODUCTS.map(p=>p.id)')
        assert len(ids) == 11

        def check_width():
            overflow = page.evaluate('document.documentElement.scrollWidth - innerWidth')
            assert overflow <= 1, (width, page.url, overflow)

        def import_file(button, path):
            with page.expect_file_chooser() as chooser:
                page.click(button)
            chooser.value.set_files(path)
            page.wait_for_selector('#depthDraftStatus:text("Brouillon chargé")')
            assert page.url.endswith('?id=' + offer)
            assert page.locator('#depthFields textarea').evaluate_all('els=>els.map(e=>e.value)') == answers
            assert page.locator('#depthChecks input').first.is_checked()
            check_width()
            page.get_by_role('button', name='Relire mes réponses').click()
            assert page.locator('#depthField0:focus').count() == 1
            page.fill('#depthField2', ' ')
            page.get_by_role('button', name='Premier champ vide').click()
            assert page.locator('#depthField2:focus').count() == 1
            assert not page.locator('#depthChecks input').first.is_checked()

        saved = []
        for offer in ids:
            page.goto(url + '?id=' + offer)
            check_width()
            page.click('#depthExample')
            answers = page.locator('#depthFields textarea').evaluate_all('els=>els.map(e=>e.value)')
            assert len(answers) == 5 and all(answers)
            page.locator('#depthChecks input').first.check()
            with page.expect_download() as downloaded:
                page.click('#depthSave')
            path = Path(tmp) / downloaded.value.suggested_filename
            downloaded.value.save_as(path)
            saved.append(path)
            page.goto(url + '?reprise=1')
            check_width()
            if offer == ids[0]:
                for content, message in [(b'{', 'illisible'), (b'x'*65537, 'volumineux')]:
                    bad = Path(tmp) / 'test.json'
                    bad.write_bytes(content)
                    page.set_input_files('#depthPick', bad)
                    page.wait_for_selector('#depthReadStatus:text("' + message + '")')
                    assert page.is_enabled('#depthChoose')
            import_file('#depthChoose', path)
            page.reload()
            import_file('#depthRestore', path)
            assert not errors, errors
        import json
        page.goto(url + '?reprise=1')
        partial = Path(tmp) / ('version-' + 'a'*110 + '.json')
        data = json.loads(saved[0].read_text())
        data['answers'][3] = ' '
        partial.write_text(json.dumps(data))
        page.set_input_files('#depthPick', saved + [partial, bad])
        page.wait_for_selector('#depthReadStatus:text("12 fichiers maximum")')
        with page.expect_file_chooser() as picker:
            page.click('#depthChoose')
        assert picker.value.is_multiple()
        picker.value.set_files(saved + [bad])
        page.wait_for_selector('#depthBatch')
        assert page.locator('#depthList li').count() == 12
        assert page.locator('#depthList button').count() == 11
        check_width()
        page.click('#depthClearList')
        assert not page.locator('#depthList li').count()
        page.set_input_files('#depthPick', [saved[0], partial, bad])
        page.wait_for_selector('#depthBatch')
        check_width()
        assert page.locator('#depthList button').all_text_contents() == ['Relire', 'Continuer']
        page.get_by_role('button', name='Continuer le brouillon 2').click()
        assert page.url.endswith('?id=' + ids[0])
        assert page.locator('#depthField3:focus').count() == 1
        assert not page.locator('#depthList li').count()
        assert not errors, errors
        print(width, 'px — 22 imports et sélection multiple validés')
        page.close()
    browser.close()
