"""Upgrade cached 3.0, retain private state, redownload only saved-and-changed bundles."""
from browser import *
import zipfile,subprocess,io
with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
    d=Path(temp)/'PharmaLens'
    with zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git','archive','--format=zip','c4d4316']))) as z:z.extractall(d)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=temp)) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url='http://127.0.0.1:%d/PharmaLens/'%server.server_port
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        c=b.new_context(viewport=dict(width=375,height=830))
        p=c.new_page();p.set_default_timeout(25000)
        fetched=[];errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#item/unit7_8',wait_until='networkidle')
        p.wait_for_selector('#reader')
        p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        p.fill('#note','migration-test')
        p.wait_for_selector('#noteState:has-text("已保存")')
        p.click('.problem button[data-value="1"]')
        p.evaluate("()=>ensureModule(2)")
        p.goto(url+'#home');p.wait_for_selector('.hero')
        before=p.evaluate('me')
        p.on('request',lambda r:fetched.append(r.url.split('/')[-1].split('?')[0]) if '/volume' in r.url else None)
        for name in ['*.js','*.css','index.html','data/feed.json']:
            for f in root.glob(name):shutil.copyfile(f,d/f.relative_to(root))
        p.evaluate("""async()=>{const reg=await navigator.serviceWorker.ready;let done=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));await reg.update();return await done}""")
        p.reload(wait_until='networkidle')
        p.wait_for_function("async()=>!!await (await caches.open(volCache)).match(volURL(7))")
        assert p.evaluate('me')==before
        assert fetched==['volume7.js'],fetched
        assert p.evaluate('async()=>!!await (await caches.open(volCache)).match(volURL(2))')
        c.set_offline(True)
        p.goto(url+'#item/unit7_10');p.reload(wait_until='domcontentloaded');p.wait_for_selector('#reader')
        p.goto(url+'#item/unit7_8');p.wait_for_selector('#reader')
        assert p.input_value('#note')=='migration-test'
        assert not errors,errors
        print('Cached 3.0 updated, unchanged volume 2 retained, only volume 7 fetched. Offline new lesson, private data and grades OK')
        b.close();server.shutdown()
