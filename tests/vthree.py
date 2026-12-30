"""Private-profile 3.0 regression. Run in the project root with Playwright and Chromium."""
from browser import *
import json,time,statistics
with site() as url,sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    c=b.new_context(viewport=dict(width=390,height=832),accept_downloads=True)
    p=c.new_page()
    errors=[];posts=[];loads=[]
    p.set_default_timeout(18000)
    p.on('pageerror',lambda e:(errors.append(str(e)),print('JS',e)))
    p.on('request',lambda r:posts.append(r.url) if r.method!='GET' or 'private-sample' in r.url else None)
    start=time.monotonic()
    p.goto(url,wait_until='domcontentloaded',timeout=60000)
    p.wait_for_selector('.hero',timeout=60000)
    print('Home ready (seconds)',round(time.monotonic()-start,2),p.evaluate('[editions.length,questions.length,labs.length,formulas.length,closeReads.length]'))
    assert p.evaluate("editions.length>=44 && !editions.some(x=>x.body) && me.schema===4")
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    def go(path):
        start=time.monotonic()
        p.evaluate("s=>location.hash=s",path)
        p.wait_for_function("""s=>route===s.split('/')[0] && id===(s.split('/')[1]||'') && !document.querySelector('#pendingCourse,#awaitQuiz')""",arg=path)
        if path.startswith('item/unit'):
            p.wait_for_selector('#reader');loads.append(time.monotonic()-start)
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(path,p.evaluate('[innerWidth,document.documentElement.scrollWidth]'))
    for width in [320,375,390,430,768,1024,1280,1440]:
        p.set_viewport_size(dict(width=width,height=812))
        for path in ['home','path','item/unit1_1','lab/28','papers/43210539','formula/13','project','project/model','diagnose','mine/backup','offline']:
            go(path)
    print('8 sizes OK. first course seconds',round(loads[0],3),'warm median seconds',round(statistics.median(loads[1:]),3),'heap bytes',p.evaluate('performance.memory?.usedJSHeapSize'))
    p.set_viewport_size(dict(width=375,height=800))
    go('item/unit1_1')
    p.locator('[data-action=font]').click()
    p.locator('[data-action=leading]').click()
    p.locator('[data-action=focus]').click()
    assert p.evaluate("document.body.classList.contains('concentrate')")
    p.locator('[data-action=focus]').click()
    p.locator('[data-action=highlight]').first.click()
    p.locator('[data-action=source]').first.click()
    p.wait_for_selector('#popup[open]');p.click('[data-action=dismiss]')
    p.evaluate("scrollTo(0,1175)");p.wait_for_timeout(380)
    go('prep/1/unit1_1');go('item/unit1_1')
    assert abs(p.evaluate('scrollY')-1175)<8,p.evaluate('scrollY')
    assert p.locator('.important').count()==1
    p.evaluate("""()=>{const q=byQuestion.exerciseunit1_1_2
        const b=document.querySelector('[data-key="'+q.key+'"]')
        b.querySelector('input').click();b.querySelector('button').click()}""")
    assert p.locator('[data-result=err]').count()==1
    assert '漏选' in p.inner_text('.problem[data-result=err]')
    p.fill('[data-reason]','private-sample')
    p.click('[data-action=explainExercise]')
    assert 'private-sample' not in p.input_value('#exercisePrompt')
    assert p.evaluate('byQuestion.exerciseunit1_1_2.question') in p.input_value('#exercisePrompt')
    p.click('[data-action=dismiss]')
    p.evaluate("""()=>{const blocks=[...document.querySelectorAll('.problem')].filter(d=>byQuestion[d.dataset.key].type==='N')
       blocks.forEach((el,i)=>{const q=byQuestion[el.dataset.key];el.querySelector('input').value=q.value
       const u=el.querySelector('select');u.value=i?q.unit:[...u.options].find(o=>o.value&&o.value!==q.unit).value;el.querySelector('button').click()})}""")
    assert p.locator('.problem[data-result=ok]').count()==2
    assert p.locator('.problem[data-result=err]').count()==2
    assert p.evaluate('Object.values(me.mistakes).includes("单位错误")')
    go('practice/timed');p.wait_for_selector('#remaining')
    p.click('[data-action=finish]');assert '已交卷' in p.inner_text('#testEnd')
    go('lab/28')
    p.click('#experiment summary')
    old=p.inner_text('#output')
    p.locator('#dial').fill('9')
    assert old!=p.inner_text('#output')
    with p.expect_download() as f:p.click('[data-action=exportLab]')
    assert '教学' in f.value.path().read_text()
    go('project')
    assert '-8.6265' in p.inner_text('#oopResult')
    p.select_option('#oopTo','2022')
    assert '-9.1723' in p.inner_text('#oopResult')
    p.fill('#projectAnswer','-8.63');p.click('[data-action=projectCheck]')
    assert '一致' in p.inner_text('#projectFeedback')
    go('project/model')
    assert '4,511.34' in p.inner_text('#caseResults')
    p.locator('#modelCase input').first.fill('0.2')
    assert '无定义' in p.inner_text('#caseResults')
    with p.expect_download() as f:p.click('[data-action=cohortExport]')
    lines=f.value.path().read_text().splitlines()
    assert len(lines)==21 and 'teaching,0.2,' in lines[1]
    p.locator('#modelCase input').first.fill('2')
    assert '须在' in p.inner_text('#caseResults')
    p.click('[data-action=reset]')
    with p.expect_download() as f:p.click('[data-action=cohortPython]')
    assert 'def trace' in f.value.path().read_text()
    go('diagnose');assert p.locator('#selfCheck select').count()==13
    p.locator('#selfCheck select').first.select_option(index=1);p.click('[data-action=scoreSelf]')
    assert p.locator('a[href="#item/unit1_1"]').count()>=1
    go('mine/plan');p.click('[data-action=budget][data-value="5"]');go('home')
    assert p.locator('.task').count()==1
    print('Reading, resumption, scoring, timer, slider, project, self check and budgets OK')
    go('offline')
    p.click('[data-action=cacheVol][data-value=all]')
    p.wait_for_function("()=>[...document.querySelectorAll('[id^=saved]')].filter(k=>k.textContent==='已下载').length===10",timeout=90000)
    c.set_offline(True)
    go('item/unit5_17');p.reload(wait_until='domcontentloaded');p.wait_for_selector('#reader')
    p.fill('#note','private-sample');p.wait_for_selector('#noteState:has-text("已保存")')
    go('practice/mix');assert p.locator('.problem').count()==10
    go('mine/backup')
    with p.expect_download() as f:p.click('[data-action=export]')
    saved=json.loads(f.value.path().read_text())
    assert saved['notes']['unit5_17']=='private-sample'
    p.check('#combine')
    p.once('dialog',lambda d:d.accept())
    p.set_input_files('#backup',f.value.path());p.wait_for_selector('#toast:has-text("恢复")')
    assert p.evaluate('me')==saved
    go('offline');p.click('[data-action=deleteVol][data-value="5"]')
    p.wait_for_function("()=>document.querySelector('#saved5').textContent==='未下载'")
    assert p.evaluate('me.notes.unit5_17')=='private-sample'
    c.set_offline(False)
    go('home');p.reload(wait_until='networkidle',timeout=60000)
    assert p.evaluate("me.minutes===5 && me.mistakes.exerciseunit1_1_2==='private-sample'")
    assert not posts and not errors,(posts,errors)
    print('Offline modules and quiz, save, merge, cache removal, reconnect, GET only OK')
    b.close()
