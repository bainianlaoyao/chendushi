# 沉读室

一间用 Markdown 维护的中文阅读室。每篇文章有自己的链接，正文、署名、出处和导读放在同一个文件里。构建时自动生成书架，不需要数据库、账号系统或手写目录。

当前收录 **21 条**。其中 7 篇可在站内读完全文，12 篇为中文导读，另有 2 个原文入口。详见 [收录依据与来源](SOURCES.md)。

## 本地阅读

使用 Python 3.10 或以上版本和 Pandoc 3。进入解压后的项目根目录，确保 `pandoc --version` 可用，然后执行以下命令。

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 build.py --check
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

打开 [阅读室首页](http://127.0.0.1:8000/) 或 [流光模式](http://127.0.0.1:8000/?motion=on)。可直接进入 [《美女，还是老虎？》](http://127.0.0.1:8000/#stockton-lady-or-tiger)。停止时按 Ctrl+C。Windows 可使用 `.venv\Scripts\Activate.ps1` 激活环境，并用 `python` 运行命令。

- 按 `Ctrl+K` 或 `⌘ K` 搜索标题、作者、主题及正文。首页先推荐读到一半的文章，再考虑稍后读和新稿。
- 阅读时可选字号、行距、行宽和主题。阅读位置按段落和段内偏移保存。读完后自己标记已读。
- 点流光开关或按 `M` 切换模式。手机上横滑推荐，点阅读进度跳段，拖动面板顶端收起。桌面还可使用右侧段落导航。系统启用减少动态效果时保留操作，停用动效。
- 阅读偏好、收藏、进度与历史只存在当前浏览器。没有跨设备同步、统计上报或后台抓取。

## 加一篇文章

复制 [现成示例](examples/reading-a-cover.md) 到 `content/reading-a-cover.md`，再运行 `python3 build.py`。刷新页面后应有 22 条，搜索“一枚书签”或打开 [示例直达链接](http://127.0.0.1:8000/#reading-a-cover)。该示例默认在书架外。

自己的文章可从 [模板](templates/article.md) 起步。标题、作者、出处名称、原文地址和收录日期必填。正文使用 GitHub 风格 Markdown。只需改动一份内容文件，修订时保留文件名。完整写法和发布验收见 [收稿与发布指南](ARTICLE_GUIDE.md)。

## 构建与发布

`content/` 保存可公开的稿件，`ui/` 保存页面、交互和插画，`build.py` 负责校验与生成静态文件。将构建后的 `dist/` 内容放到静态主机，可在站点根目录或项目子路径下使用。仓库不含构建产物、运行记录、托管配置或自动发布任务。不要在公开仓库里存放未公开的稿件或凭据。

## 回归测试

完成构建后可用 Python 运行内容测试。浏览器测试另需 Node.js 22+ 和 Chromium。已安装 Chromium 时可通过环境变量 `CHROMIUM_PATH` 指定其可执行文件，或用下面的命令安装测试浏览器。

```sh
python3 tests/article.py
npm install
npx playwright install chromium
npm test
```

内容测试在临时目录增稿、修订并检查错误提示。交互测试覆盖阅读定位、收藏、流光切换、减少动态效果和页面转场降级。浏览器测试从本地读取构建，使用 320、390、430 像素宽触屏视口和桌面视口。测试依赖当前书架中的长文和 Mnemos 署名页。

## 来源与许可

[来源记录](SOURCES.md) 逐项说明原作、译稿、导读、链接与第三方许可。各自适用的许可只覆盖对应材料。仓库公开不代表所有内容都按同一个开源许可证授权。
