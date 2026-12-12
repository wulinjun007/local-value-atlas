#!/usr/bin/env python3
"""Maintain browser data and the downloadable research snapshot from source JSON."""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
research = root / 'research'
projects = json.loads((research / 'projects.json').read_text())
data = {
    'updated': projects['metadata']['date'],
    'opportunities': json.loads((research / 'opportunities.json').read_text()),
    'projects': projects,
    'sources': json.loads((research / 'global-sources.json').read_text()),
}
outputs = {
    'data.js': 'window.ATLAS_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n',
    'research-index.json': json.dumps(data, ensure_ascii=False, indent=2) + '\n',
}
for name, content in outputs.items():
    path = root / name
    if args.check:
        if not path.exists() or path.read_text() != content:
            raise SystemExit(f'{name} 与研究原件不一致，请先运行 python3 scripts/sync-data.py')
    else:
        path.write_text(content)
print('研究JSON、浏览器数据与下载快照一致。' if args.check else '已同步浏览器数据与下载快照。')
