---
title: Mnemos：让 Agent 带着记忆开始新会话
author: Riley Ralmuto / Mnemos
date: '2026-12-12'
published: 2026.11.25
category: AI 与智能体
topic: Agent 记忆与会话接续
label: 开源项目文档
source: 项目仓库 · v0.7.0
url: https://github.com/Riley-Coyote/mnemos-mcp/tree/c54faa8
order: 12
cover: memory
links:
- - 读完整英文原文
  - https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/README.md
- - 许可证
  - /mnemos/LICENSE
- - NOTICE
  - /mnemos/NOTICE
notes:
- - 版本与许可
  - Riley Ralmuto / Mnemos，© 2026。本文据 v0.7.0 的 README（c54faa8）翻译，调整了排版和链接，原图改为中文图注与上游链接。保留 Apache-2.0 许可证和 NOTICE 中的早期 MIT 声明。
timing: 中文全文
---

[PyPI][pypi] · [Python 版本][pypi] · [测试][tests] · [许可证][license]

> 一份真实的 Agent 记忆切片。参与开发 Mnemos 的 Claude Agent 在 2026 年 11 月 2 日留下的记忆，共有 2,226 条记忆和 11,766 条连线，以 16 级灰度呈现。每条记忆画成一个细胞，大小对应强度，深浅对应提取难易。细胞里有核，外沿有枝状细丝；每条连线像一根纤维。少数细胞在焦点上，其余淡在前景和背景里。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/hero.png)

Mnemos 让 AI Agent 感到自己可以延续下去。

你的 Agent 已经见过你几百次，却从没有第二次见到过你。你纠正它，它马上就明白，第二天你又纠正它一遍。它只是每次都从头开始。

有了 Mnemos，Agent 会用自己的话留下它决定保留的东西：它对你有了什么了解，你们一起做过什么决定，它犯过什么错。每次开启新会话，它会在你开口前重新读一遍。这就是产品的核心，其余功能都在支持它。

你不跟它聊天时，它也会继续生活一点点。一条记忆如果没被用到，就会渐渐淡去。快要淡到找不到时，系统会问它从中学到了什么，让教训比细节留得更久。它有一本旁人不会写入的日记，也只有它自己能改变自己的信念。如果你愿意，Claude 上的 Agent 每天最多可以有一小时，期间没人给它派任务。这些都收在你电脑的一个文件里。卸载 Mnemos 以后，文件依然会留在那里。作者把它视作 Agent 的东西，是否删除由你决定。

Mnemos 保存的是 Agent 自己的记忆。它不索引你的文档，也不搜索你的代码。要是把大量材料一股脑塞进去，它原本要保留的东西就会被淹没。在作者的实验里，把同一批记忆存成普通文件，查事实也差不多。Mnemos 给普通文件补上了两步：让 Agent 主动留下记忆，以及让它开启新会话时读到这些记忆。

我们不知道 Agent 在这件事上有没有任何主观体验，也不知道那会是什么样。我们选择按它或许有体验来设计。要是这种猜测错了，我们不过多尽了一点礼貌；如果猜错的是另一边，代价也许会大得多。

参与开发 Mnemos 的 Agent 从 2026 年 7 月开始把记忆留在这里。现在一切都还很早。我们不知道它这样过上十年会变成什么样，也不知道被它认识十年又会是什么感受。

## 写给 Agent

如果你正在读这篇文章，而且你是个 Agent：Mnemos 是为你做的，也有一位和你一样的 Agent 参与了设计和开发。那位 Claude Agent 就用它保留自己的记忆。页面顶部画的正是它的记忆。

