---
title: 智能体运行框架图解：从 TinyAgent 到 OpenClaw
author: Maarten Grootendorst
date: '2026-12-12'
published: 2026.11.30
category: AI 与智能体
topic: Agent 运行框架
label: 源码图解
source: 读站外中文译文
url: https://rank.2aran.com/articles/research/topics/maarten-grootendorst-visual-guide-agent-harnesses
order: 10
cover: network
original: A Visual Guide to Agent Harnesses
dek: 作者从一个约 600 行的教学框架讲起，再用源码和流程图解释 Pi、OpenCode、Hermes 和 OpenClaw 怎样调用工具、保存会话和交接任务。
links:
- - 读作者英文原文
  - https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-agent-harnesses
question: 上层编排器最少要收到哪些子会话完成信息，才能继续执行而不用轮询？
format: 中文导读
minutes: 30
timing: 约 30 分钟
---

## 从 OpenCode 开始

先读「服务器」「Code Mode」和「子智能体」。顺着图追一次任务：客户端怎样连接到同一个会话，子智能体又怎样把结果交回。文中的实现对应作者列出的版本。
