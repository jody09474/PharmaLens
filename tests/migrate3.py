from browser import *
import zipfile, json
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    d=Path(td)/'PharmaLens'
    import subprocess,io
    with zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git','archive','--format=zip','cde67cf']))) as archive:archive.extractall(d)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=td)) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url='http://127.0.0.1:%d/PharmaLens/'%server.server_port
        b=pw.chromium.launch(executable_path=shutil.which("chromium"))
        c=b.new_context(viewport=dict(width=370,height=832),accept_downloads=True)
        p=c.new_page()
        p.on('pageerror',lambda e:print(e))
        p.goto(url+'#item/l0',wait_until='networkidle',timeout=60000)
        p.wait_for_selector('#answers')
        p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        p.click('[data-action=save]')
        p.fill('#note','migration-only')
        p.wait_for_selector('#noteState:has-text("已保存")')
        p.click('[data-action=answer][data-value=yes]')
        p.wait_for_function("""async()=>!!(await read("academy"))?.quiz?.l0""")
        p.evaluate('''async()=>{me.work.work100={date:cnDay(),title:'verification',fields:{f0:'test'},paper:''};me.quiz.exerciseunit5_17_0={streak:1,right:3,total:4,due:cnDay()};await write('academy',me)}''')
        old=p.evaluate('me')
        assert old['schema']==3
        print('Before update',p.evaluate('caches.keys()'))
        for name in ['*.js','*.css','index.html','data/feed.json']:
            for f in root.glob(name):shutil.copyfile(f,d/f.relative_to(root))
        p.evaluate("""async()=>{const reg=await navigator.serviceWorker.ready;let updated=new Promise(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(true),{once:true}));await reg.update();return await updated}""")
        print('New worker activated',p.evaluate('caches.keys()'))
        p.reload(wait_until='networkidle',timeout=60000)
        p.wait_for_selector('#mentor',state='attached')
        assert p.evaluate('editions.length>=44&&labs.length===52')
        assert p.evaluate('read("academy")')==old
        after=p.evaluate('me')
        assert all(after[k]==v for k,v in old.items() if k!='schema')
        assert p.input_value('#note')=='migration-only'
        p.goto(url+'#item/unit9_6')
        p.wait_for_selector('.lessonSection')
        c.set_offline(True)
        p.reload(wait_until='domcontentloaded')
        p.wait_for_selector('.lessonSection')
        assert p.locator('.problem').count()>=10
        print('Upgrade from cached 2.0, data and offline new study OK')
        b.close()
        server.shutdown()
