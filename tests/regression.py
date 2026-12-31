"""Independent interaction tests on the regression course examples."""
from browser import *
with site() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport=dict(width=320,height=800))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#item/unit6_16',wait_until='networkidle',timeout=60000)
 p.wait_for_selector('#reader')
 p.click('main [href="#lab/35"]')
 t=p.locator('#output')
 assert '相关系数' in t.inner_text()
 inputs=p.locator('#labForm input')
 for i in range(5):inputs.nth(i).fill('2')
 assert '无定义' in t.inner_text()
 p.evaluate("location.hash='item/unit6_17'")
 p.click('main [href="#lab/54"]')
 p.wait_for_selector('#output table')
 assert '调整差 2.5' in t.inner_text()
 inputs.nth(1).fill('9')
 assert '调整差 1.5' in t.inner_text()
 assert p.locator('#output tr').count()==7
 inputs.nth(1).fill('-2')
 assert '0 到 20' in t.inner_text()
 p.click('[data-action=reset]')
 assert '调整差 2.5' in t.inner_text()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 assert not errors,errors
 print('320px OLS, ANCOVA, residuals and validation OK')
