[![Agent 评测与验证图谱 · Eval Atlas](assets/cover.png)](https://binary-1024.github.io/agent-evolution/evals/)

# Agent 评测与验证图谱

[**打开图谱**](https://binary-1024.github.io/agent-evolution/evals/)　·　[展开评测树](https://binary-1024.github.io/agent-evolution/evals/#tree/all)　·　[研读手册](https://binary-1024.github.io/agent-evolution/evals/read/)　·　[464 页 PDF](https://binary-1024.github.io/agent-evolution/output/pdf/eval-atlas.pdf)　·　[离线资料包](https://binary-1024.github.io/agent-evolution/evals/downloads/eval-atlas.zip)　·　[命令行工具](https://binary-1024.github.io/agent-evolution/evals/downloads/eval-kit.zip)

一笔 80 元的退款，助手说已办好。账本也对得上。为什么还要看流水？

- [验证 Verification](https://binary-1024.github.io/agent-evolution/evals/#node/verify)　第一份流水只退了一次。第二份退了两次，随后冲回一笔。期末净额相同，第二份违反了只退一次的约定。
- [用途确认 Validation](https://binary-1024.github.io/agent-evolution/evals/#node/validate)　顾客原本想换尺码，助手却退了款。就算一条规则都没违反，这份约定也可能选错了。
- [系统评估 Evaluation](https://binary-1024.github.io/agent-evolution/evals/#node/evaluate)　把助手放到下周的工单里，多少人能一次办完？换不同工具、遇到失败重试、交给另一个助手后，风险会怎样变化？

这三种问题需要不同的证据。本册以这套工作定义组织内容。建议从[核对一笔退款](https://binary-1024.github.io/agent-evolution/evals/#case/refund)开始，再走[第一次做 Agent 评测](https://binary-1024.github.io/agent-evolution/evals/#tour/start)。

## 从任务查方法

| 一条阅读路径 | 从哪里进入 | 该追问什么 |
| --- | --- | --- |
| 先看记录 | [十二份设计](https://binary-1024.github.io/agent-evolution/evals/#design) · [独立判读十二题](https://binary-1024.github.io/agent-evolution/evals/#practice) | 数据支持哪项结论？缺哪条记录就要暂缓？ |
| 按年代读 | [方法年表](https://binary-1024.github.io/agent-evolution/evals/#time) · [语音与改口](https://binary-1024.github.io/agent-evolution/evals/#history/voice) | 哪一代方法开始区分服务端停发和用户真正听到的静音？ |
| 跨场景对读 | [蜂群与转交](https://binary-1024.github.io/agent-evolution/evals/#parallel/swarm/handoff) · [递杯与语音](https://binary-1024.github.io/agent-evolution/evals/#parallel/cup/voice) | 局部步骤都对，整件事还会在哪里失败？ |
| 选试卷 | [τ-bench 和 τ²-bench](https://binary-1024.github.io/agent-evolution/evals/#bench/tau/tau2) · [两种双工语音基准](https://binary-1024.github.io/agent-evolution/evals/#bench/duplex/nextduplex) | 谁能改变环境，评什么，用哪些独立证据判定，哪些结论还不能下？ |
| 连续阅读 | [无脚本场景手册](https://binary-1024.github.io/agent-evolution/evals/read/design.html) · [场景方法树 OPML](downloads/designs.opml) | 怎样设置对照、揭示评分盲点，并在现场复核？ |

十二个场景覆盖退款、改期、出票、打印、研究引证、蜂群协作、转人工、代码合入、跨会话记忆、语音、模拟递杯和撤权。每条方法史挑选七个转折，合计 84 条解读，引用 76 份不同资料。空白年份表示未选入材料。年表按所引版本的公开时间排列，不能据此推断继承关系或研究热度。

## 十卷目录

| 卷 | 章节 | 概念 | 先解决的问题 |
| --- | --- | ---: | --- |
| [01 问题与任务契约](https://binary-1024.github.io/agent-evolution/evals/#tree/frame) | 01–03 | 27 | 谁定义成功？一次任务、一次运行、一套服务有什么区别？ |
| [02 试验环境与轨迹](https://binary-1024.github.io/agent-evolution/evals/#tree/world) | 04–06 | 27 | 怎样保留起点、工具反馈、交接与终态，区分重判、回放和重跑？ |
| [03 自动验证与验证器](https://binary-1024.github.io/agent-evolution/evals/#tree/verification) | 07–11 | 45 | 什么能证明操作生效？怎样检查先后关系、过程约束及验证器本身？ |
| [04 人工与模型评审](https://binary-1024.github.io/agent-evolution/evals/#tree/judgment) | 12–15 | 36 | 开放任务怎么给分，怎么抽检裁判，谁来处理分歧？ |
| [05 单项能力与协作](https://binary-1024.github.io/agent-evolution/evals/#tree/skills) | 16–20 | 45 | 调用、检索、记忆、规划和多人交接，哪一步让结果变了？ |
| [06 场景基准与工具链](https://binary-1024.github.io/agent-evolution/evals/#tree/arenas) | 21–26 | 56 | 代码、浏览器、客服、办公和具身工作各需什么试题与判据？ |
| [07 鲁棒性、安全与诚信](https://binary-1024.github.io/agent-evolution/evals/#tree/risks) | 27–29 | 27 | 场景改变还有效吗？助手看出自己正在考试会怎样？ |
| [08 统计、可靠性与价值](https://binary-1024.github.io/agent-evolution/evals/#tree/inference) | 30–33 | 37 | 重试、样本量与成本会怎样改变结论，最后替谁省了时间？ |
| [09 归因、上线与持续复核](https://binary-1024.github.io/agent-evolution/evals/#tree/release) | 34–36 | 27 | 怎样找到最早的偏差，决定上线或回退，把事故转成回归用例？ |
| [10 评测设计与独立复核](https://binary-1024.github.io/agent-evolution/evals/#tree/reviewing) | 37–41 | 46 | 题目有多大区分力？声音、屏幕、接触该怎样取证？缺失、漏跑和重复使用试卷会怎样影响结论？ |

41 章、123 个专题、373 篇概念短文。每篇给出问题、核心机制、例子、适用边界和依据。10 卷及各章、专题，加上 12 份场景设计、10 组[年代分析](https://binary-1024.github.io/agent-evolution/evals/#time)、17 条[问题路线](https://binary-1024.github.io/agent-evolution/evals/#tour)与 18 张[对照表](https://binary-1024.github.io/agent-evolution/evals/#compare)，共 231 篇分析。进展、编者判断和 2027–2028 年展望分列。

[关联图](https://binary-1024.github.io/agent-evolution/evals/#map/verify/evaluate)有 588 条附解释的关系。概念页与 [Agent 演进树](https://binary-1024.github.io/agent-evolution/)和[人工智能演进图谱](https://binary-1024.github.io/agent-evolution/ai/)分别有 257 和 192 处双向对应。按 `/` 或 `Ctrl / ⌘ + K` 搜索，左右键翻篇，`Esc` 返回。

## 试着改变一个条件

| 问题 | 动手操作 | 再读一条线 |
| --- | --- | --- |
| 谁来验证判定器 | [只查期末净额](https://binary-1024.github.io/agent-evolution/evals/#case/refund/audit)，再[强制照抄日历查询顺序](https://binary-1024.github.io/agent-evolution/evals/#case/calendar/audit) | [误放和误拒](https://binary-1024.github.io/agent-evolution/evals/#tour/audit-judge) |
| 引用能否支撑结论 | [对照现行版本、过时证据与缺失复核](https://binary-1024.github.io/agent-evolution/evals/#case/research) | [调查报告的证据链](https://binary-1024.github.io/agent-evolution/evals/#tour/research-path) |
| 蜂群是否更可靠 | [谁发了第二份](https://binary-1024.github.io/agent-evolution/evals/#case/swarm)，[把四名成员改成八名](https://binary-1024.github.io/agent-evolution/evals/#lab/parallel) | [协作与归因](https://binary-1024.github.io/agent-evolution/evals/#tour/team) |
| 没执行也能得满分吗 | [核对人工队列是否接手](https://binary-1024.github.io/agent-evolution/evals/#case/handoff) | [客服逐站排查](https://binary-1024.github.io/agent-evolution/evals/#tour/tools-path) |
| 测试全绿就能合入吗 | [维护者拒绝、待审与测试退化](https://binary-1024.github.io/agent-evolution/evals/#case/patch) | [代码全绿以后](https://binary-1024.github.io/agent-evolution/evals/#tour/coding-path) |
| 多试几次，可靠性提高了吗 | [pass@k 与 pass^k](https://binary-1024.github.io/agent-evolution/evals/#lab/pass)，[谁来挑中好答案](https://binary-1024.github.io/agent-evolution/evals/#lab/chooser) | [重复运行](https://binary-1024.github.io/agent-evolution/evals/#tour/repeat) |
| 零事故够不够上线 | [算单侧上界](https://binary-1024.github.io/agent-evolution/evals/#lab/zero)，[试一种发布门槛](https://binary-1024.github.io/agent-evolution/evals/#lab/gate) | [发布判断](https://binary-1024.github.io/agent-evolution/evals/#tour/release-path) |
| 用户何时听到静音 | [在第 300 毫秒停声](https://binary-1024.github.io/agent-evolution/evals/#design/voice/2) · [改变播放缓冲](https://binary-1024.github.io/agent-evolution/evals/#lab/silence) | [一句打断的四个时刻](https://binary-1024.github.io/agent-evolution/evals/#tour/clock-path) |
| 两边都漏跑怎么办 | [试着补齐分母](https://binary-1024.github.io/agent-evolution/evals/#lab/absent) · [考虑抽查比例](https://binary-1024.github.io/agent-evolution/evals/#lab/audit-share) | [独立复核](https://binary-1024.github.io/agent-evolution/evals/#tour/plan-path) |
| 少测一些题可以吗 | [试试单题的区分力](https://binary-1024.github.io/agent-evolution/evals/#lab/item) | [选择测量方法](https://binary-1024.github.io/agent-evolution/evals/#tree/measurement) |

[基准选读](https://binary-1024.github.io/agent-evolution/evals/#bench)按 8 类工作场景整理 77 项基准。可以组合关键词和证据类型查找任务、验收方法、遗漏与原文。[24 组实验](https://binary-1024.github.io/agent-evolution/evals/#lab)均可编辑参数、切换对照、分享当前参数与复原，文字版保留两组输入、公式与观察。

## 本地验证与评测

[浏览器工作台](https://binary-1024.github.io/agent-evolution/evals/#work)可直接读取脱敏的 JSON 任务契约和 JSONL 运行记录。编辑、判定和导出都在页面中完成。工具检查事件次数、先后与撤回、末次状态、动作范围和响应时限，输出通过、失败、待核和无效四类结果。按版本和任务分别列出未测项目、缺证范围、每次通过成本与 P95 耗时。

在仓库根目录也能运行同一套程序，无需模型、密钥或第三方包。

```sh
node evals/kit/evaluate.mjs > report.json
node evals/kit/evaluate.mjs --audit evals/kit/labels.json > audit.json
node evals/kit/evaluate.mjs evals/kit/contracts.json evals/kit/pairs.jsonl > paired.json
node evals/kit/evaluate.mjs --plan evals/kit/plan.json > plan-report.json
```

[逐对比较两版](https://binary-1024.github.io/agent-evolution/evals/#work/pairs)将教学案例重新组合成 10 组任务实例。已判部分两版通过率相同，却有 2 组退化、2 组改善。筛选退化条目，展开两版的证据，留意哪些是没做对，哪些是没有完整记录。`pair` 指定配对，不按文件顺序凑对。

[发布审查](https://binary-1024.github.io/agent-evolution/evals/#work/plan)演示先登记实例，再逐对核对的区别。最后一条命令使用 16 组的排程和 26 条回传记录，预期返回 1。两边能判的 10 组里，5 组改善、2 组退化，净增 30 个百分点。但 P02 重复退款、P05 重复发送，均是必过失败。P15 和 P16 两边都没回传，按已回传记录配对会漏掉它们。保留已知结果，补齐后的净差范围为 0 至 50 个百分点，未计抽样不确定性。

[换用修订版](https://binary-1024.github.io/agent-evolution/evals/#work/retest)时仍须补证。[补齐后](https://binary-1024.github.io/agent-evolution/evals/#work/complete)通过 15/16，P06 仍失败。示例允许送审，最终决策需人工复核。三轮复用了教学样本，修订版本与重跑同时发生，无法单独估计修复的净收益。[标注复核](https://binary-1024.github.io/agent-evolution/evals/#work/audit)可另行导入外部标注，按四类结果复查判定器。

[工具说明](kit/README.md)含最小接入例、标注格式、统计口径、命令行退出码与限制。12 份契约和 54 条记录均为教学样例，刻意收录反例和缺证。预期为 14 条通过、26 条失败、12 条待核、2 条无效。这个比例无法估算产品表现。**工具只能核对显式规则。** 真实接入还需独立采集事件、核对排程、确认观察窗口和权限。代码任务读取外部测试结果，调研任务读取独立审读记录。

## 离线与证据

- [单文件交互版](downloads/atlas.html)含完整正文、案例、工作台、搜索、关联图和实验。解压 [完整资料包](downloads/eval-atlas.zip) 后可在本机断网打开。原文和跨册链接需联网。
- [464 页 PDF](../output/pdf/eval-atlas.pdf)附 835 个书签。第 3–4 页是目录，第 5–29 页是场景设计与方法史，第 30 页审查发布，第 31–36 页可打印作答，第 37 页核对答案。正文从第 38 页开始。年代、路线、对照、实验、案例、基准与资料索引从第 335、349、367、386、411、425、448 页开始。
- 按主题下载[全景长图](downloads/tree.png)、[评测树 OPML](downloads/tree.opml)，按年代下载[年代长图](downloads/timeline.png)、[年代树 OPML](downloads/timeline.opml)。另有[场景方法树](downloads/designs.opml)，含验收条件、文献、试验记录和判定说明。另有 [Markdown](downloads/atlas.md) 和 [JSON](data/atlas.json)。
- 选材截至 2026-12-29。[333 份资料](https://binary-1024.github.io/agent-evolution/evals/#sources)包含论文、预印本、教材、工程研究、规范和维护方文档。每条可反查到使用位置。时间取代表性文献或对应版本。年份不主张发明优先权，连线不代表因果。跨论文的成绩须先核对版本、抽样、预算和判定器。产品公告仅适用于其披露条件。

## 内容维护

从仓库根目录运行。常规构建用 Node.js 18+ 和 Python 3.8+。生成文件已提交，克隆后可直接预览。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开[本地预览](http://127.0.0.1:8000/evals/)。不要直接打开联网版的 index.html，断网请用 downloads/atlas.html。

1. 章节与概念在 [src/](src/) 的编号文本中，`@` 行为章，`#` 行为专题。其余各行按编号、名称、别名、年份标记、资料编号、问题、原理、例子、边界排列。`=` 取首份资料年份，`–` 表示跨期。链接依赖稳定编号。
2. 卷、年代、路线、对照与关联分别位于 `domains.txt`、`eras.txt`、`tour.txt`、`compare.txt`、`links.txt`。基准条目来自 `benchmarks.txt`，所引资料必须同时出现在概念正文中。`agents.txt` 和 `models.txt` 定义跨册对应。`sources.json` 只收实际使用的来源。保留已有的 `source-order.txt` 顺序，新来源末尾追加。
3. 修改 [kit/](kit/) 的契约或运行后，另行复核 [cases.json](src/cases.json) 的解释和标注。`labels.json` 由这些标注生成。`pairs.txt` 指定用于两版对照的教学样本，构建时输出 `pairs.jsonl`。`designs.txt` 维护场景分析、跨册读法与七个转折，`evidence.mjs` 统一生成事件读法和练习选题。`slices.json` 和 `schedule.txt` 生成三轮教学演练，其中第一轮输出 `kit/plan.json` 和 `kit/scheduled.jsonl`，另两轮共用 `kit/plan-b2.json`，各自输出 `retest.jsonl` 和 `complete.jsonl`。实验定义和算例在 [labs.js](assets/labs.js)。`node scripts/evals.mjs` 从同一套内容输出静态手册、交互版、离线版、文本、图谱数据和跨册链接。
4. `npm run build` 同步三册网页、手册和资料包。`npm test` 复核生成物、引用、跨册链接、OPML、CLI、实验和资料包摘要。内容计数变化时请同步更新 [版本检查](../scripts/check-evals.mjs) 和文档。
5. 修改正文、插图、标题字或印刷脚本后，请按[印刷环境说明](../models/README.md#重新制作印刷版)准备字体与工具。`npm run build:print` 重建三册印刷品，逐页核验后生成摘要与资料包。只修改本册时可用 `npm run print:evals` 后接 `npm run build`。
6. `npm run test:browser` 通过真实浏览器测试三册、跨册入口和离线流程。`npm run test:print` 独立检查导出的 PDF 和长图。发布后可运行 `python3 scripts/evals/browser.py --site https://binary-1024.github.io/agent-evolution/evals/`。

[勘误与反馈](https://github.com/binary-1024/agent-evolution/issues/new)请附条目、修改建议与可核查资料。请勿附用户数据、令牌或未经脱敏的轨迹。
