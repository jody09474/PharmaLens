from browser import *
with site() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 c=b.new_context(viewport=dict(width=320,height=840),accept_downloads=True,service_workers='block')
 p=c.new_page()
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('JS error',e)))
 p.set_default_timeout(5000)
 p.goto(url+'#papers',wait_until='networkidle',timeout=30000)
 p.wait_for_selector('#diveList')
 p.fill('#diveSearch','BART');assert p.locator('#diveList .row').count()==1
 p.click('[data-action=diveReset]');assert p.locator('#diveList .row').count()==9
 p.click('main details summary');assert p.locator('select[data-read-key]').count()==11
 p.select_option('select[data-read-key=year]','2016');assert p.locator('#diveList .row').count()==1
 p.click('[data-action=diveReset]')
 for pmid in ['43210539','42816954','26994063','36112849','42726482','43056120','42867867','32345662','20228141']:
  p.click('[href="#papers/'+pmid+'"]')
  p.wait_for_selector('#diveTalk')
  assert 'undefined' not in p.inner_text('main')
  if pmid=='20228141':assert p.locator('main a[href="https://www.bmj.com/content/340/bmj.b5087"]').count()
  print('PMID',pmid)
  for m in [10,15,20]:
   p.click(f'[data-action=diveDuration][data-value="{m}"]')
   assert f'–{m} 分钟' in p.inner_text('#diveOutline')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  p.fill('#note','模拟笔记'+pmid)
  p.click('[data-action=diveDone]')
  with p.expect_download() as d:p.click('[data-action=diveExport]')
  txt=d.value.path().read_text()
  assert '模拟笔记'+pmid in txt and '20 分钟' in txt
  p.reload()
  p.wait_for_selector('#diveTalk')
  assert p.input_value('#note')=='模拟笔记'+pmid
  assert p.inner_text('[data-action=diveDone]')=='取消已研读'
  assert p.evaluate('!!validateUser(me)')
  p.click('main .title a[href="#papers"]')
  p.wait_for_selector('#diveList')
 assert not errors
 print('9 papers 320px search/filter/persistence/export/profile PASSED')
