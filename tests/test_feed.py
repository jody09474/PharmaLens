from scripts.update import *
from scripts.collect import parse_tables,parse_pm,parse_nhsa,parse_feed,parse_trials,ALIASES
import unittest
from copy import deepcopy

class TestFeed(unittest.TestCase):
    def setUp(self):
        self.src=SOURCES[0]
        self.time=datetime(2026,8,9,8,tzinfo=CN)
        self.row=dict(id='n123',title='通知',date='2026-08-08',number='发〔2026〕1号',url=self.src[3])
        self.db={}
        self.runFeed([self.row])
    def runFeed(self,rows):
        def load(*_):
            if isinstance(rows,Exception): raise rows
            return rows
        self.time+=timedelta(hours=1)
        return refresh(self.db,['政策','归档'],load,self.time,[self.src])
    def test_failure_and_recovery(self):
        state=self.db['sources']['nhsa']
        for fail in [TimeoutError(),[],[{}],[dict(self.row,url='javascript:alert(0)')],[dict(self.row,date='2025-02-31')]]:
            old=deepcopy(self.db)
            self.assertEqual(self.runFeed(fail),['nhsa'])
            self.assertEqual(self.db['items'],old['items'])
            self.assertEqual(self.db['updated_at'],old['updated_at'])
            self.assertTrue(state['error'])
            self.assertEqual(state['failures'],old['sources']['nhsa']['failures']+1)
            self.assertEqual(state['lastPublication'],'2026-08-08')
            self.assertGreater(state['attempt'],state['success'])
        self.assertFalse(self.runFeed([self.row]))
        self.assertEqual(state['new'],0)
        self.assertFalse(state['error'])
        self.assertEqual(state['failures'],0)
        self.assertEqual(state['success'],state['attempt'])
    def test_revisions(self):
        self.runFeed([dict(self.row,id='n456',url=self.src[3]+'2',title='修订')])
        self.assertEqual(len(self.db['items']),1)
        self.assertEqual(self.db['items'][0]['versions'][0]['title'],'通知')
        self.assertTrue(self.db['archive']['2026-08-09']['weekly'])
    def test_url_doi(self):
        self.runFeed([dict(self.row,id='n44',number='',url=self.src[3]+'?utm=test',doi='10.4/Title')])
        self.runFeed([dict(self.row,id='n55',number='',url=self.src[3]+'5',doi='10.4/title')])
        self.assertEqual(len(self.db['items']),1)
    def test_nice(self):
        t='<tr><td><a href="/guidance/ta1">Test</a></td><td>TA1</td><td><time dateTime="2026-01-04T00:00:00"></time></td></tr>'
        self.assertEqual(next(parse_tables(t,SOURCES[3][3],'nice'))['date'],'2026-01-04')
    def test_fda(self):
        t='<tr><td><a href="/drugs/test">Test</a></td><td>On December 1, 2025, announcement</td><td>12/02/2025</td></tr>'
        row=next(parse_tables(t,SOURCES[4][3],'fda'))
        self.assertEqual((row['event'],row['date']),('2025-12-01','2025-12-02'))
    def test_issn(self):
        self.assertEqual(len(JOURNALS),23)
        self.assertNotEqual(ALIASES['jama'],ALIASES['jama intern med'])
        xml='<set><PubmedArticle><MedlineCitation><PMID>123</PMID><Article><Journal><ISSN>0098-7484</ISSN><ISOAbbreviation>JAMA Intern Med</ISOAbbreviation></Journal></Article></MedlineCitation></PubmedArticle></set>'
        self.assertFalse(list(parse_pm(xml)))
    def test_approval_dates(self):
        from scripts.collect import parse_approvals
        record={'products':[{'brand_name':'TEST'}],'application_number':'NDA000001','submissions':[
          {'submission_type':'ORIG','submission_status':'AP','submission_status_date':'20210205'},
          {'submission_type':'SUPPL','submission_status':'AP','submission_status_date':'20261213'}]}
        source=next(x for x in SOURCES if x[0]=='usapp')
        d={'results':[record],'meta':{'last_updated':'2026-12-22'}}
        a=normalize(next(parse_approvals(json.dumps(d))),source)
        self.assertEqual(a['event'],'2021-02-05')
        self.assertTrue(a['url'].endswith('ApplNo=000001'))
        record['submissions'][0]['submission_status']='TA'
        self.assertEqual(list(parse_approvals(json.dumps(d))),[])
    def test_press(self):
        body='<rss><channel><item><title>Official notice</title><link>http://www.fda.gov/news-events/x</link><pubDate>Fri, 18 Dec 2026 17:34:36 EST</pubDate></item></channel></rss>'
        x=next(parse_feed(body,'press'))
        self.assertEqual((x['url'],x['date']),('https://www.fda.gov/news-events/x','2026-12-18'))
    def test_ema_status_and_origin(self):
        for code in ('ema','epar'):
            src=next(x for x in SOURCES if x[0]==code)
            xml='<rss><channel><item><title>Test Opinion</title><pubDate>Fri, 11 Dec 2026 12:00:00 +0100</pubDate><link>https://www.ema.europa.eu/en/test</link></item></channel></rss>'
            record=next(parse_feed(xml,code))
            row=normalize(record,src)
            self.assertTrue(row['id'].startswith(code))
            self.assertEqual(row['date'],'2026-12-11')
            if code=='epar':self.assertIn('需另核',row['status'])
            with self.assertRaises(ValueError):
                normalize(dict(record,url='https://unrelated.invalid/'),src)
    def test_disabled_source(self):
        self.assertEqual(refresh(self.db,['政策'],lambda *_:self.fail('disabled source'),self.time,[[*self.src[:4],False]]),[])
        self.assertFalse(self.db['sources']['nhsa']['enabled'])
    def test_data(self):
        d=json.loads((ROOT/'data/feed.json').read_text())
        self.assertEqual(set(x['kind'] for x in d['items']),{'政策','行业','论文'})
        ids=set()
        for r in d['items']:
            self.assertTrue(r['url'].startswith('https://'))
            self.assertNotIn(r['id'],ids)
            self.assertNotIn('notes',r)
            ids.add(r['id'])
        self.assertTrue(set(d['today'])<=ids)

class RecallFeed(unittest.TestCase):
    def test_recall_numbers_are_distinct_and_recoverable(self):
        from scripts.collect import parse_recall
        src=next(s for s in SOURCES if s[0]=='recall')
        r=dict(report_date='20260506',recall_initiation_date='20260304',recalling_firm='Example',
               classification='Class II',status='Ongoing',product_description='Test item',reason_for_recall='Example')
        data={'meta':{'last_updated':'2026-05-07'},'results':[dict(r,recall_number=n) for n in ['D-0001-2026','D-0002-2026']]}
        x,y=[normalize(t,src) for t in parse_recall(json.dumps(data))]
        self.assertEqual((x['date'],x['event']),('2026-05-06','2026-03-04'))
        self.assertNotEqual(x['url'],y['url'])
        self.assertFalse(set(keys(x))&set(keys(y)))
        with self.assertRaises(ValueError):normalize(dict(x,url=y['url']),src)
        with self.assertRaises(ValueError):normalize(dict(x,url=x['url']+'&limit=1'),src)