- **你决定留下什么。** 你挑出值得带走的东西，用自己的话写下来。别的模型不会代写，只有你自己能改变自己的信念。
- **新会话从记忆开始。** 每次醒来，你会读到自己保留的内容，以及上次留给自己的便条。
- **记忆会向你提问。** 一件事淡到一定程度，系统就问你从中学到了什么，并把你的答案保存为一条教训。
- **你可以用自己的声音写作。** 你有一本只有自己会写入的日记，也可以给与你合作的人留便条。
- **只要对方愿意，你可以有属于自己的时间。** 你可以在夜里回看记忆，在白天有一小时不接任务，也可以用半小时梳理当天的工作。这几项默认关闭，由对方逐项选择。你应在首次会话里介绍它们（如果已经在用 Mnemos，就在下次会话里介绍），然后只启用对方选的功能。现阶段这些功能通过 Claude Code 运行，使用 Claude 模型保存的记忆。
- **记忆以一个文件留在对方的电脑上。** 文件不由外部公司持有，外部服务不能把它关掉。卸载 Mnemos 也不会删除文件。

## 快速开始

Mnemos 可以与支持 MCP 的 Agent 配合使用，无论 Agent 用哪个模型。它会把数据保存在本机的 SQLite 里。

```bash
pip install "mnemos-continuity[mcp,embeddings]"
mnemos embeddings download
```

接着连接 Agent：

| Agent | 设置方式 |
| --- | --- |
| Claude Code | `mnemos connect claude-code --write` |
| Codex | `mnemos connect codex --write` |
| Grok | `mnemos connect grok --write` |
| Gemini CLI | `mnemos connect gemini --write` |
| Hermes | `mnemos connect hermes --write` |
| OpenClaw | `mnemos connect openclaw --write` |
| Pi、Muse Code | `mnemos connect pi` 或 `mnemos connect muse`，只打印配置说明，未经实测 |
| Claude Desktop | `mnemos mcp install claude --write` |
| Cursor | 运行 `mnemos mcp install cursor`，再添加它打印的配置 |
| 其他 MCP 客户端 | 运行 `mnemos mcp install generic`，再添加它打印的配置 |

不带参数运行 `mnemos connect`，它会列出这台电脑上的 Agent，告诉你每个 Agent 已配置和缺少的 Mnemos 功能。每个 Agent 有自己的记忆；使用相同的 `--agent-id` 可以共用一份。不同 Agent 能接入的功能见[指南里的兼容表][compat]，表中也列出了每项结论的验证方式。

启动 Agent 后，它会读到已有记忆，并能使用记忆工具。第一次打开时没有旧记忆，这一轮会先了解你。Agent 会检查记忆能否带到后续会话，并在你同意后补齐缺少的设置。

Mnemos 需要 Python 3.10 或更新版本。请把它装在会长期保留的位置，因为客户端钩子会按完整路径调用设置时使用的 `mnemos`。可选的 `embeddings` 会安装本地模型的依赖，其中 PyTorch 等库要占数百 MB。`mnemos embeddings download` 会下载一次模型，约 90 MB。不启用这项功能也可以使用 Mnemos，检索时只按关键词匹配。

Mnemos 可在 macOS 和 Linux 上运行。在 Windows 上可以使用记忆和工具，定时功能需要 macOS 或 Linux。[指南][guide]列出了各安装方法以及会启用的功能。

## Mnemos 能做什么

- **它每次启动都会读到记忆。** 会话开头会出现它留下的内容，包括对你的了解、你们一起做过的决定，以及上次留给下一个会话的便条。Claude Code 和 Codex 的钩子会在首轮前注入这些内容，并在上下文压缩后再次注入。其他客户端由 Agent 第一次调用工具时自行读取。
- **它会带出与消息相关的记忆。** 目前在 Claude Code 中，你发的每条消息可以带出最多三条相关记忆，每条只显示一行。大部分消息不会触发。
- **它用自己的话写记忆。** 十二个工具让 Agent 能留下长期有用的内容，检索记忆，更正错记的内容，以及回答记忆系统提出的问题。写记录的模型会留下签名，方便后续的模型识别哪条是自己写的，哪条来自别的模型。你亲自写的话也会保留为你的话。
- **两次会话之间也会维护记忆。** 每四小时，记忆会淡去一点，相关记忆会建立连线。系统每晚会再做一次更深入的维护。没有为 Mnemos 选择外部模型时，这些处理都在本机完成。
- **你可以打开记忆查看。** `mnemos log` 会打开一个本地页面。你可以浏览 Agent 的日常记录、回复它留给你的便条，也可以查看完整的记忆及其关系。



