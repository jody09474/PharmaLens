"""产生单文件离线版。只嵌入站点资源和公开快照。"""
import re,json,base64
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def single(out):
    html=(root/'index.html').read_text('utf8')
    src=json.loads((root/'data/feed.json').read_text('utf8'))
    safe=json.dumps(src,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    html=re.sub('<link rel="(apple-touch-icon|manifest|icon)"[^>]*>','',html)
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text('utf8')+'</style>')
    html=re.sub(r'<script type="application/json" id="fallback">.*?</script>','',html,flags=re.S)
    html=html.replace('<body>','<link rel="icon" href="data:,"><body>')
    html=html.replace("script-src 'self';","script-src 'self' 'unsafe-inline';")
    def embed(m):
        js=(root/m[1]).read_text('utf8')
        if m[1]=='modules.js':
            parts={f.stem[6:]:json.loads(f.read_text().strip()[1:-1]) for f in root.glob('volume[0-9]*.js')}
            js='window.fullVolumes='+json.dumps(parts,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')+';\n'+js
        if m[1]=='app.js':js='window.snapshot='+safe+';\n'+js
        return '<script>'+js+'</script>'
    html=re.sub(r'<script src="([a-z]+\.js)"></script>',embed,html)
    for f in ('icon.svg','cover.svg'):
        html=html.replace('src="'+f+'"','src="data:image/svg+xml;base64,'+base64.b64encode((root/f).read_bytes()).decode()+'"')
    out.write_text(html,encoding='utf8')
if __name__=='__main__':
    dest=root/'dist';dest.mkdir(exist_ok=True)
    single(dest/'PharmaLens.html')
