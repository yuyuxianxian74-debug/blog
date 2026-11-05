from playwright.sync_api import sync_playwright
from pathlib import Path
import json
out=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':800,'height':640},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8765/validation-env/viewer.html',wait_until='networkidle',timeout=180000)
 page.wait_for_function('window.modelReady === true',timeout=180000)
 result=page.evaluate('window.modelReport');result['pageErrors']=errors
 page.screenshot(path=str(out/'threejs_load_preview.png'),timeout=120000)
 assert not errors,errors
 assert result['textureSources']==6,result
 assert all(result['mechanics'].values()),result
 page.click('#test');page.wait_for_timeout(2600)
 result['mechanicsAfterInteraction']=page.evaluate('window.checkMechanics()')
 result['testComplete']=True
 (out/'threejs_validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False,indent=2));browser.close()
