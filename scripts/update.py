"""原子合并多个公开源，更新失败只修改相应状态。"""
import argparse, hashlib, json, re, sys
from datetime import datetime, timedelta, timezone, date
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlsplit, urlunsplit

if __package__:
    from .collect import SOURCES, fetch, JOURNALS
else:
    from collect import SOURCES, fetch, JOURNALS

ROOT=Path(__file__).resolve().parents[1]
CN=timezone(timedelta(hours=8))
TAGS={
'首发价格':'首发|挂网|定价|drug pric', '医保准入':'目录|医保谈判|准入|reimbursement|access to',
'支付改革':r'\b(?:DRG|DIP)s?\b|病组|支付|按病种','集采':'集采|带量采购|集中采购','药品监管':'药品监管|GMP|GSP|网络销售|药品经营|审评|注册',
'儿童用药':'儿童|儿科|pediatric|paediatric|child|adolescent','罕见病':'罕见|rare disease|orphan|fabry|gaucher|duchenne|hemophilia',
'经济评价':r'cost.effect|economic evaluat|cost.util|pharmacoecon|qaly|budget impact|\bICERs?\b|药物经济',
'真实世界':'real.world|observational|claims data|真实世界|target trial','临床试验':'trial|phase [1-4i]|临床试验','企业披露':'announces|portfolio|earnings|financial results|conference|innovation day',
'肿瘤':'cancer|carcinoma|tumor|leukemia|lymphoma|myeloma|oncology|sarcoma|肿瘤|癌',
'糖尿病':'diabet','心血管':'cardio|stroke|heart failure|hypertension','感染':'infection|vaccine|hiv|influenza|covid',
'靶点与疗法':r'\b(BCMA|CAR.T|GLP.1|ADC|PD.L1|PD.1|EGFR|HER2|CD[0-9]+)\b|bispecific|gene therapy',
'并购与授权':r'\blicens(?:ing|e[ds]?)\b|acquisi|acquire|merger|\bdeal\b|partnership|buyout|\bbuys?\b|financing|raises|investment|funding|\bIPO\b',
'商业化':'commercial|sales|market|revenue|launch|competit|biosimilar|patent|financial results','模型':'markov|model|simulation|survival',
'综述':'review|meta.analysis','因果推断':'causal|emulat|difference.in.differences|propensity',
'队列研究':'cohort','回归分析':'regression','随机试验':'randomi[sz]ed',
}
FIXED={'recall':['药品监管','药品召回'],'ema':['药品监管'],'epar':['药品监管','欧洲审评'],'usapp':['上市与适应症'],'nice':['国际 HTA'],'fda':['上市与适应症'],'ct':['临床试验']}
def normalize(raw, source):
    code,kind,_,home,_=source
    row={k:' '.join(v.split()) if isinstance(v,str) else v for k,v in raw.items()}
    if any(not isinstance(v,(str,bool)) or len(str(v))>2200 for v in row.values()): raise ValueError('字段异常')
    url=urlsplit(row['url'])
    if url.scheme!='https' or url.netloc!=urlsplit(home).netloc or re.search(r'[\s<>"\\]',row['url']): raise ValueError('链接异常')
    if code=='recall':
        if (not re.fullmatch(r'[A-Z0-9-]{4,32}',row['number']) or
            row['url']!='https://api.fda.gov/drug/enforcement.json?search=recall_number:%22'+row['number']+'%22'):
            raise ValueError('召回编号和原文不符')
    elif code=='usapp':
        if not re.fullmatch(r'event=overview.process&ApplNo=[0-9]{6}',url.query) or not row['number'].endswith(url.query[-6:]):
            raise ValueError('申请号不匹配')
    else:
        row['url']=urlunsplit((url.scheme,url.netloc,url.path,'',''))
    if not 2<=len(row['title'])<=1200: raise ValueError('标题异常')
    if not re.fullmatch(r'\d{4}(-\d\d(-\d\d)?)?',row['date']): raise ValueError('日期异常')
    date.fromisoformat((row['date']+'-01-01')[:10])
    if code=='pm' and (not row.get('journal') or not row['id'].isdigit() or url.path!='/'+row['id']+'/'): raise ValueError('题录不匹配')
    row.setdefault('id',code+hashlib.sha256(row['url'].encode()).hexdigest()[:16])
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,72}',row['id']): raise ValueError('编号异常')
    text=' '.join(row.get(k,'') for k in ['title','condition','phase','study'])
    row.update(kind=kind,source=code,tags=list(dict.fromkeys(FIXED.get(code,[])+[label for label,r in TAGS.items() if re.search(r,text,re.I) and not (kind=='论文' and label in ('并购与授权','商业化'))])))
    return row

def keys(r):
    yield 'id:'+r['id']
    yield 'url:'+r['url'].rstrip('/')
    if r.get('doi'): yield 'doi:'+re.sub(r'^https?://(dx\.)?doi.org/','',r['doi'].casefold())
    if r.get('number') and r.get('source') in ['nhsa','nice'] and re.search(r'\d',r['number']):
        yield 'doc:'+r['source']+re.sub(r'\s','',r['number'])

