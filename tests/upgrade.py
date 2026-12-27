from browser import *
import json
with site() as url,sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    t=b.new_page()
    t.goto(url+'icon.svg')
    original=dict(schema=2,marks=['l0'],notes={'l0':'old-local-only'},log=[['2026-12-01','l0','阅读']],quiz={'l0':dict(total=2,streak=1,right=1,due='2026-12-02')},plan=[12,14,18,45],links={'t1':['43217963']},journals=None,theme='light')
    t.evaluate("""x=>new Promise((resolve,reject)=>{
     let r=indexedDB.open('pharmalens',2)
     r.onupgradeneeded=()=>{r.result.createObjectStore('papers',{keyPath:'id'});r.result.createObjectStore('local')}
     r.onsuccess=()=>{let tx=r.result.transaction('local','readwrite');tx.objectStore('local').put(x,'user')
     tx.oncomplete=()=>{r.result.close();resolve(true)}}
    })""",original)
    t.goto(url+'#mine/backup',wait_until='networkidle')
    assert t.evaluate('me.minutes===44&&me.notes.l0==="old-local-only"&&me.quiz.l0.total===2&&me.links.t1.length===1')
    with t.expect_download() as file:t.click('[data-action=original]')
    assert json.loads(file.value.path().read_text())==original
    t.evaluate("me.notes.l0='edited';persist()")
    t.reload(wait_until='networkidle')
    assert t.evaluate('me.notes.l0')=='edited'
    assert t.evaluate("read('beforeUpgrade')")==original
    print('v2 migration, original download, reload OK')
    b.close()
