import json
import tempfile
import unittest
from pathlib import Path
from scripts.pubmed import refresh


def demo(endpoint, **kw):
    if endpoint == 'esearch':
        return {'esearchresult': {'idlist': ['123']}}
    return {'result': {'123': {'uid': '123', 'title': 'Fixture', 'source': 'Test'}}}


class TestRefresh(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / 'test.json'
        self.path.write_text('{"items":[]}')
        self.assertTrue(refresh(self.path, demo))
        self.old = self.read()

    def read(self):
        return json.loads(self.path.read_text(encoding='utf8'))

    def test_unique(self):
        self.assertTrue(refresh(self.path, demo))
        self.assertEqual(len(self.read()['items']), 1)
        self.assertEqual(self.read()['items'][0]['url'], 'https://pubmed.ncbi.nlm.nih.gov/123/')
        self.assertTrue(self.read()['updated_at'].endswith('+08:00'))

    def test_failure(self):
        def mismatch(endpoint, **kw):
            data = demo(endpoint, **kw)
            if endpoint == 'esummary':
                data['result']['123']['uid'] = '999'
            return data

        def offline(*args, **kwargs):
            raise TimeoutError()

        for fail in [offline, mismatch, lambda *a, **k: {'esearchresult': {'idlist': []}}]:
            self.assertFalse(refresh(self.path, fail))
            self.assertTrue(self.read()['error'])
            self.assertEqual(self.read()['items'], self.old['items'])
            self.assertEqual(self.read()['updated_at'], self.old['updated_at'])