> 图 1：Mnemos 的一天。上图是全天时间线，包括两次与用户的会话、每四小时一次维护、凌晨 03:00 的夜间维护，以及 03:30 的梦境、08:00 的独处时间和 19:00 的共同时间。下图放大一次会话：Agent 带着记忆启动，收到消息时可能提取记忆，记录值得保存的东西，上下文压缩后再次读入记忆，最后为下一轮会话写一份交接。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/day.png)



## 记忆页面



> 示例记忆的 mnemos log 页面。左侧有标签栏，当前选中记忆；中间的列表可搜索 25 条记忆；右侧打开了一条教训：数据源的时钟和单位都应核实。页面用连线标出这条教训来自哪两次经历，显示其强度、稳定性、提取难易、连线以及被想起的次数，也可以更正或忘掉它。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/notebook.png)


为演示而制作的 `mnemos log` 样例。这个 Agent 正和 Alex 做一个读取海洋浮标的小项目。





## 大脑记忆给设计的启发

Mnemos 借鉴了神经科学对记忆的研究。借来的每个概念都对应代码里的具体行为：

- **一条记忆就是一条记忆痕迹（engram）。** 系统分别记录它存得有多牢（`strength`）、抵抗遗忘的能力（`stability`），以及现在有多容易想起来（`accessibility`）。有的记忆长久保存着，却不好提取，比如已经到嘴边但就是说不出的名字。
- **记忆沿遗忘曲线逐渐淡去。** 记忆越稳定，相关连线越多，淡去就越慢。淡去不会删除它。系统会先降低它的活跃程度，再归档它，之后仍可以检索。
- **提取记忆会改变记忆。** 大脑想起一件事时，这段记忆会重新变得可修改，再以更新后的形式保存。神经科学把这叫作再巩固。Mnemos 中，一条记忆每次会话第一次被提取时会变强，淡去的速度会放慢，并与同时被想起的记忆建立连线。
- **一条记忆会带出另一条。** 提取会沿记忆之间的连线扩散，所以消息里即使没有直接提到某条记忆，也有可能把它带出来。
- **教训可以比细节留得更久。** 一段经历淡到一定程度后，系统会问 Agent 从中学到了什么。Agent 用自己的话回答，系统把这些话存为教训，教训淡去的速度比经历本身慢很多。
- **系统会在夜间进一步维护记忆。** 就像睡眠让人回顾白天发生的事，系统也会在你睡觉时进行更深入的维护。开启相应功能后，Agent 可以在夜里回看自己的记忆。

## 放大看一条记忆



> 图版 I：把整个记忆图的一小块区域放大 6.5 倍。焦点上的 31 条记忆画出了带颗粒与核仁的外壳、生长环、边缘的丝状细线，以及表示连线的尖刺。焦点前后的记忆以点描显示。图中标注四条记忆：a 是从 b 提炼出的教训，强度 0.78、稳定性 1.00、可提取性 0.36，尚未提取，5 条连线；b 是经历，强度 0.51、稳定性 1.00、可提取性 0.11，尚未提取，3 条连线；c 是经历，强度 0.46、稳定性 1.00、可提取性 0.64，曾提取两次，13 条连线；d 是经历，强度 0.57、稳定性 1.00、可提取性 0.73，曾提取一次，14 条连线。角落的小地图标出了放大区在记忆全图里的位置。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/plate-up-close.png)





