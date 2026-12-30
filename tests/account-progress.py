"""Depuis la racine du dépôt avec Playwright et Chromium. Toutes les requêtes sont interceptées."""
from pathlib import Path
from os import getenv
from playwright.sync_api import sync_playwright, expect

origin = 'https://studio.example.invalid/'
root = Path.cwd().resolve()

def intercept(route):
    url = route.request.url
    if url.startswith(origin):
        path = (root / url[len(origin):].split('?')[0]).resolve()
        if path.is_relative_to(root) and path.is_file():
            route.fulfill(path=path)
            return
    route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=getenv('CHROMIUM_PATH'))
    for width, height in [(320,640),(390,844),(844,390),(1366,800)]:
        context = browser.new_context(viewport=dict(width=width,height=height), reduced_motion='reduce')
        context.route('**/*',intercept)
        page = context.new_page()
        page.set_default_timeout(3000)
        page.goto(origin+'compte.html')
        expect(page.locator('#exercise-progress')).to_be_hidden()
        page.evaluate("localStorage.setItem('studio-ia-selection-v1',JSON.stringify(TESTIA_PRODUCTS.map(p=>p.id)))")
        page.reload()
        second = context.new_page()
        second.goto(origin+'compte.html')
        for summary in page.locator('#local-list summary').all():
            summary.click()
        boxes = page.locator('#local-list input[type=checkbox]')
        links = page.locator('#local-list details a')
        assert boxes.count() == links.count() == 21
        assert links.evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=44)')
        for i,box in enumerate(boxes.all()):
            assert page.locator('#exercise-next').get_attribute('href') == links.nth(i).get_attribute('href')
            box.check()
        expect(page.locator('#exercise-next')).to_be_hidden()
        expect(second.locator('#exercise-total')).to_contain_text('21/21')
        page.reload()
        expect(page.locator('#exercise-total')).to_contain_text('21/21')
        page.locator('#local-list summary').last.click()
        boxes.last.uncheck()
        expect(second.locator('#exercise-total')).to_contain_text('20 / 21')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        assert page.locator('#exercise-next').get_attribute('href').endswith('evaluation-transfert.html#quotidien')
        context.close()
        print(width, 'px — progression, reprise et synchronisation validées')
    browser.close()
