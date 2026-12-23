"""Validate the chapter/word cross-references and bundled static resources."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))


def require(condition, message):
    if not condition:
        raise ValueError(message)


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'script' and 'src' in attrs:
            self.paths.append(attrs['src'])
        if tag == 'link' and 'href' in attrs:
            self.paths.append(attrs['href'])


def main():
    index = load('data/index.json')
    words = load('data/words.json')
    chapters = index['chapters']
    require(len(words) == 2140, 'Expected 2140 words')
    require([c['n'] for c in chapters] == list(range(1, 42)), 'Expected chapters 1-41')
    occurrences = [Counter() for _ in words]
    para_count = 0
    for meta in chapters:
        n = meta['n']
        chapter = load(f'data/ch{n}.json')
        require(chapter['n'] == n and chapter['title'] == meta['title'], f'Chapter {n}: metadata mismatch')
        found = set()
        paragraphs = 0
        for block_id, block in enumerate(chapter['blocks']):
            if 'en' not in block:
                continue
            paragraphs += 1
            require(bool(block.get('zh')), f'Chapter {n}, block {block_id}: missing translation')
            for _, wid in re.findall(r'\[\[([^|\]]+)\|(\d+)\]\]', block['en']):
                wid = int(wid)
                require(0 <= wid < len(words), f'Chapter {n}: invalid word {wid}')
                found.add(wid)
                occurrences[wid][(n, block_id)] += 1
        require(found == set(meta['words']), f'Chapter {n}: word list mismatch')
        require(paragraphs == meta['paras'], f'Chapter {n}: paragraph count mismatch')
        para_count += paragraphs
    for wid, word in enumerate(words):
        require(word['lv'] in {'A1', 'A2', 'B1', 'B2', 'C1', 'C2'}, f'Word {wid}: invalid level')
        require(word['w'] and word['zh'] and occurrences[wid], f'Word {wid}: missing text or occurrences')
        require(Counter(tuple(p) for p in word['o']) == occurrences[wid], f'Word {wid}: occurrence index mismatch')
        require(word['c'] == sum(occurrences[wid].values()), f'Word {wid}: count mismatch')

    parser = Resources()
    parser.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
    resources = parser.paths
    resources += re.findall(r'url\([\'"]?([^\)\'"\s]+)', (ROOT / 'app.css').read_text(encoding='utf-8'))
    resources += [i['src'] for i in load('manifest.webmanifest')['icons']]
    sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
    resources += re.findall(r"'([^']+)'", re.search(r'var SHELL = \[(.*?)\]', sw).group(1))
    for resource in resources:
        path = ROOT / resource.split('?')[0]
        require(path.exists(), f'Missing resource: {resource}')
        require(path.is_dir() or path.stat().st_size > 0, f'Empty resource: {resource}')

    v1 = (ROOT / 'legacy/v1/index.html').read_text(encoding='utf-8')
    require(len(re.findall(r"<section id=['\"]ch\d+['\"]", v1)) == 41, 'V1: missing chapters')
    require('2140' in v1, 'V1: missing vocabulary count')
    require('SIL OPEN FONT LICENSE' in (ROOT / 'fonts/OFL.txt').read_text(encoding='utf-8'), 'Missing font license')
    print(f'OK: 41 chapters, {para_count} bilingual paragraphs, 2140 words, all occurrence indexes and bundled resources; V1 and font license present.')


if __name__ == '__main__':
    main()
