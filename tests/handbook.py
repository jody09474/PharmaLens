from browser import site,sync_playwright
from shutil import which
errors=[]
with site() as url,sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=which('chromium'))
 c=browser.new_context(viewport=dict(width=320,height=700),permissions=['clipboard-read','clipboard-write'],service_workers='block')
 p=c.new_page()
 p.set_default_timeout(4000)
 p.on('pageerror',lambda e:(errors.append(str(e)), print(e)))
 p.goto(url+'#formula',wait_until='networkidle')
 print(p.locator('main').inner_text()[:140])
 assert p.locator('#formula-results .row').count()==20
 p.locator('#formula-query').fill('icer')
 assert p.locator('#formula-results .row').count()==1
 p.locator('#formula-results .row').click()
 p.locator('#formula-math').wait_for()
 for lang in ('excel','python','r'):
  p.locator('button[data-action="formula-copy"][data-value="'+lang+'"]').click()
  p.wait_for_timeout(90)
  assert p.evaluate('navigator.clipboard.readText()')==p.locator('#formula-'+lang).text_content()
 p.locator('a[href="#formula"]').first.click()
 p.locator('#formula-query').wait_for()
 assert p.locator('#formula-query').input_value()=='icer'
 p.locator('button[data-action="formula-clear"]').click()
 p.locator('#formula-category').select_option(label='因果推断')
 assert p.locator('#formula-results .row').count()==2
 for i in range(1,21):
  p.goto(url+'#formula/'+str(i))
  p.locator('#formula-math').wait_for()
  p.locator('button[data-action="formula-zoom"]').click()
  assert p.locator('button[data-action="formula-zoom"]').get_attribute('aria-pressed')=='true'
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.locator('.formula-math').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
  assert p.locator('.formula-code').count()==3
 print('20 formulas, 320px, zoom, filter, copy, no horizontal overflow',errors)
 assert not errors
 browser.close()
