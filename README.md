# AI Agent 技术演进树

沿着年代、技术分支和具体问题，追踪智能体如何感知环境、选择动作、协同工作并检验结果。

[打开交互图谱](https://binary-1024.github.io/agent-evolution/) · [阅读图册](output/pdf/agent-evolution.pdf) · [Markdown 大纲](agent-evolution.md) · [完整资料包](output/agent-evolution-bundle.zip)

## 如何阅读

- **看年代**　从 1943 年的目标反馈读到 2026 年的并行调度与长期运行。每个时期都列出当时的问题、并行方案与尚未解决的局限。
- **看技术**　从 5 类技术进入 25 条主分支和 80 组子分支。374 个节点各自附有机制、局限和原始资料。
- **做对照**　10 个专题辨析容易混淆的术语。70 组关系进一步区分了版本接续、具体实现、机制对照与互补方法。

以 [Swarm 与群体智能](https://binary-1024.github.io/agent-evolution/#compare/swarm) 为例。群体智能可以通过局部规则形成协调，OpenAI Swarm 用交接转移对话控制权，Kimi 的 PARL 则训练调度者分派并行任务。名称相近，决策权和执行方式各有不同。

## 下载

| 文件 | 用途 |
| --- | --- |
| [年代演进树](agent-evolution-timeline.png) | 放大查看每个时期同时发展的技术 |
| [技术全景树](agent-evolution.png) | 查看全部技术归属 |
| [42 页图册](output/pdf/agent-evolution.pdf) | 通过书签、内部跳转及 432 条资料链接阅读 |
| [离线交互版](agent-evolution.html) | 下载后用浏览器打开，可离线查阅正文 |
| [年代树 OPML](agent-evolution-timeline.opml) · [技术树 OPML](agent-evolution.opml) | 导入支持 OPML 的思维导图或大纲编辑器 |
| [结构化数据](data/atlas.json) | 完整节点、分类、关系和来源，可用于检索和补充 |

## 时间和证据

资料截至 2026 年 12 月 28 日，侧重大模型智能体，同时收录经典规划、控制、强化学习和分布式智能中的代表工作。

13 个时期按技术问题归纳，划分方式仅供阅读。313 个日期标记指向代表性论文、版本、产品公告或案例，有些概念出现得更早。另有 61 个通用概念与持续维护的项目归入跨期类别。树的父子关系表示分类，直接继承需要明确证据。

若要提出勘误或补充节点，请同时提供具体条目、建议改动及可核查的论文、规范、仓库或官方发布链接。
