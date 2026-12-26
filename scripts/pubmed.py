"""Fetch PubMed metadata. Fail closed if any summary is missing or mismatched."""
import json
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

FILE = Path(__file__).resolve().parents[1] / 'data' / 'pubmed.json'
JOURNALS = (
    "Value Health", "Pharmacoeconomics", "Pharmacoecon Open", "Health Econ",
    "J Health Econ", "Eur J Health Econ", "Am J Health Econ", "Med Decis Making",
    "Health Aff (Millwood)", "Health Policy Plan", "Health Serv Res",
    "Soc Sci Med", "Int J Health Policy Manag", "J Am Med Inform Assoc",
    "N Engl J Med", "Lancet", "JAMA", "BMJ", "JAMA Netw Open", "JAMA Intern Med",
    "Lancet Public Health", "Lancet Glob Health", "Lancet Planet Health",
)
TERMS = (
    "cost-effectiveness", "cost-utility", "budget impact", "pharmacoeconomic*",
    "economic evaluation", "quality-adjusted life", "drug pricing", "drug prices",
    "health technology assessment", "drug reimbursement", "real-world evidence",
    "orphan drugs", "rare diseases", "pediatric drugs", "discrete event simulation",
    "Markov model", "partitioned survival", "microsimulation", "causal inference",
)
QUERY = '(' + ' OR '.join(f'"{j}"[jour]' for j in JOURNALS) + ') AND (' + (
    ' OR '.join(f'"{t}"[tiab]' for t in TERMS)
) + ') NOT (review[pt] OR meta-analysis[pt] OR editorial[pt] OR comment[pt] OR letter[pt])'


def api(endpoint, **params):
    url = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/' + endpoint + '.fcgi?'
    url += urlencode(dict(db='pubmed', retmode='json', tool='PharmaLens', **params))
    for attempt in range(3):
        time.sleep((0.5, 3, 8)[attempt])
        try:
            with urlopen(Request(url, headers={'User-Agent': 'PharmaLens/1.0'}), timeout=25) as response:
                return json.load(response)
        except (ValueError, OSError):
            if attempt == 2:
                raise


def fetch(get=api):
    search = get('esearch', term=QUERY, sort='pub_date', retmax=60,
                 datetype='edat', reldate=90)['esearchresult']
    ids = search['idlist']
    if not ids or search.get('errorlist', {}).get('fieldsnotfound') or not all(re.fullmatch('[0-9]+', i) for i in ids):
        raise ValueError("Invalid or empty PubMed result")
    result = get('esummary', id=','.join(ids))['result']
    rows = []
    for pmid in ids:
        article = result[pmid]
        if article['uid'] != pmid or not article['title'].strip():
            raise ValueError('Invalid PubMed article')
        doi = next((i['value'] for i in article.get('articleids', []) if i['idtype'] == 'doi'), '')
        names = [a['name'] for a in article.get('authors', [])[:3]]
        rows.append(dict(id=pmid, title=article['title'], doi=doi, authors=', '.join(names),
                         date=article.get('pubdate', ''), journal=article.get('fulljournalname') or article['source'],
                         url=f'https://pubmed.ncbi.nlm.nih.gov/{pmid}/'))
    return rows


def refresh(path=FILE, get=api):
    data = json.loads(path.read_text(encoding='utf8'))
    stamp = datetime.now(timezone(timedelta(hours=8))).isoformat(timespec='seconds')
    data['checked_at'] = stamp
    try:
        articles = fetch(get)
        merged = {}
        for entry in articles + data['items']:
            merged.setdefault(entry['id'], entry)
        data.update(items=list(merged.values())[:1500], updated_at=stamp, error=None)
    except Exception as exc:
        data['error'] = f'PubMed 更新失败（{type(exc).__name__}），已保留原有记录。'
        print(data['error'])
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    tmp.replace(path)
    return not data['error']


if __name__ == '__main__':
    raise SystemExit(0 if refresh() else 1)
