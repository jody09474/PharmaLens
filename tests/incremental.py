"""Upgrade cached 3.0, retain private state, redownload only saved-and-changed bundles."""
from browser import *
import zipfile,subprocess,io
def verify_update(base,mod,old,new):
    with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
        d=Path(temp)/'PharmaLens'
        with zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git','archive','--format=zip',base]))) as z:z.extractall(d)
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=temp)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            url='http://127.0.0.1:%d/PharmaLens/'%server.server_port
            b=pw.chromium.launch(executable_path=shutil.which('chromium'))
            c=b.new_context(viewport=dict(width=375,height=830))
            p=c.new_page();p.set_default_timeout(25000)
            fetched=[];errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(url+'#item/unit'+old,wait_until='networkidle')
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
            p.wait_for_function("async m=>!!await (await caches.open(volCache)).match(volURL(m))",arg=mod)
            assert p.evaluate('me')==before
            assert fetched==[f'volume{mod}.js'],fetched
            assert p.evaluate('async()=>!!await (await caches.open(volCache)).match(volURL(2))')
            c.set_offline(True)
            p.goto(url+'#item/unit'+new);p.reload(wait_until='domcontentloaded');p.wait_for_selector('#reader')
            p.goto(url+'#item/unit'+old);p.wait_for_selector('#reader')
            assert p.input_value('#note')=='migration-test'
            assert not errors,errors
            print(base,f'Cached 3.0 updated, unchanged volume 2 retained, only volume {mod} fetched. Offline new lesson, private data and grades OK')
            b.close();server.shutdown()

verify_update('c4d4316',7,'7_8','7_10')
verify_update('7f28ca0',9,'9_6','9_5')
verify_update('7f08dd1',6,'6_15','6_17')
verify_update('3cf1007',6,'6_17','6_19')
verify_update('fa47179',8,'8_10','8_14')
