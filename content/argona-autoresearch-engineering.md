---
title: 自主实验：让 Agent 改一处、测一次，再决定留不留
author: Argona（@Argona0x）
date: '2026-12-12'
published: 2026.12.01
category: AI 与智能体
topic: Agent 实验与评估
label: 工程教程
source: 读作者的完整英文原文
url: https://x.com/i/article/2127699429721313280
order: 8
cover: flask
original: 'Autoresearch Engineering: Build a Self-Improving AI Loop With Gemini 4 Neon (Full Course)'
dek: 这篇教程把 Karpathy 的自主实验方法用到了提示词、网页和脚本上。最值得读的是第 5、6 节：先写出可重复的评分方法，再把一小块待改内容交给 Agent。
links:
- - 打开 Argona 的原帖
  - https://x.com/Argona0x/status/2127730480871047656
- - 看 Karpathy 的原始项目
  - https://github.com/karpathy/autoresearch
- - 查 Gemini API 缓存文档
  - https://ai.google.dev/gemini-api/docs/caching
question: 如果分数涨了，但 Agent 在更多正确请求上拒绝行动，你的评分会抓住这个退步吗？
format: 中文导读
minutes: 6
timing: 导读约 6 分钟
---

## 循环改的是什么

Karpathy 的原始项目让 Agent 修改训练代码，每轮训练五分钟，再用固定指标比较结果。Argona 把这个做法移到日常工作：挑一个可改的文件，先跑一次基线，每轮只试一项改动，并把分数和改动记下来。退步就回退。模型可以改提示词或脚本；这个循环本身不会更新模型权重。

## 评分放在循环外

用可自动复验的条件来判分。例如，工具返回的地图版本和请求不一致，这轮就记错。评分脚本和留出题放在 Agent 无法改写的地方，最后再拿没见过的题复测。文件写了“只读”未必够：如果 Agent 可以改权限或替换文件，它就能改动实际执行的评分规则。

## 拿 UE 工具做一次小实验

先挑一种错误：Agent 拿错地图版本。准备 8 条可见的旧轨迹和 4 条不交给 Agent 的新轨迹，要求它选出正确版本，证据不够时指出缺了什么。先跑原提示词，再让 Agent 试改 5 轮，每次只动一条规则。最后用 4 条留出轨迹复测，再跑一次完整任务，确认短测的改进能在 UE 里保住。

## 文章里的费用数字

文中几组提速和成本数字来自作者引用的具体试验。要估自己的花费，可以先跑三轮，分别记下总输入、命中缓存的输入和输出。Gemini API 的缓存有模型和用法条件。若在 Antigravity 用订阅额度，就记录界面里的用量变化，不用 API 单价估订阅消耗。
