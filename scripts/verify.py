"""GitHub Pages 发布后检查网站和当前构建的时间戳。"""
import json,sys,time
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlsplit

def verify(base,stamp,attempts=8):
    if urlsplit(base).scheme!='https': raise ValueError('需要 HTTPS')
    base=base.rstrip('/')+'/'
    for i in range(attempts):
        try:
            key='?v='+str(int(time.time()))
            with urlopen(base+key,timeout=12) as f: html=f.read().decode()
            with urlopen(base+'data/feed.json'+key,timeout=12) as f: data=json.load(f)
            with urlopen(base+'app.js'+key,timeout=12) as f: app=f.read().decode()
            if 'PharmaLens' in html and 'app.js' in html and 'function draw(' in app and stamp==data['checked_at'] and data['items']:
                print('Verified',stamp,len(data['items']));return
        except (ValueError,OSError,KeyError) as e: print(type(e).__name__)
        if i+1<attempts:time.sleep(12)
    raise SystemExit('线上页面或数据版本尚未匹配')
if __name__=='__main__':verify(sys.argv[1],sys.argv[2])
