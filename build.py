"""Validate and build the reading room from trusted local Markdown."""
import argparse
import base64
import datetime
import html
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urlsplit

import yaml

UI = Path("ui")
COVERS = {p.stem: p for p in sorted((UI / 'art').glob('*.svg'))}


class HeaderLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        keys = set()
        for key, _ in node.value:
            if key.value in keys:
                raise ValueError(f"重复字段 {key.value}，第 {key.start_mark.line + 2} 行")
            keys.add(key.value)
        return super().construct_mapping(node, deep)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def check_link(url, field, anchor=False, image=False):
    if not nonempty(url) or re.search(r'[\s\\\x00-\x1f]', url):
        raise ValueError(f'{field} 需要不含空格的完整链接')
    if anchor and url.startswith('#') and len(url) > 1:
        return
    parts = urlsplit(url)
    if url.startswith('/') and not url.startswith('//'):
        local = (UI / unquote(parts.path).lstrip('/')).resolve()
        if not local.is_relative_to(UI.resolve()) or not local.is_file():
            raise ValueError(f'{field} 找不到本地资源 {url}')
        return
    if parts.scheme not in ('http', 'https') or not parts.hostname or parts.username is not None:
        raise ValueError(f'{field} 需要完整的 http(s) 地址或已有的站内文件')
    if image and parts.scheme != 'https':
        raise ValueError('正文远程图片需使用 HTTPS')
    if parts.hostname in ('example.org', 'example.com', 'example.net') and field == 'url':
        raise ValueError('url 请替换为真实出处')


