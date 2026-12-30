"""可选的本地浏览器回归，在临时子路径启动一个仅供测试的 HTTP 服务。"""
import os,shutil,sys,threading,tempfile,contextlib
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get("TEST_OUTPUT",tempfile.gettempdir()))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
@contextlib.contextmanager
def site():
    if os.getenv('BASE_URL'):
        yield os.environ['BASE_URL'];return
    with tempfile.TemporaryDirectory() as tmp:
        (Path(tmp)/'PharmaLens').symlink_to(root)
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:yield 'http://127.0.0.1:%d/PharmaLens/'%server.server_port
            finally:server.shutdown()
def run(pw,url,engine='chromium'):
    b=getattr(pw,engine).launch(executable_path=shutil.which("chromium") if engine=='chromium' else None)
    c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,accept_downloads=True)
    p=c.new_page();p.set_default_timeout(10000);p.set_default_navigation_timeout(45000)
    errors=[];requests=[]
    p.on("pageerror",lambda e:(errors.append(str(e)),print('JS ERROR',e)))
    p.on('console',lambda m:print('console',m.text[:250]) if m.type=='error' else None)
    p.on("request",lambda r:requests.append((r.url,r.method,r.post_data)))
    def check():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),p.url
        assert not errors,errors
    def go(path):
        p.evaluate('(path)=>location.hash=path',path)
        p.wait_for_timeout(100)
        check()
    def snap(label):
        p.screenshot(path=str(out/(label+'.png')))
    p.goto(url,wait_until='networkidle')
    p.wait_for_selector('.hero')
    print(p.locator('body').inner_text()[:540])
    snap("mobile")
    assert p.evaluate('data.items.length')>250
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    for width in (() if "short" in sys.argv else (320,360,390,768,820,1280)):
        p.set_viewport_size(dict(width=width,height=920))
        for path in ('home','paper','find','study','mine','item/l0','item/43217963','lab/0','mine/backup'):
            go(path)
            if path=='home' and width in (320,820,1280):snap('home'+str(width))
    p.set_viewport_size(dict(width=360,height=816));go('home')
    p.locator('[data-action=theme]').click();snap('dark')
    assert p.evaluate("document.documentElement.classList.contains('dark')")
    p.locator('[data-action=theme]').click()
    print('layout OK')
    if 'quick' in sys.argv:return b.close()
    go('paper/1');p.fill('#query','10.1016/j.jval.2026.11.016')
    assert p.locator('.card').count()==1
    p.locator('.card button').first.click()
    p.locator('.card h3 a').first.click();p.fill('#note','private_local_only_6296')
    p.wait_for_selector('#noteState:has-text("已保存")')
    p.locator("summary:has-text('研读提问')").click()
    for i in range(6):
        p.select_option('#promptMode',index=i)
        v=p.input_value('#promptBox')
        assert 'private_local_only' not in v and '43217963' in v and str(i)!='6'
    p.go_back();p.wait_for_selector('#query');assert p.input_value('#query').startswith('10.1016')
    go('item/l0')
    p.click('[data-action=answer][data-value=no]')
    assert '再想' in p.inner_text('#feedback')
    go('mine/review');assert '挂网' in p.inner_text('main')
    go('item/l0');p.click('[data-action=answer][data-value=yes]')
    assert p.evaluate("me.quiz.l0.right===1 && me.quiz.l0.total===2 && me.quiz.l0.due===cnDay(1)")
    go('home');assert '上次 · ' in p.inner_text('main') and '挂网' in p.inner_text('main')
    go('item/t0');p.click('[data-action=attach]');assert p.evaluate("me.links.t0.length===1")
    go('mine/plan');p.locator('#plan input').first.fill('13');p.click('[data-action=plan]')
    go('mine/backup')
    with p.expect_download() as d:p.click('[data-action=export]')
    path=d.value.path();assert path.stat().st_size>100
    p.once('dialog',lambda d:d.dismiss());p.click('[data-action=clear]')
    assert p.evaluate("me.notes['43217963']")
    p.once('dialog',lambda d:d.accept());p.click('[data-action=clear]')
    p.wait_for_timeout(250);assert p.evaluate('me.marks.length===0')
    p.set_input_files('#backup',dict(name='invalid.json',mimeType='application/json',buffer=b'{"schema":2,"notes":{}}'))
    p.wait_for_timeout(150);assert p.evaluate('me.marks.length===0')
    p.once('dialog',lambda d:d.accept());p.set_input_files('#backup',path)
    p.wait_for_timeout(250);assert p.evaluate('me.marks.length===1'),p.inner_text('#toast')
    p.reload(wait_until='networkidle')
    assert p.evaluate("me.plan[0]===13 && me.notes['43217963']==='private_local_only_6296' && me.quiz.l0.right===1")
    print('study, notes, quiz and backup OK')
    for i in range(10):
        go('lab/'+str(i))
        assert not any(s in p.inner_text('#output') for s in ('NaN','undefined','Infinity','not a function'))
    go('lab/0');assert '21,428.57' in p.inner_text('#output')
    p.locator('#labForm input').nth(3).fill('3.5');assert '无定义' in p.inner_text('#output')
    go('study/terms');p.fill('#query','QALY');assert '生命年' in p.inner_text('#terms')
    go('search');p.fill('#query','医保办函');assert p.locator('.card').count()
    go('journals');p.locator('input').first.uncheck();p.click('[data-action=journals]');p.wait_for_selector('#results')
    go('find/1');p.click('summary');p.select_option('#source',index=1);assert p.locator('.card').count()
    for path in ('archive','sources','mine/week','mine/history','mine/notes','paper/5','item/nh23732','item/fda2c4262167775bc82','item/35017145','item/26994063','item/42816954','home'):go(path)
    assert not any('private_local_only' in str(x) or x[1]!='GET' for x in requests)
    c.set_offline(True)
    p.reload(wait_until='domcontentloaded');p.wait_for_selector('.hero')
    assert p.evaluate('data.items.length')>250 and '离线' in p.inner_text('#notice')
    go('item/l0');assert p.locator('#answers button').count()==2
    c.set_offline(False);p.wait_for_timeout(600);assert p.evaluate("navigator.onLine && !networkError")
    print('labs, filters, navigation, privacy, offline, reconnect OK')
    check()
    old=b.new_page()
    old.goto(url+'icon.svg')
    old.evaluate('''() => new Promise((resolve,reject)=>{
      const req=indexedDB.open('pharmalens',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('papers',{keyPath:'id'})
      req.onsuccess=()=>{const tx=req.result.transaction('papers','readwrite')
        tx.objectStore('papers').put({id:'42816954'})
        tx.oncomplete=()=>{req.result.close();resolve(true)}}
      req.onerror=reject
    })''')
    old.goto(url+'#mine',wait_until='networkidle')
    assert old.evaluate("me.marks.includes('42816954')"),'v1 migration'
    assert '非参数回归' in old.inner_text('main')
    print('legacy v1 migration OK')
    b.close()
if __name__=='__main__':
    with site() as url,sync_playwright() as pw:run(pw,url,os.getenv('ENGINE','chromium'))
