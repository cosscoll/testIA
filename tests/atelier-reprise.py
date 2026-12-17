"""Depuis la racine, python tests/atelier-reprise.py (Playwright et Chromium)."""
import json, threading, tempfile
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch()
    p=browser.new_page()
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    url=base+'atelier-produit.html?id='
    p.goto(url+'redaction')
    ids=p.evaluate('TESTIA_PRODUCTS.map(p=>p.id)')
    assert len(set(ids))==11
    def export(button):
        with p.expect_download() as d: p.click(button)
        out=Path(tmp)/d.value.suggested_filename
        d.value.save_as(out)
        return out.read_text(encoding='utf-8-sig')
    def upload(data):
        p.set_input_files('#depthFile',dict(name='test.json',mimeType='application/json',buffer=data.encode()))
        p.wait_for_selector('#depthRestore:enabled')
    for i,slug in enumerate(ids):
        p.set_viewport_size(dict(width=[320,390,768,1440][i%4],height=860))
        p.goto(url+slug)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),slug
        p.click('#depthExample')
        value='Été « '+slug+' »\n<em>Test</em>'
        p.fill('#depthField0',value)
        p.check('[name=depthQuality0]')
        raw=export('#depthSave')
        data=json.loads(raw)
        assert data['product']==slug and data['answers'][0]==value
        p.reload()
        upload(raw)
        assert p.is_checked('[name=depthQuality0]') and p.input_value('#depthField0')==value
        p.click('#depthForm [type=submit]')
        assert value in export('#depthDownload')
        for action in ['#depthExample','#depthForm [type=reset]']:
            p.click(action)
            assert p.input_value('#depthField0')==value and p.is_enabled('#depthDownload')
        if not i:
            for bad in ['{','a'*65537,json.dumps(dict(data,product='web')),json.dumps(dict(data,checks=[1]*len(data['checks']))),json.dumps(dict(data,answers=['x'*451]*len(data['answers'])))]:
                upload(bad)
                assert p.input_value('#depthField0')==value and p.is_enabled('#depthDownload')
            p.fill('#depthField0','Modifié')
            upload(raw)
            assert p.input_value('#depthField0')=='Modifié'
            p.once('dialog',lambda d:d.accept())
            upload(raw)
            assert p.input_value('#depthField0')==value and p.is_disabled('#depthDownload')
        p.once('dialog',lambda d:d.accept())
        p.click('#depthForm [type=reset]')
        assert not p.input_value('#depthField0') and not p.is_checked('[name=depthQuality0]')
        print(slug,'OK')
    assert not errors,errors
    browser.close()
    server.shutdown()