class BodyLinks(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a':
            check_link(attrs.get('href'), '正文链接', anchor=True)
        if tag == 'img':
            check_link(attrs.get('src'), '正文图片', image=True)


def parse(path):
    if path.stem in ('home', 'history', 'saved', '__proto__', 'prototype', 'constructor'):
        raise ValueError('保留文件名，请换一个文件名')
    raw = path.read_text(encoding='utf-8-sig')
    parts = re.fullmatch(r'---[ \t]*\n(.*?)\n---[ \t]*(?:\n(.*)|$)', raw, re.S)
    if not parts:
        raise ValueError('文件开头要有两行独立的 --- 包围 YAML 信息')
    header, body = parts.groups()
    body = (body or '').strip()
    data = yaml.load(header, Loader=HeaderLoader)
    if not isinstance(data, dict) or not all(isinstance(k, str) for k in data):
        raise ValueError('请按“字段名: 内容”填写 YAML 信息')
    for key in ('title', 'author', 'url', 'source'):
        if not nonempty(data.get(key)):
            raise ValueError(f'缺少 {key} 或内容不是文字')
    for key in ('category', 'label', 'topic', 'dek', 'translator', 'original', 'timing', 'question'):
        if key in data and not nonempty(data[key]):
            raise ValueError(f'{key} 应为非空文字，不使用时可删除该字段')
    if 'published' in data:
        if type(data['published']) in (int, datetime.date):
            data['published'] = str(data['published'])
        if not nonempty(data['published']):
            raise ValueError('published 请用引号填写原作年代或版本')
    date = str(data.get('date', ''))
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        raise ValueError('date 请按 YYYY-MM-DD 填写收录日期')
    data['date'] = datetime.date.fromisoformat(date).isoformat()
    check_link(data['url'], 'url')
    for key in ('notes', 'links'):
        pairs = data.get(key, [])
        if not isinstance(pairs, list):
            raise ValueError(f'{key} 需要二元列表')
        for i, pair in enumerate(pairs, 1):
            if not isinstance(pair, list) or len(pair) != 2 or not all(map(nonempty, pair)):
                raise ValueError(f'{key} 第 {i} 项须包含两段非空文字')
            if key == 'links':
                check_link(pair[1], f'links 第 {i} 项')
    external = data.setdefault('external', False)
    if type(external) is not bool or external == bool(body):
        raise ValueError('站内条目请填正文，仅外链条目须设 external: true 并留空正文')
    data.setdefault('format', '站外原文' if external else '中文全文')
    if external and data['format'] != '站外原文':
        raise ValueError('external: true 的条目请省略 format 或填“站外原文”')
    if not external and data['format'] not in ('中文全文', '英文全文', '中文导读'):
        raise ValueError('format 请填中文全文、英文全文或中文导读')
    data.setdefault('cover', 'letter')
    if not nonempty(data['cover']) or data['cover'] not in COVERS:
        raise ValueError('cover 可省略，或选用 ' + '、'.join(COVERS))
    data.setdefault('order', 0)
    if type(data['order']) is not int:
        raise ValueError('order 请填整数')
    if 'minutes' in data and (type(data['minutes']) is not int or data['minutes'] <= 0):
        raise ValueError('minutes 请填正整数或省略以自动估算')
    rendered = ''
    if body:
        rendered = subprocess.run(
            ['pandoc', '-f', 'gfm-raw_html', '-t', 'html5', '--wrap=none'],
            input=body, text=True, capture_output=True, check=True
        ).stdout.strip()
        BodyLinks().feed(rendered)
    text = html.unescape(re.sub(r'<[^>]*>', '', rendered))
    count = len(re.sub(r'\s', '', text))
    if not external and not count:
        raise ValueError('正文没有可读文字，请检查 Markdown')
    data.setdefault('category', '文章')
    data.setdefault('label', data['category'])
    data.setdefault('minutes', max(1, round(count / 340)) if count else 0)
    # Resolve site-local URLs relative to index.html, also under a project subpath.
    rendered = re.sub(r'(href|src)="/(?!/)', r'\1="./', rendered)
    for pair in data.get('links', []):
        if pair[1].startswith('/'):
            pair[1] = '.' + pair[1]
    if data['url'].startswith('/'):
        data['url'] = '.' + data['url']
    data.update(id=path.stem, body=rendered)
    return data


def build(items):
    out = Path('dist')
    shutil.copytree(UI, out, dirs_exist_ok=True)
    (out / 'library.js').write_text('const articles=' + json.dumps(items, ensure_ascii=False), encoding='utf8')

    # Both modes render the same artwork even if independent SVG requests fail.
    brand = (UI / 'brand.svg').read_text(encoding='utf8')
    favicon = 'data:image/svg+xml;base64,' + base64.b64encode(brand.encode()).decode()
    index = out / 'index.html'
    index.write_text(index.read_text(encoding='utf8').replace('./brand.svg', favicon), encoding='utf8')
    art = {name: p.read_text(encoding='utf8') for name, p in COVERS.items()}
    logo = brand.replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
    (out / 'illustrations.js').write_text(
        'const illustrations=' + json.dumps(art) + ';const brand=' + json.dumps(logo), encoding='utf8'
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='校验所有稿件，不写入 dist/')
    args = parser.parse_args()
    items, sources, errors = [], {}, []
    for path in sorted(Path('content').glob('*.md')):
        try:
            item = parse(path)
            if item['url'] in sources:
                print(f"提醒 {path} 和 {sources[item['url']]} 的出处相同，请确认没有重复收录", file=sys.stderr)
            sources[item['url']] = path
            items.append(item)
        except (ValueError, TypeError, yaml.YAMLError, OSError, subprocess.CalledProcessError) as exc:
            errors.append(f'{path}  {exc}')
    if errors:
        raise SystemExit('\n'.join(errors))
    if not items:
        raise SystemExit('未找到文章，请在项目根目录运行并检查 content/*.md')
    items.sort(key=lambda x: x['order'])
    items.sort(key=lambda x: x['date'], reverse=True)
    if not args.check:
        build(items)
    print('校验通过' if args.check else '构建成功', len(items), '条目',
          sum(bool(i['body']) for i in items), '篇站内阅读')


if __name__ == '__main__':
    main()
