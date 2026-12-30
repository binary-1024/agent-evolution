[![Agent Atlas · AI Agent 演进图谱，1943 至 2026 年](assets/cover.png)](https://binary-1024.github.io/agent-evolution/)

[打开交互图谱](https://binary-1024.github.io/agent-evolution/)　·　[展开完整树](https://binary-1024.github.io/agent-evolution/#tree/nodes)　·　[研读手册](https://binary-1024.github.io/agent-evolution/read/)　·　[589 页图册](https://binary-1024.github.io/agent-evolution/output/pdf/agent-evolution.pdf)　·　[完整离线包](https://binary-1024.github.io/agent-evolution/output/agent-evolution-bundle.zip)

# AI Agent 演进图谱

一台机器怎样决定下一步？把任务交给别人之后，谁还能改变决定？任务中断又重启，怎样知道上一封信究竟有没有寄出？

三册可以从同一个问题读起。第一册看[智能体怎样组织行动](https://binary-1024.github.io/agent-evolution/)，第二册追溯[人工智能的原理和方法](https://binary-1024.github.io/agent-evolution/ai/)，第三册讨论[评测方法怎样演进](https://binary-1024.github.io/agent-evolution/evals/)。

## 第一册 · 从一封信读懂 Swarm

研究员写稿，编辑复核，主控寄信。每个人都完成了自己的工作，客户却收到了两封信。

1. [先做一次决定](https://binary-1024.github.io/agent-evolution/#case/swarm)。试试把每个人限制为只能发一封，核对个人约束和团队约束的差异。
2. [重放四条记录](https://binary-1024.github.io/agent-evolution/#lab/swarm)。只核对批准的稿件版本，仍会重复寄出。再[限制发送人](https://binary-1024.github.io/agent-evolution/#lab/swarm/0-1-1)，看看哪两条记录变成零封。拦住错误后，还欠客户一次有效交付。
3. [区分几种 Swarm](https://binary-1024.github.io/agent-evolution/#compare/swarm)。鸟群根据邻居调整方向，OpenAI Swarm 转交当前角色，Kimi PARL 让调度者分配并行工作。顺着[Swarm 到 Agents SDK](https://binary-1024.github.io/agent-evolution/#lineage/swarm/sdk)读一次有来源支持的接续。
4. [把多智能体协作与可信治理并排读](https://binary-1024.github.io/agent-evolution/#time/team/trust)。再到第二册观察[蜂群如何找到新出口](https://binary-1024.github.io/agent-evolution/ai/#cross/swarm)，到第三册[逐项核对原始事件](https://binary-1024.github.io/agent-evolution/evals/#case/swarm)。第一册和第三册使用同一组教学记录。

### 十二条主线

[主线树](https://binary-1024.github.io/agent-evolution/#tree/nodes)将 426 篇短文各放一次。[演进年表](https://binary-1024.github.io/agent-evolution/#time/all)从中选出 100 个转折点，点表格中的圆圈可直接读到对应时期。点主线看完整分析，也可以在案例中选择做法、修改实验条件，再查技术原理。

| 主线 | 先问一个问题 | 短文 | 转折 | 案例与实验 |
| --- | --- | ---: | ---: | --- |
| [01　智能体理论](https://binary-1024.github.io/agent-evolution/#tree/agency) | 谁在决定下一步？ | 26 | [8 处](https://binary-1024.github.io/agent-evolution/#time/agency) | [读书会换房](https://binary-1024.github.io/agent-evolution/#case/intent) · [试验](https://binary-1024.github.io/agent-evolution/#lab/intent) |
| [02　感知与环境](https://binary-1024.github.io/agent-evolution/#tree/sense) | 看见一张截图，就知道发生了什么吗？ | 31 | [8 处](https://binary-1024.github.io/agent-evolution/#time/sense) | [消失的订单](https://binary-1024.github.io/agent-evolution/#case/window) · [试验](https://binary-1024.github.io/agent-evolution/#lab/window) |
| [03　推理与规划](https://binary-1024.github.io/agent-evolution/#tree/plan) | 新情况出现，原计划还剩几步可用？ | 34 | [9 处](https://binary-1024.github.io/agent-evolution/#time/plan) | [被封的走廊](https://binary-1024.github.io/agent-evolution/#case/detour) · [试验](https://binary-1024.github.io/agent-evolution/#lab/detour) |
| [04　记忆与知识](https://binary-1024.github.io/agent-evolution/#tree/memory) | 记住了旧地址，怎样学会不用它？ | 44 | [8 处](https://binary-1024.github.io/agent-evolution/#time/memory) | [失效的地址](https://binary-1024.github.io/agent-evolution/#case/address) · [试验](https://binary-1024.github.io/agent-evolution/#lab/address) |
| [05　工具与行动](https://binary-1024.github.io/agent-evolution/#tree/tools) | 能生成正确参数，离办成事还有多远？ | 38 | [9 处](https://binary-1024.github.io/agent-evolution/#time/tools) | [最后一张票](https://binary-1024.github.io/agent-evolution/#case/booking) · [试验](https://binary-1024.github.io/agent-evolution/#lab/booking) |
| [06　学习与自我改进](https://binary-1024.github.io/agent-evolution/#tree/learning) | 改过一次错，换个场景还会吗？ | 41 | [9 处](https://binary-1024.github.io/agent-evolution/#time/learning) | [歪掉的盒盖](https://binary-1024.github.io/agent-evolution/#case/lesson) · [试验](https://binary-1024.github.io/agent-evolution/#lab/lesson) |
| [07　多智能体协作](https://binary-1024.github.io/agent-evolution/#tree/team) | 把任务交出去，也交出了决定权吗？ | 51 | [9 处](https://binary-1024.github.io/agent-evolution/#time/team) | [同一封信寄了两次](https://binary-1024.github.io/agent-evolution/#case/swarm) · [试验](https://binary-1024.github.io/agent-evolution/#lab/swarm) |
| [08　运行与恢复](https://binary-1024.github.io/agent-evolution/#tree/runtime) | 进度能恢复，已经寄出的信怎么办？ | 27 | [8 处](https://binary-1024.github.io/agent-evolution/#time/runtime) | [断线的印刷单](https://binary-1024.github.io/agent-evolution/#case/receipt) · [试验](https://binary-1024.github.io/agent-evolution/#lab/receipt) |
| [09　具身智能](https://binary-1024.github.io/agent-evolution/#tree/body) | 人缩回手，机器人该不该松开杯子？ | 14 | [8 处](https://binary-1024.github.io/agent-evolution/#time/body) | [递到一半的水杯](https://binary-1024.github.io/agent-evolution/#case/cup) · [试验](https://binary-1024.github.io/agent-evolution/#lab/cup) |
| [10　人机协作](https://binary-1024.github.io/agent-evolution/#tree/human) | 一句“对”，究竟同意了什么？ | 16 | [8 处](https://binary-1024.github.io/agent-evolution/#time/human) | [改口的语音指令](https://binary-1024.github.io/agent-evolution/#case/revision) · [试验](https://binary-1024.github.io/agent-evolution/#lab/revision) |
| [11　系统工程](https://binary-1024.github.io/agent-evolution/#tree/engineering) | 两个补丁单独都对，合起来为什么错了？ | 71 | [8 处](https://binary-1024.github.io/agent-evolution/#time/engineering) | [补丁合并以后](https://binary-1024.github.io/agent-evolution/#case/release) · [试验](https://binary-1024.github.io/agent-evolution/#lab/release) |
| [12　可信与治理](https://binary-1024.github.io/agent-evolution/#tree/trust) | 昨天给的权限，今天还能用吗？ | 33 | [8 处](https://binary-1024.github.io/agent-evolution/#time/trust) | [临时授权已撤回](https://binary-1024.github.io/agent-evolution/#case/revoke) · [试验](https://binary-1024.github.io/agent-evolution/#lab/revoke) |

[沿谱系查找联系](https://binary-1024.github.io/agent-evolution/#lineage/swarm)可选任意起点和终点。554 条联系逐条附有解释，区分接续、实现、重现、对照与互补。路径按联系条数取最短，可以逆向阅读。只有“接续”的箭头表示先后，路径本身不足以证明继承关系。

按 `/` 或 `⌘ K`、`Ctrl K` 搜索名称、别名、年份、案例、实验与资料编号。试试 `Swarm`、`MCP`、`2024.10`、`#212`。在短文里用左右键翻篇，按 `Esc` 返回。在年表中可用方向键移动。复制案例或实验链接会保留选择和参数。

## 第二册 · 人工智能演进图谱

[**进入人工智能图谱**](https://binary-1024.github.io/agent-evolution/ai/)　·　[演进年表](https://binary-1024.github.io/agent-evolution/ai/#time)　·　[目录与构建说明](models/)　·　[793 页图册](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf)　·　[完整离线包](https://binary-1024.github.io/agent-evolution/models/downloads/model-atlas.zip)

“把红杯递给我。”如果桌上有两只红杯，先问哪一只。如果接杯的人缩了手，先别松开。辨认目标、听懂指代、寻找路径、感受受力和核实交付，各有一段技术史。第二册沿 24 个领域回看 271 个转折，在 12 个案例里观察它们如何合作。

- [第一次读人工智能](https://binary-1024.github.io/agent-evolution/ai/#tour/first-ai)　用 13 站串起推理、学习、感知和行动。也可以展开 [14 卷技术树](https://binary-1024.github.io/agent-evolution/ai/#tree/all)，直接查阅 68 章里的 870 篇概念短文。
- [从一只杯子开始](https://binary-1024.github.io/agent-evolution/ai/#cross/cup)　跟着七个领域分解一次交接，再试试[夹爪为什么来回摆](https://binary-1024.github.io/agent-evolution/ai/#lab/servo)。
- [把两段历史放在一起](https://binary-1024.github.io/agent-evolution/ai/#parallel/vision/language)　先看视觉与语言在哪些年份各自改变，再比较[多模态与具身智能](https://binary-1024.github.io/agent-evolution/ai/#parallel/multimodal/embodied)。
- [蜂群如何找到新出口](https://binary-1024.github.io/agent-evolution/ai/#cross/swarm)　观察局部信息怎样影响整个群体，对照[群集、群体搜索与代理交接](https://binary-1024.github.io/agent-evolution/ai/#compare/many)。
- [基础模型与系统工程](https://binary-1024.github.io/agent-evolution/ai/#field/engineering)　从数据、计算和服务读到[模型谱系](https://binary-1024.github.io/agent-evolution/ai/#lineage)。此前分享的 `/models/` 入口、章节、概念和资料链接继续可用。

## 第三册 · Agent 评测演进图谱

[**进入技术演进**](https://binary-1024.github.io/agent-evolution/evals/)　·　[演进简史](https://binary-1024.github.io/agent-evolution/evals/#overview)　·　[五个视角](https://binary-1024.github.io/agent-evolution/evals/#lens)　·　[技术年表](https://binary-1024.github.io/agent-evolution/evals/#time)　·　[研读手册](https://binary-1024.github.io/agent-evolution/evals/read/)　·　[569 页图册](https://binary-1024.github.io/agent-evolution/output/pdf/eval-atlas.pdf)　·　[离线包](https://binary-1024.github.io/agent-evolution/evals/downloads/eval-atlas.zip)

两位助手都说“改签成功”。一家只生成了回复，另一家确实改了订单，却在付款之后才征求同意。比对文字、读取数据库、核对授权顺序，能分辨的错误各不相同。

- [沿技术史读](https://binary-1024.github.io/agent-evolution/evals/#evolution)。从语义指标、可执行测试到轨迹验证、模型裁判、团队归因与线上监测，24 条主线、181 个文献转折。可以[按年份并读终态与轨迹](https://binary-1024.github.io/agent-evolution/evals/#duet/state/trajectory)，或下载[技术演进长图](https://binary-1024.github.io/agent-evolution/evals/downloads/methods.png)。
- [从五个视角读同一项评测](https://binary-1024.github.io/agent-evolution/evals/#lens)。对象回答测谁，维度说明关心什么性质，内容界定任务，方法交代如何判断，难点提醒哪些证据还不够。五个视角下有 50 个分类。可[对照任意两个视角](https://binary-1024.github.io/agent-evolution/evals/#matrix/dimension/method)，也可[交叉查找技术史和基准](https://binary-1024.github.io/agent-evolution/evals/#catalog/team.efficiency.simulate)。
- [沿概念树读](https://binary-1024.github.io/agent-evolution/evals/#tree/all)。11 卷、44 章、132 个专题、400 篇概念短文和 357 份资料。可从[模型裁判](https://binary-1024.github.io/agent-evolution/evals/#evolution/judge)追溯到[裁判偏差](https://binary-1024.github.io/agent-evolution/evals/#lens/challenge/bias)，再看[基准索引](https://binary-1024.github.io/agent-evolution/evals/#bench)中实际采用的评分方法。
- [实践附录](https://binary-1024.github.io/agent-evolution/evals/#studio)保留场景分析、判读练习、实验和本地工作台。详见[第三册目录与构建说明](evals/)。

## 第一册研读手册

[目录](https://binary-1024.github.io/agent-evolution/read/)　·　[卷首](https://binary-1024.github.io/agent-evolution/read/#chapter-prelude)　·　[多智能体协作](https://binary-1024.github.io/agent-evolution/read/#track-team)　·　[2026 年下半年](https://binary-1024.github.io/agent-evolution/read/era-managed.html)　·　[离线全书](https://binary-1024.github.io/agent-evolution/output/agent-atlas-reader.html)

每个节点有一篇短文，包含核心思想、日常或工程例子、实现机制、适用边界与出处。切换到「详读」可从每组标题进入分析。手册收录 426 篇短文和 272 篇分析，后者包括一篇卷首及下列内容。

| 阅读路径 | 收录内容 |
| --- | --- |
| [十二条主线](https://binary-1024.github.io/agent-evolution/read/#tracks) | 12 篇主线分析，含文献转折、决策案例、实验算例和跨册阅读 |
| [原有技术分类](https://binary-1024.github.io/agent-evolution/read/#catalog-base) | 5 条主干、25 个分支和 93 组专题的分析 |
| [年代回看](https://binary-1024.github.io/agent-evolution/read/#by-era) | 13 个时期、1 章跨期实践和 72 组分析 |
| [概念对照](https://binary-1024.github.io/agent-evolution/read/#by-compare) | 10 个专题、10 张速查表与 40 组分析，点击表格第一列可读对应小节 |

也可以从[一通客服电话](https://binary-1024.github.io/agent-evolution/read/collective.html#node-swarm)读起，再看[关键步骤](https://binary-1024.github.io/agent-evolution/read/collective.html#node-critical)，算一算并行省下多少等待时间。另有[工具、协议和技能](https://binary-1024.github.io/agent-evolution/read/compare-interfaces.html)、[RAG、上下文与记忆](https://binary-1024.github.io/agent-evolution/read/compare-knowledge.html)和[如何判断真的进步](https://binary-1024.github.io/agent-evolution/read/compare-measure.html)。

### 下载与离线阅读

| 文件 | 用途 |
| --- | --- |
| [完整资料包](https://binary-1024.github.io/agent-evolution/output/agent-evolution-bundle.zip) | 含下列文件、55 份章节数据、字体许可和[阅读说明](scripts/bundle-notes.md) |
| [单文件交互图谱](https://binary-1024.github.io/agent-evolution/agent-evolution.html) | 下载后用浏览器打开，可断网读 426 篇短文、看年表和谱系、做案例和 12 项实验 |
| [单文件研读手册](https://binary-1024.github.io/agent-evolution/output/agent-atlas-reader.html) | 离线连读全部短文与分析，可检索正文，查看对照表和预先算好的实验结果 |
| [589 页 PDF](https://binary-1024.github.io/agent-evolution/output/pdf/agent-evolution.pdf) | 以书签和页内链接跳转。第 4 页是年表，第 173 页起读多智能体协作，第 458 页对照 Swarm，第 559 页起查资料 |
| [技术全景树](https://binary-1024.github.io/agent-evolution/agent-evolution.png) · [年代演进长图](https://binary-1024.github.io/agent-evolution/agent-evolution-timeline.png) | 放大查看，三位概念编号与图册一致 |
| [主线 OPML](https://binary-1024.github.io/agent-evolution/agent-evolution.opml) · [年代 OPML](https://binary-1024.github.io/agent-evolution/agent-evolution-timeline.opml) | 导入思维导图或大纲工具。备注含短文、机制、局限、关系与引用 |
| [Markdown](agent-evolution.md) · [索引与案例](data/atlas.json) · [章节正文](data/essays/) | 适合阅读、检索与程序处理 |

跨册跳转、在线手册和外部原文需要联网。两份单文件版各自包含字体和正文，可以单独保存。

### 时间和证据

第一册资料截至 **2026 年 12 月 28 日**。回溯经典控制、规划、强化学习、分布式智能与人机协作，重点考察这些问题在大模型智能体中的新解法。保留既有 374 篇短文，增补 52 篇。此前分享的概念、分支、时期与对照链接继续可用。

- [完整年代树](https://binary-1024.github.io/agent-evolution/#era/origins)中，365 个日期指向所选论文、版本、公告或案例，概念可能更早出现。另有 [61 个跨期条目](https://binary-1024.github.io/agent-evolution/#era/shared)。时期长度与取样密度不同，空格只表示本期没有选录，不能据篇数推断研究热度。
- [资料索引](https://binary-1024.github.io/agent-evolution/#sources/all)沿用 001–432，收录[手册增补 433–442](https://binary-1024.github.io/agent-evolution/read/#supplement)，新增文献为 443–494。资料编号和概念编号分开使用。项目文档与厂商公告说明特定实现，性能需要在给定任务、预算与环境中独立评估。外站可能改版或限制访问。
- 案例与实验使用简化条件，在浏览器本地演算，不调用模型或外部工具。近期进展列出阅读线索，编者判断和 2027–2028 年预测单列，附可继续检验的观察指标。

[提出勘误](https://github.com/binary-1024/agent-evolution/issues/new)时，请附条目、建议改法和可核对的论文、规范、仓库或官方发布链接。

## 本地预览与维护

GitHub Pages 从 `main` 分支根目录发布。仓库包含预先生成的网页、手册和图册。日常构建使用 Node.js 18+、Python 3.8+ 和标准库，无需安装前端依赖。从仓库根目录执行以下命令。

```sh
npm run build
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

打开[本地图谱](http://127.0.0.1:8000/)或[本地手册](http://127.0.0.1:8000/read/)。首页通过 HTTP 读取数据，直接双击请用单文件版。

- [data/atlas.json](data/atlas.json) 保存分类、节点、来源、技术联系、主线和案例。`tracks[].groups` 按分支 ID 和从零起算的组号引用 `families`。每个节点在技术树、主线树和年代树各出现一次。保持 ID、原有组序与资料编号稳定。
- [data/essays/](data/essays/) 中的 `entries` 按节点 ID 收录短文，`groups` 按组序保存分析，`links` 指向相关概念。[手册增补资料](data/reading-sources.json)须与主索引中的对应记录一致。
- [model.js](assets/model.js) 负责分类、检索、路径与路由。[canopy.js](assets/canopy.js) 绘制首页树。[journeys.js](assets/journeys.js) 管理年表、谱系、案例和实验视图。[experiments.js](assets/experiments.js) 与 [plates.js](assets/plates.js) 提供演算和插图。[agent-data.mjs](scripts/agent-data.mjs) 从后两册提取标题和四条教学记录。
- `npm run build` 同步三册静态内容、手册、单文件、OPML、Markdown 与资料包，并核对印刷文件摘要。`npm test` 复核分类、案例、实验边界、资料反查、站内链接和导出内容。`npm run test:agents` 可单独验证第一册。默认测试不向第三方资料站点发送请求。

### 排印与浏览器检查

按[印刷环境说明](models/README.md#重新制作印刷版)准备 Playwright、Chromium、PyMuPDF、Pillow、ReportLab、FontTools、Brotli 和两份中文字体。`MODEL_ATLAS_FONTS` 可指定字体目录，`ATLAS_CHROMIUM` 可指定浏览器。字体随站点或印刷版分发，许可见 [Newsreader](assets/fonts/newsreader-OFL.txt)、[Noto Serif SC](assets/fonts/notoserifsc-OFL.txt) 和 [Noto Sans SC](models/assets/notosanssc-OFL.txt)。

- 修改第一册内容、插图或排印程序后，先运行 `npm run print:agents`，再运行 `npm run build` 和 `npm test`。排印命令重建字体、分享图、两张长图与 PDF，逐页检查后记录[印刷清单](data/print.json)。三册一起重排可用 `npm run build:print`。
- `npm run test:print` 复核三册 PDF 的文字、书签、页码、链接和图片。`npm run test:browser` 用 Chromium 检查三册交互、手册、跨册链接、窄屏和离线版。
- 复核线上第一册可用 `python3 scripts/agent/browser.py --site https://binary-1024.github.io/agent-evolution/`，附加 `--full` 检查全部短文和多种屏宽。第二、三册的维护步骤分别见[人工智能图谱](models/README.md)和[评测演进图谱](evals/README.md)。
