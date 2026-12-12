---
title: 当 Agent 替你干活，怎么保持独立判断？
author: Addy Osmani
date: '2026-12-12'
published: 2026.11.03
category: AI 与智能体
topic: Agent 与判断力
label: 文章
source: 打开 X 原文
url: https://x.com/addyosmani/status/2117512471930167377
order: 19
cover: flask
original: Critical thinking when agents do the work
dek: Agent 越能干，越少有东西逼你停下来想。真正难的是：它交来的证据，能不能让你自己签字？
links:
- - 英文可读镜像
  - https://threadnavigator.com/thread/2117512471930167377/
- - 第三方中文全篇编译
  - https://www.hubwiz.com/blog/critical-thinking-when-agents-do-the-work/
question: 你现在最信任的那个绿色检查，哪一种失败会从它眼皮底下过去？
format: 中文导读
minutes: 16
timing: 约 16 分钟
---

## 他在区分什么

把活交给 Agent，不等于把结论交出去。Osmani 区分了三种状态：你仍负责判断；你把它的回答直接当作下一步的前提；你甚至不再觉得有核对的必要。滑向第三种时，产物可能依旧漂亮，测试也可能依旧全绿。

## 读到验证那一节时，停一下

关键不在多开一个模型复核，而在知道什么证据能推翻结论。先写下自己的假设和验收条件；结束时先看命令、日志或截图，再读 Agent 的总结。低风险、好回滚的小事仍然可以全托管。

## 用一个关卡测试练习判断

把“能跑通”改成一条别人可以重复推翻的断言：先写明起终点、成功状态和一个应失败的变体。比如指定路径被封死，验收必须失败；如果还绿，问题可能是测试根本没有观察那条路径。这是读后实验，不是原文案例。