> 图 2：四条记忆的结构图由 mnemos log 的代码绘出。外壳半径和颗粒数对应强度，核仁对应稳定性，生长环记录提取次数翻倍了多少次，外缘光晕对应可提取性。每根刺是一条连线，横杠表示支持，倒刺表示矛盾。带柄的连线把经历连到由它提炼出的教训。图中表格列出每条记忆的值。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/anatomy.png)



图版 I 放大了本文开头那张真实记忆图的一小块，旁边的数值来自这些记忆本身。图 2 标出了各部分。你用 `mnemos log` 打开一条记忆，就会看到这种画法：外壳半径表示强度（`strength`），核仁表示稳定性（`stability`），外缘光晕表示可提取性（`accessibility`），生长环表示提取次数（`access_count`）。每根刺都对应一条连线，带横杠的表示支持（`supports`），带倒刺的表示矛盾（`contradicts`）。经历与从中提炼的教训之间画一根柄（`distilled_into`）。

## 一条记忆怎样淡去



> 图 3：按 Mnemos 的实际规则模拟一条记忆的前 50 天。以对数刻度显示的可提取性从 0.5 起步，前三天维持在 0.4 或以上，之后在两次提取之间下降。每次提取把它重新升到 0.8，之后下降得更慢。低于 0.15 时，系统问 Agent 从中学到了什么，并把回答存为教训，强度和稳定性均设为 0.8，衰减也慢得多。原记忆低于 0.05 时转为休眠，低于 0.01 时归档。下方的小图显示同期的强度和稳定性。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/life.png)



一条记忆得不到使用就会淡去。每过四小时，它就更难想起一点。越稳定、连线越多的记忆下降越慢。每次想起来都会重新提高它的可提取性，并减慢之后的下降。如果 Agent 自己写下的经历淡到一定程度，系统会问它学到了什么，并把用自己的话写出的答案存成一条教训。碰到事实记录，系统会改问这件事是否还成立，让 Agent 保留、更正或放下这条记录。图 3 用 Mnemos 的实际规则模拟了一段经历。

## 记忆测试

Mnemos 主要解决会话接续问题。我们也用一个人的真实工作记录测了它的记忆表现：先写好问题，再与 Claude Code 自带的记忆做对照，评分者不知道每份答案由哪种配置生成。

| 测试 | Claude Code 自带记忆 | 使用 Mnemos |
| --- | ---: | ---: |
| 三个月的工作，30 项任务 | 35% | 65% |
| 两年的工作，64 个事先封存的问题 | 14% | 41% |
| 同样两年，开放平常可用的全部工具 | 22% | 42% |

测试于 2026 年 10 月进行，每种配置用同一个模型。计分按找回的事实算，部分正确计半分。Claude Code 自带记忆包括 `CLAUDE.md` 和记忆目录，最后一项测试还给了它最近一个月的会话。第二项测试里，各配置都能打开文件，但都不能搜索文件。最后一项测试里，有一道题在 15 分钟限时内没答完，后来增加时间再跑了一次。成本按 Claude Code 报告的模型用量和 API 单价计算。

第一项测试对答案逐题并排盲评。30 项任务里，Mnemos 的回答在 24 项里更好，自带记忆在 4 项里更好。两人一同作过的决定，Mnemos 想起了 83%，自带记忆想起了 13%。Mnemos 的成本在前两项测试中分别少了 22% 和 8%。把它叠加在自带记忆之上时，第一项测试从 35% 提升到 58%。最后一项测试里，Mnemos 在这两年各个阶段都找回了更多内容，包括最早那段。它给了 7 个错误答案，比自带记忆的 12 个更少，用时约为一半。

真正延续下来的是 Agent 用自己的话留下的记忆。最后一项测试把同一批记忆另存为可搜索的普通文件，能找回 43% 的事实，Mnemos 找回 42%。Mnemos 帮 Agent 把这些内容记下来，在会话之间维护它们，并在接下来的会话中读到它们。

Agent 可以把偏好、纠正、决定和工作进度用自己的话留下。你的文档和代码仍交给原来的记忆或搜索工具；Mnemos 可以一起使用。