def merge(old, batch, stamp):
    items={r['id']:r for r in old}
    ix={k:r['id'] for r in old for k in keys(r)}
    new=changes=0
    for r in batch:
        found=next((ix[k] for k in keys(r) if k in ix),None)
        if found:
            prev=items[found]
            if r['source']=='pm' and found!=r['id']: continue
            r={**r,'id':found,'added':prev['added']}
            versions=prev.get('versions',[])
            if {k:v for k,v in r.items() if k!='tags'}!={k:v for k,v in prev.items() if k not in ('versions','tags')}:
                changes+=1
                versions=[{'at':stamp,**{k:v for k,v in prev.items() if k not in ('versions','added','tags') and r.get(k)!=v}},*versions][:6]
            if versions:r['versions']=versions
        else:
            new+=1
            r={**r,'added':stamp}
        items[r['id']]=r
        for key in keys(r): ix[key]=r['id']
    return list(items.values()),new,changes

def top(items,day,limit=3):
    def value(x):
        age=(day-date.fromisoformat((x['date']+'-01-01')[:10])).days
        return (5 if '经济评价' in x['tags'] or '首发价格' in x['tags'] else 0) + min(4,len(x['tags']))*3 + (10 if x['source'] in ['nhsa','fda','press'] or x.get('study')=='原创候选' else 0) - max(age,0)*0.75
    selected=[]
    for kind in ('政策','行业','论文'):
        choices=(x for x in items if x['kind']==kind and x['date']<=day.isoformat() and x.get('study') not in ('其他','待核类型'))
        selected.extend(x['id'] for x in sorted(choices,key=value,reverse=True)[:limit])
    return selected

def refresh(db,groups,loader=fetch,now=None,sources=SOURCES):
    now=now or datetime.now(CN)
    stamp=now.isoformat(timespec='seconds')
    today=stamp[:10]
    db.update(schema=2,checked_at=stamp,journals=JOURNALS)
    status=db.setdefault('sources',{})
    items=db.setdefault('items',[])
    errors=[]
    for src in sources:
        code,kind,label,url,enabled=src
        info=status.setdefault(code,{})
        info.update(name=label,url=url,kind=kind,enabled=enabled)
        if not enabled or kind not in groups:continue
        info.update(attempt=stamp,new=0,revised=0)
        try:
            rows=[normalize(x,src) for x in loader(code,url)]
            if not rows or (info.get('received',0)>=10 and len(rows)<info['received']*.2): raise ValueError('列表结构变化')
            items,added,changed=merge(items,rows,stamp)
            info.update(lastPublication=max(x['date'] for x in rows),failures=0,success=stamp,new=added,revised=changed,received=len(rows),error='')
            print(code,len(rows),'new',added,'revised',changed)
        except Exception as e:
            reason='HTTP '+str(e.code) if isinstance(e,HTTPError) else '网络超时或连接失败' if isinstance(e,OSError) else '空响应或格式校验失败'
            info.update(error=reason,failures=info.get('failures',0)+1)
            errors.append(code)
            print('::warning::',code,reason,type(e).__name__)
    # Keep the newest records, plus cited records that anchor teaching and archive entries.
    fixed={'nh23718','nh23732','nh23720','nh23384','nh18970','nh21975','26994063','35017145','43217963','42816954','NCT08007818','43044617','26551272','22999130','27623463'}
    for x in items:
        if 'anitocabtagene-autoleucel' in x['url']:fixed.add(x['id'])
    items.sort(key=lambda x:x['date'],reverse=True)
    keep={r['id'] for src in status for r in [i for i in items if i['source']==src][:1500 if src=='pm' else 300]}
    archive=db.setdefault('archive',{})
    current=[x for x in items if status[x['source']].get('enabled')]
    if '归档' in groups or today not in archive:
        archive[today]={'at':stamp,'ids':top(current,now.date()),'weekly':now.weekday()==6,
                        'new':sum(1 for x in items if x['added'].startswith(today))}
    db['archive']={k:archive[k] for k in sorted(archive)[-180:]}
    if now.weekday()==6 and '归档' in groups:
        start=(now.date()-timedelta(days=6)).isoformat()
        week=[x for x in current if start<=x['date']<=today]
        db['archive'][today]['week']=top(week,now.date(),5)
    for v in db['archive'].values(): keep.update(v['ids']+v.get('week',[]))
    db['items']=[x for x in items if x['id'] in keep|fixed]
    db['today']=top(current,now.date())
    db['updated_at']=max([x.get('success','') for x in status.values()],default='')
    return errors

def atomic(path,data):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    tmp.replace(path)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('mode',nargs='?',default='all',choices=['all','policy','industry','papers','news','archive'])
    groups={'policy':['政策'],'industry':['行业'],'papers':['论文'],'news':['政策','行业'],'archive':['归档'],'all':['政策','行业','论文','归档']}[p.parse_args().mode]
    file=ROOT/'data/feed.json'
    db=json.loads(file.read_text('utf8')) if file.exists() else {}
    failed=refresh(db,groups)
    if not db['items']: raise SystemExit('没有可发布的快照')
    atomic(file,db)
    if '论文' in groups:
        state=db['sources']['pm']
        atomic(ROOT/'data/pubmed.json',dict(updated_at=state.get('success'),checked_at=state.get('attempt'),error=state.get('error'),items=[x for x in db['items'] if x['source']=='pm']))
    if failed:print('使用原快照:',*failed)
