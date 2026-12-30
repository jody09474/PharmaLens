"""Verify the production response bytes independently of GitHub Actions."""
import json,time,concurrent.futures,urllib.request
from pathlib import Path
base='https://jody09474.github.io/PharmaLens/'
files=json.loads(Path('sw.js').read_text().split('const files=')[1].splitlines()[0])
files=[p[2:] for p in files if p!='./']+['sw.js','data/feed.json','data/pubmed.json']+[p.name for p in Path('.').glob('volume[0-9]*.js')]
def verify(f):
    body=Path(f).read_bytes()
    for attempt in range(3):
        try:
            with urllib.request.urlopen(base+f+'?build='+str(time.time_ns()),timeout=35) as response:
                raw=response.read()
                if raw==body:
                    print('OK',f,len(raw),flush=True)
                    return True
                print('Different',f,len(raw),len(body),flush=True)
        except OSError as e:print(f,str(e),flush=True)
        time.sleep(3*(1+attempt))
    return False
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    assert all(list(pool.map(verify,files)))
print('Verified',len(files),'published resources')
