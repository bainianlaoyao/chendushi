---
title: Godot 怎样给脚本写一份可核对的预期输出
author: Juan Linietsky、Ariel Manzur 与 Godot 社区
date: '2026-12-12'
published: Godot 4.x 文档
category: 工程与技术
topic: 游戏工具与验证
label: 工程实践
source: 读官方中文原节
url: https://docs.godotengine.org/zh-cn/4.x/engine_details/architecture/unit_testing.html#integration-tests-for-gdscript
order: 3
cover: code
original: Integration tests for GDScript
dek: 一份脚本旁边放一份预期输出，解析错误和警告也能成为测试结果。Godot 的文档专门提醒：生成了预期文件以后，先确认里面写的是你想要的行为。
links:
- - 英文稳定版对应章节
  - https://docs.godotengine.org/en/stable/engine_details/architecture/unit_testing.html#integration-tests-for-gdscript
- - 文档署名与许可（CC BY 3.0）
  - https://github.com/godotengine/godot-docs#license
question: 你最近一次更新预期输出时，哪一行代表需求变了，哪一行只是程序恰好变成了那样？
format: 中文导读
minutes: 7
timing: 约 7 分钟
---

## 从哪里读

直接打开「GDScript 的集成测试」。先看那段故意漏掉冒号的脚本，再读步骤 4 下方的警告。跨过 C++ 单元测试部分也能读懂这一节。

## 为什么值得读

Godot 开发者用这套测试检查语言实现：输入是脚本，预期结果可以是运行输出，也可以是一条解析错误。将预期结果放在单独的文件里，改动前后就能逐字比较。生成文件只记录这次实际发生了什么；审阅时要另行判断它是否符合语言规则。否则，一个刚引入的错误也会被保存成新标准。

## 用一个会消失的空行试试

假设原程序约定逐行输出文件的末三行。给它一个有两行文字和一个空白末行的文件，预期结果就是「A、B、空行」。对照时保留三次输出事件，或比较完整文本。如果先去掉末尾空白，少打一行的实现也可能通过测试。这个例子是读后练习，原文用的是缺冒号的脚本。

## 借用到需要长时间运行的工具

挑一条改动后容易变的行为，用一次短运行拿到可比较的原始结果。例如，关卡验证器收到旧版本的观察时，应返回「未知」。先把这条预期写下来，再修改代码。这样，即使还没跑完整关卡，你也能知道这个分支有没有按约定工作。
