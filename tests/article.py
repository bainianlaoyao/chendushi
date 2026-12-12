"""Exercise add → edit → reject invalid submissions in an isolated build."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

# An original test article, only written into a temporary directory.
TEXT = """---
title: 把书签夹在哪一行
author: 沉读室测试稿
date: 2099-01-01
source: 本站原创测试
url: https://reading.test/bookmark-test
---

我在地铁上读到一段对话。刚读到“你为什么”，车门开了。

## 下一次打开

换了一部手机，屏幕宽了，一页能放下更多字。我想找的还是那半句话。
"""


def run(root, *args, error=None):
    result = subprocess.run([sys.executable, 'build.py', *args], cwd=root, text=True, capture_output=True)
    if error is None:
        assert not result.returncode, result.stderr
    else:
        assert result.returncode and 'bookmark-test.md' in result.stderr and error in result.stderr, result.stderr


def check(root):
    content = root / 'content'
    content.mkdir()
    shutil.copyfile('build.py', root / 'build.py')
    shutil.copytree('ui', root / 'ui')
    source = content / 'bookmark-test.md'
    source.write_text(TEXT, encoding='utf8')
    run(root, '--check')
    assert not (root / 'dist').exists()
    run(root)
    library = root / 'dist/library.js'

    def read_item():
        items = json.loads(library.read_text(encoding='utf8').removeprefix('const articles='))
        assert len(items) == 1
        return items[0]

    first = read_item()
    assert first['id'] == 'bookmark-test' and first['cover'] == 'letter'
    assert first['format'] == '中文全文' and '那半句话' in first['body']
    source.write_text(TEXT.replace('半句话', '半句对白'), encoding='utf8')
    run(root)
    edited = read_item()
    assert first['id'] == edited['id'] and '半句对白' in edited['body']
    invalid = [
        ('title:', 'title: 重复\ntitle:', '重复字段'),
        ('author:', 'other:', 'author'),
        ('2099-01-01', '2099', 'date'),
        ('https:', 'data:', 'url'),
        ('title:', 'external: true\ntitle:', 'external'),
        ('title:', 'minutes: 0\ntitle:', 'minutes'),
        ('title:', 'format: 中文摘抄\ntitle:', 'format'),
        ('title:', 'cover: unknown\ntitle:', 'cover'),
        ('title:', 'links: [出错了]\ntitle:', 'links'),
        ('车门开了', '[门](/missing.html)', '找不到本地资源'),
        ('车门开了', '![门](/missing.png)', '正文图片'),
    ]
    for old, new, hint in invalid:
        source.write_text(TEXT.replace(old, new), encoding='utf8')
        run(root, '--check', error=hint)
    source.write_text(TEXT.split('---\n\n')[0] + '---\n', encoding='utf8')
    run(root, error='正文')
    assert edited == read_item()
    print('PASS 独立 Markdown 新增、修改、固定链接、12 个错误稿、失败后保留上一次构建')


if __name__ == '__main__':
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
