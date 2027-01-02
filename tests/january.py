"""Check new paths in an isolated Chromium profile. The script runs against loopback or the real site."""
from browser import *
import subprocess,tempfile
from pathlib import Path
with site() as url,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport=dict(width=320,height=810),accept_downloads=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#research',wait_until='networkidle',timeout=65000)
 p.set_default_timeout(12000)
 def go(path):
  p.evaluate('s=>location.hash=s',path)
  p.wait_for_function("s=>route===s.split('/')[0] && id===(s.split('/')[1]||'') && !document.querySelector('#pendingCourse,#awaitQuiz')",arg=path)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
 p.click('a[href="#project/did"]')
 assert '-27.50' in p.inner_text('#didReport')
 for k,v in zip('ABCD',['-26.67','-30.00','-30.00','-23.33']):
  p.select_option('#didOmit',k)
  assert v in p.inner_text('#didReport') and p.locator('#didReport svg').count()
 with tempfile.TemporaryDirectory() as temp:
  for name in ('plans.csv','policy.py'):
   with p.expect_download() as f:p.click('[data-action=didFile][data-value="'+name+'"]')
   f.value.save_as(Path(temp,name))
   assert Path(temp,name).read_bytes()==p.evaluate('k=>didFiles[k]',name).encode()
  # Only run the reviewed local program, never execute downloaded content directly.
  src=Path('project.js').read_text().split("'policy.py':`",1)[1].split('`',1)[0]
  assert Path(temp,'policy.py').read_text()==src
  def fit():
   return subprocess.run(['python3','-I','-c',src,'plans.csv'],cwd=temp,capture_output=True,text=True)
  out=fit()
  assert out.returncode==0,out.stderr
  rows=out.stdout.splitlines()
  assert [r.split()[0] for r in rows]==list('-ABCD')
  assert [float(r.split()[1]) for r in rows]==[.5,.6667,.6667,.6667,0]
  assert [float(r.split()[2]) for r in rows]==[-27.5,-26.6667,-30,-30,-23.3333]
  data=Path(temp,'plans.csv')
  original=data.read_text()
  for bad in (original+original.splitlines()[1]+'\n',original.replace('105','nan'),original.replace('105','-2'),original.split('D,0')[0]):
   data.write_text(bad)
   assert fit().returncode!=0
 p.click('a[href="#papers/43056120"]')
 p.click('a[href="#project/did"]')
 p.wait_for_selector('#didReport')
 for i in range(22):
  go('prep/'+str(i))
  assert '核对思路' in p.inner_text('main')
 go('item/unit8_11')
 p.locator('a[href="#prep/21/unit8_11"]').first.click()
 p.click('a[href="#prep/11/unit8_11"]')
 p.locator('a[href="#item/unit8_11"]').first.click()
 p.wait_for_selector('#reader')
 p.locator('.inline[data-action=word]').filter(has_text='有向无环图').first.click()
 p.wait_for_selector('#popup[open] a[href="#prep/21/unit8_11"]')
 p.click('[data-action=dismiss]')
 print('22 tutorials, nested links, glossary, policy simulation, CSV, Python, 5 estimates and 4 invalid panels OK')
 for j in range(56,60):
  go('lab/'+str(j))
  value=p.inner_text('#output')
  with p.expect_download() as f:p.click('[data-action=exportLab]')
  assert '教学' in f.value.path().read_text()
  p.locator('#labForm input').first.fill('')
  assert '有效数字' in p.inner_text('#output')
  p.click('button[data-action=reset]')
  assert value==p.inner_text('#output')
 assert not errors,errors
 print('New labs 56-59 export, invalid input and reset OK')
 b.close()
