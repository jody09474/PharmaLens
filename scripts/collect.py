"""只获取公开题录和事实。网络和解析分开，未识别结构绝不当作成功。"""
import calendar
import json
import re
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from email.utils import parsedate_to_datetime
from html import unescape
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.error import HTTPError
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
SOURCES = json.loads((HERE/'sources.json').read_text())
JOURNALS = [line.split('|') for line in (HERE/'journals.txt').read_text().splitlines() if line]
ISSN = {s: name for name, alias, nums in JOURNALS for s in nums.split()}
ALIASES = {s.casefold():name for name, aliases, _ in JOURNALS for s in [name,*aliases.split(';')]}
CT = 'https://clinicaltrials.gov/api/v2/studies?query.intr=AREA%5BInterventionType%5DDRUG&sort=StudyFirstPostDate:desc&pageSize=15&fields=NCTId,BriefTitle,Phase,StudyFirstPostDate,StartDate,OverallStatus,LeadSponsorName,Condition'
NCBI = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
# 这些锚点保留人工核读过的文章和方法指南。用同一条 EFetch 核对元数据。
ANCHORS = ['42816954','43217963','26994063','35017145','26551272','22999130','27623463']
last_call = {}

def get(url):
    host = urlsplit(url).hostname
    for attempt in range(2):
        time.sleep(max(0,last_call.get(host,0) + (0.55 if host.startswith('eutils.') else 1.5) - time.monotonic()))
        last_call[host] = time.monotonic()
        try:
            with urlopen(Request(url,headers={'User-Agent':'PharmaLens/2.0 (educational metadata reader)'}),timeout=16) as r:
                if urlsplit(r.url).hostname != host or not r.url.startswith('https://'):
                    raise ValueError('站外重定向')
                body = r.read(6000001)
                if not body or len(body)>6000000:
                    raise ValueError('响应为空或过大')
                return body.decode('utf-8-sig')
        except HTTPError as e:
            if e.code < 500 or attempt or e.headers.get('Retry-After'):
                raise
        except OSError:
            if attempt: raise
        time.sleep(2)

def clean(s):
    return ' '.join(unescape(re.sub('<[^>]+>', ' ', s)).split())

def parse_nhsa(body, url, code):
    for row in re.findall(r'<li\b[^>]*>(.*?)</li>', body, re.S|re.I):
        link = re.search(r'href="(/art/(\d+)/(\d+)/(\d+)/art_\d+_(\d+)\.html)"[^>]*title="([^"]+)"',row)
        if not link: continue
        path,y,m,d,num,title=link.groups()
        cells=[clean(x) for x in re.findall(r'<span[^>]*>(.*?)</span>',row,re.S)]
        date=f'{y}-{int(m):02}-{int(d):02}'
        if not cells or date not in cells: raise ValueError('缺发布日期')
        doc=cells[-2] if len(cells)>=4 and cells[-2] not in ('-','无','—') else ''
        status = {'explain':'官方解读','nhnews':'动态消息'}.get(code,'征求意见' if '征求意见' in title else '正式发布')
        yield dict(id='nh'+num,title=clean(title),date=date,url=urljoin(url,path),number=doc,status=status)

