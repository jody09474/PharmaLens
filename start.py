"""仅在自己的电脑启动网页，无需安装第三方包。"""
import webbrowser,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
def serve():
    handler=partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).parent.resolve()))
    with ThreadingHTTPServer(('127.0.0.1',8765),handler) as server:
        url='http://127.0.0.1:8765/'
        print('PharmaLens',url,'按 Ctrl+C 退出')
        threading.Timer(.6,webbrowser.open,args=[url]).start()
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':serve()