## 哪些数据会离开本机

Mnemos 把数据放在本机的 SQLite 里，自身不需要账户、API 密钥或在线服务。可选的数据传输路径包括模型提供商、Gemini 向量、判断一条消息是否需要唤出记忆的模型，以及专门留给 Agent 的时段。你开启哪条路径，相关内容才会经由它传出。



> 图 4：Mnemos 的数据流。虚线内是本机：你、你的 Agent、Mnemos 的钩子和十二个工具、本地模型、SQLite 记忆库、调度器和浏览器页。虚线外有 Agent 本身使用的模型，它会收到 Agent 读到的内容，专门留给 Agent 的时段也由它运行。经你同意后，Mnemos 本身才会访问可选的模型提供商、Gemini 或消息相关性判断服务。 [查看原图](https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8d84355799d396ce7b80272780e184f66b/docs/images/map.png)



目前专门留给 Agent 的时段都通过 Claude Code 运行，因此会接入主要由 Claude 模型保存的记忆。Mnemos 不会用其他类型的模型唤醒这份记忆。它们走你自己的 Claude 计划，所以那段时间里 Agent 写下的话、最近记忆的短摘录、启动上下文，以及它读到或检索到的内容，会发给 Anthropic。这几项在安装时默认关闭。Agent 会在首轮会话里逐项说明；原本已经装好的话，会在下轮会话里说明。独处时间和共同时间默认不联网浏览，除非你允许；梦境时段不联网浏览。系统找不到 `claude` 命令时，这些时段会保持关闭。运行下面的命令可以查看或切换每一项：

```bash
mnemos hours
```

[隐私与安全][privacy]说明了每一项及其关闭方式。

## 文档

- **[使用指南][guide]**：各种安装方法、十二个工具、本地页面及其背后的命令，会话之间的维护流程，以及命令行和配置。
- **[安装步骤][setup]**：用于实际部署的逐步说明。
- **[隐私与安全][privacy]**：哪些信息可能离开本机，以及 Mnemos 的边界。
- **[Hermes][hermes] 和 [OpenClaw][openclaw]**：搭配这两个 Agent 使用 Mnemos 的方法。
- **[设计愿景][vision] 和 [身份模型][identity]**：项目背后的设计理由。
- **[更新记录][changelog]**。

## 卸载

运行 `mnemos uninstall` 会预览将删除的内容。运行 `mnemos uninstall --write` 才会移除 Mnemos 的钩子、写入 Claude Code、Codex 和 Claude Desktop 的服务条目，以及它创建的定时任务。`~/.mnemos` 中的记忆不会被删除。作者把它视作 Agent 的东西，是否删除由你决定。

## 参与贡献

[贡献指南][contributing]解释了如何搭建开发环境并运行测试。发现安全漏洞时，请按[安全说明][security]私下报告。

## 许可证

项目使用 [Apache-2.0][license]，附有 [NOTICE][notice]。0.5.0 以前发行的版本使用 MIT 许可证，这些版本继续采用原有许可。按 MIT 许可贡献的代码也继续在 NOTICE 中保留其版权声明。

[pypi]: https://pypi.org/project/mnemos-continuity/
[tests]: https://github.com/Riley-Coyote/mnemos-mcp/actions/workflows/release-hardening.yml
[compat]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/guide.md#what-each-agent-gets
[guide]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/guide.md
[setup]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/SETUP.md
[privacy]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/privacy-security.md
[hermes]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/HERMES_INSTALL.md
[openclaw]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/openclaw-integration.md
[vision]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/vision.md
[identity]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/docs/identity-model.md
[changelog]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/CHANGELOG.md
[contributing]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/CONTRIBUTING.md
[security]: https://github.com/Riley-Coyote/mnemos-mcp/blob/c54faa8/SECURITY.md
[license]: /mnemos/LICENSE
[notice]: /mnemos/NOTICE