def parse_tables(body,url,code):
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',body,re.I|re.S):
        cells = re.findall(r'<td\b[^>]*>(.*?)</td>', row,re.I|re.S)
        if len(cells)<3: continue
        a = re.search(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>',cells[0],re.S)
        if not a: continue
        dest,title = urljoin(url,a[1]), clean(a[2])
        if code == 'nice':
            if not re.fullmatch('TA[0-9]+',clean(cells[1])): continue
            dates=re.findall(r'date[Tt]ime="(\d{4}-\d\d-\d\d)',row)
            yield dict(id='uk'+clean(cells[1]),title=title,date=dates[0],updated=dates[-1],
                       url=dest,number=clean(cells[1]),status='英国技术评估指南')
        else:
            if '/drugs/' not in dest: continue
            date=datetime.strptime(clean(cells[2]),'%m/%d/%Y').date().isoformat()
            match=re.search(r'On ([A-Za-z]+ \d{1,2}, \d{4})',clean(cells[1]))
            event=datetime.strptime(match[1],'%B %d, %Y').date().isoformat() if match else ''
            yield dict(title=title,date=date,event=event,url=dest,status='监管公告')

def parse_trials(body):
    for obj in json.loads(body)['studies']:
        p=obj['protocolSection']
        n=p['identificationModule']
        s=p['statusModule']
        start=s.get('startDateStruct',{})
        yield dict(id=n['nctId'], title=n['briefTitle'],date=s['studyFirstPostDateStruct']['date'],
                   event=start.get('date',''),status=s.get('overallStatus',''),phase=' / '.join(p.get('designModule',{}).get('phases',[])),
                   sponsor=p.get('sponsorCollaboratorsModule',{}).get('leadSponsor',{}).get('name',''),
                   condition=' / '.join(p.get('conditionsModule',{}).get('conditions',[]))[:400],
                   url='https://clinicaltrials.gov/study/'+n['nctId'])

US_API='https://api.fda.gov/drug/drugsfda.json?search=submissions.submission_type:ORIG+AND+submissions.submission_status:AP&sort=submissions.submission_status_date:desc&limit=100'
def parse_approvals(body):
    """The API sorts by any submission. Check status and type on the same original submission."""
    doc=json.loads(body)
    for x in doc['results']:
        app=x['application_number']
        match=re.fullmatch(r'(ANDA|NDA|BLA)([0-9]{6})',app)
        if not match or not x.get('products'):continue
        dates=sorted(s['submission_status_date'] for s in x['submissions']
                     if s.get('submission_type')=='ORIG' and s.get('submission_status')=='AP' and s.get('submission_status_date'))
        if not dates:continue
        event=datetime.strptime(dates[0],'%Y%m%d').date().isoformat()
        brand=x['products'][0].get('brand_name')
        if not brand:continue
        kind={'ANDA':'简略新药申请','NDA':'新药申请','BLA':'生物制品许可申请'}[match[1]]
        yield dict(id='usapp'+app,title=f'{brand} · 美国{kind}批准记录（{app}）',date=event,event=event,
                   url='https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo='+match[2],
                   sponsor=x.get('sponsor_name',''),number=app,status='原始申请获批记录',updated=doc['meta']['last_updated'])

def parse_feed(body,code="dive"):
    for x in ET.fromstring(body).findall('./channel/item'):
        link=x.findtext('link').split('?')[0]
        if code=='press' and link.startswith('http://www.fda.gov/'):
            link='https://'+link[7:]
        yield dict(title=x.findtext('title'),date=parsedate_to_datetime(x.findtext('pubDate')).date().isoformat(),
                   status={'ema':'EMA 新闻发布','epar':'公开评估或审评意见 · 需另核欧盟授权状态','press':'监管新闻','dive':'媒体报道 · 待核原始公告'}.get(code,'企业公告 · 待核监管披露'),url=link)

def pubdate(el):
    if el is None: return ''
    year=el.findtext('Year','')
    month=el.findtext('Month','')
    if not month.isdigit():
        month=str(list(calendar.month_abbr).index(month)) if month and month in calendar.month_abbr else ''
    day=el.findtext('Day','')
    return year + (f'-{int(month):02}' + (f'-{int(day):02}' if day.isdigit() else '') if month else '')

def parse_pm(body):
    for article in ET.fromstring(body).findall('PubmedArticle'):
        uid=article.findtext('MedlineCitation/PMID')
        a=article.find('MedlineCitation/Article')
        ids={el.get('IdType'):el.text for el in article.findall('PubmedData/ArticleIdList/ArticleId')}
        issn=a.findtext('Journal/ISSN','')
        short=a.findtext('Journal/ISOAbbreviation','')
        name=ISSN.get(issn)
        # a wrong ISSN cannot match on a substring in the journal title
        if (not name or ALIASES.get(short.casefold(),name)!=name) and uid not in ANCHORS: continue
        title=''.join(a.find('ArticleTitle').itertext())
        authors=[' '.join([x.findtext('LastName',x.findtext('CollectiveName','')),x.findtext('Initials','')]).strip()
                 for x in a.findall('AuthorList/Author')]
        kinds=[node.text for node in a.findall('PublicationTypeList/PublicationType') if node.text]
        if any(k in kinds for k in ('Retracted Publication','Retraction of Publication','Published Erratum')): continue
        issue=pubdate(a.find('Journal/JournalIssue/PubDate'))
        date=pubdate(a.find('ArticleDate')) or issue or pubdate(article.find(".//PubMedPubDate[@PubStatus='pubmed']"))
        if uid in ('26994063','42816954') or re.search(r'tutorial|primer|how to ',title,re.I): study='经典方法'
        elif uid=='35017145' or re.search(r'guideline|checklist|recommendations|consensus',title+' '+' '.join(kinds),re.I): study='指南'
        elif re.search(r'review|meta.analysis',title+' '+' '.join(kinds),re.I): study='综述'
        elif re.search('Comment|Letter|Editorial|News|Biography|Interview|Viewpoint|Perspective|Correction', ' '.join(kinds)): study='其他'
        elif re.search(r'trial|analysis|analyses|cohort|study|effectiveness|evaluation|modelling|modeling|association|survey|cross-sectional|regression|data from|estimat|simulation|impact of|prevalence',title+' '+' '.join(kinds),re.I): study='原创候选'
        else: study='待核类型'
        yield dict(id=uid,title=title,doi=ids.get('doi',''),authors=', '.join(authors[:10])+(' 等' if len(authors)>10 else ''),
                   journal=name or a.findtext('Journal/Title'),issn=issn,alias=short,date=date,issue=issue,study=study,
                   pmc=ids.get('pmc',''),abstract=a.find('Abstract/AbstractText') is not None,url=f'https://pubmed.ncbi.nlm.nih.gov/{uid}/')

def pubmed(extra=()):
    journals=' OR '.join(nums.split()[0]+'[issn]' for _,_,nums in JOURNALS)
    topic='cost effectiveness OR health economics OR economic evaluation OR drug pricing OR reimbursement OR rare disease OR pediatric OR real world evidence OR drug access OR QALY OR cost utility OR health technology assessment OR budget impact'
    q={'db':'pubmed','term':f'({journals}) AND ({topic})','sort':'pub date','retmode':'json','retmax':90,'tool':'pharmalens'}
    result=json.loads(get(NCBI+'esearch.fcgi?'+urlencode(q)))['esearchresult']
    uids=result['idlist']
    if not uids or not all(re.fullmatch(r'[0-9]+',u) for u in uids) or result.get('errorlist',{}).get('fieldsnotfound'): raise ValueError('无有效检索结果')
    all_ids=list(dict.fromkeys([*uids,*ANCHORS,*extra]))
    rows=[]
    for i in range(0,len(all_ids),60):
        wanted=all_ids[i:i+60]
        body=get(NCBI+'efetch.fcgi?db=pubmed&retmode=xml&tool=pharmalens&id='+','.join(wanted))
        returned={e.text for e in ET.fromstring(body).findall('PubmedArticle/MedlineCitation/PMID')}
        if set(wanted)!=returned: raise ValueError('返回题录不完整或编号不匹配')
        rows+=list(parse_pm(body))
    if len(set(uids)&{r['id'] for r in rows}) < min(10,len(uids)): raise ValueError('期刊匹配异常')
    return rows

def fetch(code,url):
    if code=='recall': return list(parse_recall(get(url)))
    if code=='pm': return pubmed()
    if code=='usapp': return sorted(parse_approvals(get(US_API)),key=lambda r:r['event'],reverse=True)[:18]
    body=get(CT if code=='ct' else url)
    if code=='ct': return list(parse_trials(body))
    if code in ('ema','epar'): return list(parse_feed(body,code))
    if code in ('press','dive','lilly','biogen'):
        return [x for x in parse_feed(body,code) if not re.search('human resources|personnel|dividend|to (participate|present) (in|at) .{0,60}conference',x['title'],re.I)]
    if code in ('fda','nice'): return list(parse_tables(body,url,code))[:24]
    return list(parse_nhsa(body,url,code))

def parse_recall(body):
    """One row per recall number. A single event may cover several distinct products."""
    data = json.loads(body)
    for r in data['results']:
        number = r['recall_number']
        if not re.fullmatch(r'[A-Z0-9-]{4,32}',number):
            raise ValueError('召回编号格式变化')
        def iso(k):
            return datetime.strptime(r[k],'%Y%m%d').date().isoformat()
        product=clean(r['product_description'])
        if not product:
            raise ValueError('产品描述为空')
        yield dict(id='fdaRecall'+number,number=number,date=iso('report_date'),
                   event=iso('recall_initiation_date'),updated=data['meta']['last_updated'],
                   title=number+' · '+product[:230],sponsor=r['recalling_firm'],
                   status=r['classification']+' · '+r['status'],detail=r['reason_for_recall'][:1200],
                   url='https://api.fda.gov/drug/enforcement.json?search=recall_number:%22'+number+'%22')
