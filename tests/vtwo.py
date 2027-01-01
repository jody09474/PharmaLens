"""Test the study workflow on an isolated browser profile, including recovery."""
from browser import *
import json
with site() as url,sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    c=b.new_context(viewport=dict(width=360,height=840),accept_downloads=True)
    p=c.new_page()
    errors=[]
    p.on("pageerror",lambda e:(errors.append(str(e)),print('JS ERROR',e)))
    p.set_default_timeout(8000)
    p.goto(url,wait_until='networkidle',timeout=60000)
    def check():
        assert not errors,errors
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),p.url
    def go(path):
        p.evaluate("x=>location.hash=x",path)
        p.wait_for_function("x=>route==x.split('/')[0] && id===(x.split('/')[1]||'') && !document.querySelector('#pendingCourse,#awaitQuiz')",arg=path)
        check()
    assert p.evaluate("me.minutes===45 && editions.length>=11 && routeMap.length===320 && labs.length===60 && questions.length===editions.reduce((t,x)=>t+x.keys.length,32)")
    assert p.locator('nav a').count()==5
    for width in [320,790,980,1280]:
        p.set_viewport_size(dict(width=width,height=890))
        for path in ('home','academy','item/unit5_17','daily','research','research/code','deck','progress','practice/0','experiments'):
            go(path)
    p.set_viewport_size(dict(width=360,height=816))
    go('academy');p.fill('#courseText','ICER');assert p.locator('#published a').count()>=1
    p.fill('#courseText','');p.select_option('#module',index=5);assert p.locator('#published a').count()>=2
    go('path')
    order=p.evaluate("learningOrder().map(x=>x.id)")
    assert len(set(order))==len(order)==p.evaluate('editions.length')
    steps=p.locator('details').filter(has_text="课程清单与进度")
    assert steps.count()==p.evaluate('progression.filter(a=>a[2]).length')
    assert steps.locator('a').evaluate_all("els=>els.map(e=>e.hash.split('/')[1])")==order
    steps.nth(2).locator('summary').click()
    steps.nth(2).locator('a').first.click()
    p.wait_for_selector('#reader')
    assert p.evaluate('id')==p.evaluate('milestone(progression[2])[0].id')
    for i,course in enumerate(order+['l3']):
        go('item/'+course)
        if course!='l3':
            assert p.locator('.problem').count()>=10
            for offset,label in [(1,'下一课'),(-1,'上一课')]:
                link=p.locator('a.row').filter(has_text=label)
                if 0<=i+offset<len(order):
                    assert link.first.get_attribute('href')=='#item/'+order[i+offset],course
                else:assert not link.count(),course
            assert p.locator('.lessonSection').count()==p.locator('[data-action=heading]').count()
            assert p.locator('article a[href^="#lab/"]').count()>=1
        p.click('#mentor summary')
        assert p.evaluate("""()=>{let vs=[...document.querySelectorAll('[data-action=mentor]')].map(b=>{b.click();return document.querySelector('#coachText').value});return new Set(vs).size===22&&vs.every(s=>s.includes(current().title)&&s.includes('https://')&&!s.includes('undefined'))}""")
    print('layouts, long courses, filters, prompts OK')
    go('item/unit5_17')
    p.fill('#note','local-study-only');p.click('main [data-action=save]')
    p.locator('[data-action=grade][data-value="0"]').first.click()
    assert p.locator('.problem[data-result=err]').count()==1
    go('home');assert '累计正确率' in p.inner_text('main')
    go('practice/wrong');p.locator('[data-action=grade][data-value="1"]').first.click()
    assert p.evaluate("me.quiz.exerciseunit5_17_0.due===cnDay(1)")
    for i in range(4):
        go('practice/'+str(i));assert 1<=p.locator('.problem').count()<=10
    go('deck');p.click('.flash summary');p.click('[data-action=remember].primary')
    assert p.evaluate("me.quiz.flash0.streak===1")
    go('progress');assert p.locator('.calendar .lit').count()==1
    go('daily')
    links=p.locator('.tabs a').evaluate_all("els=>els.map(x=>x.hash.slice(1))")
    print('daily choices',links)
    assert len(links)>=3
    for path in links:
        go(path);assert '待验证假设' in p.inner_text('main') and '原' in p.inner_text('main')
    for i in range(p.evaluate('labs.length')):
        go('lab/'+str(i))
        t=p.inner_text('#output')
        assert t and not any(w in t for w in ['undefined','NaN','Infinity','not a function','not defined','Cannot']), (i,t)
        assert p.locator('#output svg,#output progress,#output .bar').count(),(i,t)
        p.locator('#labForm input').first.fill('')
        assert '有效数字' in p.inner_text('#output')
        p.click('button[data-action=reset]');assert p.inner_text('#output')==t
    print('quiz, calendar, daily, flash,',p.evaluate('labs.length'),'labs OK')
    go('research/code')
    assert '6000' in p.inner_text('#repResult').replace(',','')
    p.fill('#repAnswer','6000');p.click('[data-action=checkCode]');assert '一致' in p.inner_text('#repFeedback')
    for ext in ('py','R','tsv'):
        with p.expect_download() as d:p.click('[data-action=saveCode][data-value="'+ext+'"]')
        assert 'INMB' in d.value.path().read_text()
        if not os.getenv('BASE_URL'):shutil.copyfile(d.value.path(),out/('inmb.'+ext))
    go('item/43217963');p.click('a[href="#research/43217963"]');p.fill('#workTitle','local-title');p.click('[data-action=newWork]')
    p.wait_for_selector('#workspace');assert p.input_value('#workPaper')=='43217963';p.select_option('#workPaper',index=1)
    p.fill('[data-work=f0]','local-notes-only')
    p.wait_for_selector('#saveStatus:has-text("已保存")')
    p.reload(wait_until='networkidle',timeout=50000)
    assert p.input_value('[data-work=f0]')=='local-notes-only' and p.input_value('#workPaper')
    with p.expect_download() as d:p.click('[data-action=downloadWork]')
    assert 'local-notes-only' in d.value.path().read_text()
    go('mine/backup')
    with p.expect_download() as d:p.click('[data-action=export]')
    path=d.value.path()
    body=json.loads(path.read_text())
    assert body['notes']['unit5_17']=='local-study-only' and len(body['work'])==1
    p.once('dialog',lambda d:d.accept());p.click('[data-action=clear]')
    p.wait_for_function("()=>!Object.keys(me.work).length")
    p.once('dialog',lambda d:d.accept());p.set_input_files('#backup',path)
    p.wait_for_function("()=>Object.keys(me.work).length===1")
    assert p.evaluate("me")==body
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    c.set_offline(True);p.reload(wait_until='domcontentloaded');p.wait_for_selector('[data-action=export]')
    go('item/unit5_17');assert p.input_value('#note')=='local-study-only'
    go('research');assert 'local-title' in p.inner_text('main')
    print('work, code, reload, import, offline OK')
    b.close()
