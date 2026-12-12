---
title: 关卡改坏了，自动跑图能发现吗？
author: Samira Shirzadehhajimahmood 等
date: '2026-12-12'
published: '2025.03'
category: 游戏与设计
topic: 关卡自动化测试
label: 研究论文
source: 读英文论文全文（先看图 6、§7.1.5 与表 7）
url: https://onlinelibrary.wiley.com/doi/full/10.1002/stvr.70002
order: 7
cover: maze
original: Automated Game Testing With Online Search Agent and Model Construction, a Study
dek: 从论文图 6 的两张热力图看起。一个搜索代理为了打开一扇假门，花了约 40 分钟跑遍大片区域。这一例很适合用来想清楚：你要测的是地图覆盖，还是一个玩家目标确实能完成？
links:
- - 作者、出版信息与可下载原稿
  - https://research-portal.uu.nl/en/publications/automated-game-testing-with-online-search-agent-and-model-constru/
- - 原文许可：CC BY-NC-ND
  - https://creativecommons.org/licenses/by-nc-nd/4.0/
question: 如果测试在限时内没有到达终点，哪条额外记录最能帮你区分门真的打不开，还是 Agent 选错了探索方向？
format: 中文导读
minutes: 5
timing: 导读约 5 分钟；论文选读约 15 分钟
---

## 从两张热力图看起

论文里的测试代理会边跑图边记下已经观察到的区域、门和开关，再用这些信息寻找下一步。图 6 里，一次测试拿到了目标的大致位置，因而少走了不少无关区域；另一场测试中，代理选到一扇无法打开的假门，却持续寻找能控制它的开关。足迹变多的同时，这场测试也花了约 40 分钟。

## 研究者如何知道测试抓到了错误

跳到 §7.1.5 和表 7。研究者在关卡副本里有意移除物件或改动连接关系，再检查测试是否能区分原版和改坏的版本。三个受测关卡共有 18 个会改变指定任务的变体，实验检出了这 18 个。其余 12 个改动并不改变该测试任务，因此这项实验的结论只覆盖所选任务和变体。

## 用在自己的关卡上

可以先挑一个能明确定义成败的任务，例如触发两个开关后能否从起点进入终点。复制一个关卡版本，先断开唯一能打开终点门的连接，再另做一份只移动无关道具的副本。用相同起点、版本编号和时间预算各跑一次，分别记录是否到达、最后一个可观测的门状态以及耗时。若只看最终有没有到，预算耗尽就可能被误报成地图走不通。
