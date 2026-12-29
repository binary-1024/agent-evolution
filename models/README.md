[![人工智能演进图谱 · 从 1763 年的数学前史到 2026 年](assets/cover.png)](https://binary-1024.github.io/agent-evolution/ai/)

# 人工智能演进图谱

[**在线图谱**](https://binary-1024.github.io/agent-evolution/ai/)　·　[演进年表](https://binary-1024.github.io/agent-evolution/ai/#time)　·　[研读手册](https://binary-1024.github.io/agent-evolution/models/read/)　·　[PDF](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf)　·　[完整资料包](https://binary-1024.github.io/agent-evolution/models/downloads/model-atlas.zip)　·　[Agent 演进树](https://binary-1024.github.io/agent-evolution/)　·　[Agent 评测与验证](https://binary-1024.github.io/agent-evolution/evals/)

同一句“把红杯递给我”，可以出三道不同的题。

- **哪只杯子？** 把红杯与白杯换个位置。系统是看见了红色，还是记住了昨天的坐标？
- **怎么过去？** 在桌上加一只花瓶。相机仍能认出杯子，机械臂需要重新找一条肘部也不会撞上的路。
- **什么时候松手？** 人把手缩了回去。伸到正确位置的手臂还要判断对方有没有接稳。

[这次交接](https://binary-1024.github.io/agent-evolution/ai/#cross/cup)牵涉七个领域。沿[第一次读人工智能](https://binary-1024.github.io/agent-evolution/ai/#tour/first-ai)走 13 站，可以看到符号推理、统计学习、深度网络、强化学习和反馈控制各自承担什么工作。若只想找一本书的某一页，从[手册目录](https://binary-1024.github.io/agent-evolution/models/read/)进入。

## 从领域读历史

同一个概念可以进入几条历史。例如[双目视觉](https://binary-1024.github.io/agent-evolution/ai/#node/stereo)同时属于计算机视觉、三维视觉与具身智能。每条线给出代表文献、发生的变化、例子、当前进展、编者判断和可检验的展望。

| 研究方向 | 领域史 |
| --- | --- |
| 感知与交流 | [自然语言处理](https://binary-1024.github.io/agent-evolution/ai/#field/language)　·　[计算机视觉](https://binary-1024.github.io/agent-evolution/ai/#field/vision)　·　[语音与听觉](https://binary-1024.github.io/agent-evolution/ai/#field/audio)　·　[多模态学习](https://binary-1024.github.io/agent-evolution/ai/#field/multimodal) |
| 生成与空间 | [图像生成与编辑](https://binary-1024.github.io/agent-evolution/ai/#field/images)　·　[视频理解与生成](https://binary-1024.github.io/agent-evolution/ai/#field/video)　·　[三维视觉与空间智能](https://binary-1024.github.io/agent-evolution/ai/#field/spatial)　·　[仿真与世界模型](https://binary-1024.github.io/agent-evolution/ai/#field/worlds) |
| 行动与协作 | [具身智能与机器人](https://binary-1024.github.io/agent-evolution/ai/#field/embodied)　·　[智能体与协作](https://binary-1024.github.io/agent-evolution/ai/#field/agents)　·　[博弈、激励与机制](https://binary-1024.github.io/agent-evolution/ai/#field/games)　·　[认知、人机协作与治理](https://binary-1024.github.io/agent-evolution/ai/#field/people) |
| 计算与推理 | [数学、信息与计算](https://binary-1024.github.io/agent-evolution/ai/#field/math)　·　[符号推理与知识](https://binary-1024.github.io/agent-evolution/ai/#field/logic)　·　[概率推断与因果](https://binary-1024.github.io/agent-evolution/ai/#field/inference)　·　[搜索、规划与决策](https://binary-1024.github.io/agent-evolution/ai/#field/planning) |
| 经验与学习 | [机器学习](https://binary-1024.github.io/agent-evolution/ai/#field/learning)　·　[神经网络与深度学习](https://binary-1024.github.io/agent-evolution/ai/#field/neural)　·　[强化学习](https://binary-1024.github.io/agent-evolution/ai/#field/rl)　·　[进化计算与群体智能](https://binary-1024.github.io/agent-evolution/ai/#field/evolution) |
| 工程与求证 | [基础模型与系统工程](https://binary-1024.github.io/agent-evolution/ai/#field/engineering)　·　[数学推理与程序发现](https://binary-1024.github.io/agent-evolution/ai/#field/proof)　·　[科学发现与预测](https://binary-1024.github.io/agent-evolution/ai/#field/science)　·　[评测、解释与验证](https://binary-1024.github.io/agent-evolution/ai/#field/evaluation) |

- **按时期读**　[全景年表](https://binary-1024.github.io/agent-evolution/ai/#time)把 24 个领域的 271 个文献转折放在同一组 19 个时期里。点列头读背景，点行名读领域，点圆点看当期工作。试读 [1955 年提案与 1956 年逻辑理论机](https://binary-1024.github.io/agent-evolution/ai/#time/era-action/logic)。另有 [114 个跨期概念](https://binary-1024.github.io/agent-evolution/ai/#time/era-cross)。
- **选两条线并排读**　可选 276 种组合，按所引文献年份对齐，另列共同概念、直接关联和共同案例。例如[视觉与语言](https://binary-1024.github.io/agent-evolution/ai/#parallel/vision/language)、[多模态与具身](https://binary-1024.github.io/agent-evolution/ai/#parallel/multimodal/embodied)、[视频与世界模型](https://binary-1024.github.io/agent-evolution/ai/#parallel/video/worlds)、[规划与强化学习](https://binary-1024.github.io/agent-evolution/ai/#parallel/planning/rl)。
- **从具体任务读**　[12 个交汇案例](https://binary-1024.github.io/agent-evolution/ai/#cross)把任务拆成 62 项分工。可以从[会议翻译](https://binary-1024.github.io/agent-evolution/ai/#cross/meeting)、[只改一把伞](https://binary-1024.github.io/agent-evolution/ai/#cross/umbrella)、[蜂群改道](https://binary-1024.github.io/agent-evolution/ai/#cross/swarm)或[机器证明](https://binary-1024.github.io/agent-evolution/ai/#cross/proofreader)进入。

## 从技术查原理

技术树给每个概念一个固定位置，卷号便于引用。机器学习关心怎样从经验中改进，深度学习关心怎样分层学习表示，强化学习研究怎样利用行动后果改进决策。它们可以用在同一个系统里。另见[规则、概率、网络与演化](https://binary-1024.github.io/agent-evolution/ai/#compare/ways)。

| 卷 | 章节 | 篇数 | 先问一个问题 |
| --- | --- | ---: | --- |
| [01 机器学习](https://binary-1024.github.io/agent-evolution/ai/#tree/learners) | 01–05 | 84 | 机器究竟从样本里学到了什么？ |
| [02 深度学习](https://binary-1024.github.io/agent-evolution/ai/#tree/neural) | 06–10 | 76 | 复杂的特征可以由机器自己学吗？ |
| [03 强化学习](https://binary-1024.github.io/agent-evolution/ai/#tree/decisions) | 11–15 | 68 | 只有结果好坏，怎样学会中间的选择？ |
| [04 语言与架构](https://binary-1024.github.io/agent-evolution/ai/#tree/language) | 16–20 | 68 | 文字怎样变成可以计算的上下文？ |
| [05 数据与规模训练](https://binary-1024.github.io/agent-evolution/ai/#tree/scaling) | 21–25 | 61 | 怎样让数据、参数和算力一起长大？ |
| [06 后训练与推理](https://binary-1024.github.io/agent-evolution/ai/#tree/alignment) | 26–30 | 63 | 怎样把会续写的基座变成能解决问题的助手？ |
| [07 多模态与科学](https://binary-1024.github.io/agent-evolution/ai/#tree/modal) | 31–35 | 68 | 语言之外，模型怎样理解声音、画面与行动？ |
| [08 推理服务与应用](https://binary-1024.github.io/agent-evolution/ai/#tree/runtime) | 36–40 | 67 | 模型生成一个有用答案，要经过哪些系统？ |
| [09 评测、可靠性与模型谱系](https://binary-1024.github.io/agent-evolution/ai/#tree/evidence) | 41–48 | 118 | 怎样判断模型真的进步了？ |
| [10 符号推理、搜索与演化](https://binary-1024.github.io/agent-evolution/ai/#tree/logic) | 49–53 | 47 | 没有标准答案或可求的梯度，机器如何找到出路？ |
| [11 语言、听觉与跨模态理解](https://binary-1024.github.io/agent-evolution/ai/#tree/communication) | 54–56 | 29 | 一句话说给机器听，和指着实物说，有什么差别？ |
| [12 视觉、图像生成与时空几何](https://binary-1024.github.io/agent-evolution/ai/#tree/visual) | 57–60 | 43 | 一台相机看到的画面，能告诉机器多少关于世界的事？ |
| [13 机器人、具身智能与世界模型](https://binary-1024.github.io/agent-evolution/ai/#tree/robotics) | 61–64 | 37 | 当判断会改变真实世界，怎样及时发现自己做错了？ |
| [14 多方协作、人机关系与科学发现](https://binary-1024.github.io/agent-evolution/ai/#tree/cooperation) | 65–68 | 41 | 当机器参与共同决策，谁提出假设，谁检验，谁承担后果？ |

14 卷、68 章、217 个专题共收录 **870 篇概念短文**。每篇给出问题、原理、例子、适用边界和出处。卷、章和专题共有 299 篇分支分析。再加上 24 条领域史、12 个案例、20 组年代及跨期分析、22 条问题路线、28 张对照表和 8 组模型谱系，合计 413 篇分析。

[展开整棵树](https://binary-1024.github.io/agent-evolution/ai/#tree/all)，或在[关联图](https://binary-1024.github.io/agent-evolution/ai/#map/ml/swarm)里自选起点和终点，沿 1,199 条附解释的关系找路径。与 [Agent 册](https://binary-1024.github.io/agent-evolution/)有 134 处双向对应，与[评测册](https://binary-1024.github.io/agent-evolution/evals/)有 148 处。例如从[模型裁判](https://binary-1024.github.io/agent-evolution/ai/#node/judge)走到[判定偏差](https://binary-1024.github.io/agent-evolution/evals/#node/position)，再试[一万件里的警报队列](https://binary-1024.github.io/agent-evolution/evals/#lab/base-rate)。

[模型谱系](https://binary-1024.github.io/agent-evolution/ai/#lineage)保留 2017 至 2026 年的 36 条线和 182 条代表记录。选年份圆点看版本、技术变化、原理和出处。比如读[中文基座与推理](https://binary-1024.github.io/agent-evolution/ai/#lineage/chinese)，可以分开研究稀疏专家、历史读取与强化学习。谱系记录沿用原文编号，不另计为概念。

按 `/` 或 `⌘ / Ctrl + K` 搜索中文名、缩写、年份或文献编号。试试 `具身智能`、`蜂群`、`Transformer`、`1956` 和 `#160`。左右方向键翻篇，`Esc` 返回。点[资料索引](https://binary-1024.github.io/agent-evolution/ai/#sources)中的“图谱引用”反查用到这份资料的篇目。

## 路线与实验

| 想弄清的事 | 读一条线 | 改变一个条件 |
| --- | --- | --- |
| 缺一条事实，能否证明结论 | [符号推理与知识](https://binary-1024.github.io/agent-evolution/ai/#field/logic) | [抽掉一段车次记录](https://binary-1024.github.io/agent-evolution/ai/#lab/rule-chain)，再增加推理轮数 |
| 为什么“好好好”可能只转写成“好” | [语音助手怎样接上话](https://binary-1024.github.io/agent-evolution/ai/#tour/hear) | 改变[中间一帧的出字概率](https://binary-1024.github.io/agent-evolution/ai/#lab/ctc-repeat) |
| 机器看懂谁在追谁了吗 | [双图双句组合测试](https://binary-1024.github.io/agent-evolution/ai/#node/winoground) | [交换主语和宾语](https://binary-1024.github.io/agent-evolution/ai/#lab/paired-images)，检查两个方向的匹配 |
| 编辑器什么也没改，分数还能很高吗 | [从噪声到一幅画](https://binary-1024.github.io/agent-evolution/ai/#tour/pixels) | 改变[伞面命中和背景误涂](https://binary-1024.github.io/agent-evolution/ai/#lab/edit-mask)的格数 |
| 手臂为什么来回摆 | [走近、抓稳、再放手](https://binary-1024.github.io/agent-evolution/ai/#tour/closed-loop) | 调节[每轮纠正的比例](https://binary-1024.github.io/agent-evolution/ai/#lab/servo)，对照收敛和过冲 |
| 蜂群多久能忘掉一条旧路 | [群集、群体搜索与代理交接](https://binary-1024.github.io/agent-evolution/ai/#compare/many) | 改变[路径标记挥发的速度](https://binary-1024.github.io/agent-evolution/ai/#lab/trail) |
| 强化学习怎样改进推理 | [从游戏到推理训练](https://binary-1024.github.io/agent-evolution/ai/#tour/from-game-to-rlvr) | 给[同题的四份答卷](https://binary-1024.github.io/agent-evolution/ai/#lab/grpo)都打满分，观察组内优势 |
| 天气预报说八成，到底准不准 | [明天下雨八成，要停赛吗](https://binary-1024.github.io/agent-evolution/ai/#cross/rain) | 改变[雨天比例与预测概率](https://binary-1024.github.io/agent-evolution/ai/#lab/weather) |

## 离线使用

- [资料包](https://binary-1024.github.io/agent-evolution/models/downloads/model-atlas.zip)解压后用浏览器打开 `atlas.html`。也能单独下载[单文件图谱](downloads/atlas.html)。领域、案例、双线、年表、技术树、检索、手册、关联图、谱系和 36 个实验均可断网使用。外部原文和跨册跳转需要联网。
- [793 页 PDF](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf)保留分级书签、编号互跳、实验的两组算例和出处。第 3–5 页是目录，第 6 页起读领域史，第 7 页是[可点击的演进年表](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf#page=7)。第 56 页起看案例，第 69 页起读技术正文。年代、路线、对照、实验、模型谱系和资料索引依次从第 594、626、649、678、715 和 738 页开始。
- 大纲或思维导图软件可导入[领域树](downloads/fields.opml)、[技术树](downloads/tree.opml)或[年代树](downloads/timeline.opml)。条目笔记收录正文和出处。领域树保留多重归属，同一个编号只计作一篇。
- [技术长图](downloads/tree.png)和[年代长图](downloads/timeline.png)共用概念编号。[Markdown](downloads/atlas.md)收录短文、分析、关联说明和算例。[JSON](data/atlas.json)提供结构化内容。部分文件较大，可下载后阅读。

## 编选与证据

选材截至 **2026 年 12 月 29 日**。本册以能解释技术变化的公开工作为选取单位。各领域取样的密度不同，空白表示该时段未选入代表作，不能据此断定没有研究。

- 1763 年是本册所引的早期数学文献年份。人工智能的命名见 1955 年的达特茅斯提案，暑期研究项目在 1956 年举行。时间标记取所引版本的公开年份，许多想法更早就已出现。
- 技术树用于分类。关联可以表示应用、对照、互补或共用机制。先后出现、并列在同一行或存在路径都不足以证明直接继承。
- 1,102 份资料包括论文、教材、模型卡、规范、项目文档和发布记录。预印本可能已有后续版本。产品披露受所述配置限制，不能代替独立复测。公开链接指向原站，原站可能改版或限制访问。
- 教学案例和实验有意简化条件，便于自己复算。编者判断与 2027–2028 年的展望单列，供后续检验。

[提出勘误](https://github.com/binary-1024/agent-evolution/issues/new)时请附具体条目、建议改法与可核对的资料链接。

## 内容维护

所有命令都从仓库根目录执行。静态站点可直接由 GitHub Pages 发布。日常构建使用 Node.js 18+ 和 Python 3.8+，无需安装前端依赖。

```sh
npm run build
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览 [本地图谱](http://127.0.0.1:8000/ai/) 或 [本地手册](http://127.0.0.1:8000/models/read/)。主站通过 HTTP 读取 JSON，直接双击请用 `models/downloads/atlas.html`。

- [src/](src/) 中的 `01-math.txt` 至 `68-earth.txt` 按章组织。首行 `@章ID`，专题行以 `#` 开头。各字段用竖线分隔。概念行依次为 ID、名称、别名、年份方式、资料 ID 列表、问题、原理、例子、边界。`=` 取首份资料的年份，`–` 表示跨期。保持已有 ID 稳定，分享链接依赖它们。
- [domains.txt](src/domains.txt)、[eras.txt](src/eras.txt)、[tour.txt](src/tour.txt)、[compare.txt](src/compare.txt) 与 [lineages.txt](src/lineages.txt) 分别定义各卷、年代、导读、对照和谱系。[links.txt](src/links.txt) 与路线相邻站点共同定义关系。[agents.txt](src/agents.txt) 对应配套册的节点 ID。
- [fields.txt](src/fields.txt) 保存领域范围与文献转折。用 `+章ID`、`+专题ID` 或独立概念 ID 选定范围。转折行用 `概念ID@资料ID` 选取特定版本。该资料须已列入概念的参考文献。[crossings.txt](src/crossings.txt) 记录案例和承担各项工作的领域、概念、角色与说明。[fields.mjs](src/fields.mjs) 检查每个概念都有领域、每个领域都进入案例。
- [sources.json](src/sources.json) 维护资料标题、公开年份、类别和地址。[source-order.txt](src/source-order.txt) 固定已出版的引用编号。新增资料在末尾追加，避免旧编号随内容编排变化。[compile.mjs](src/compile.mjs) 检查引用、年代、顺序及冲突。每一条谱系记录必须引用对应概念已列出的资料。
- [lab.js](assets/lab.js) 提供实验和计算逻辑。[observations.txt](src/observations.txt) 保存对照说明。[samples.mjs](../scripts/models/samples.mjs) 用同一组公式生成印刷算例。
- 运行 `node scripts/models.mjs` 生成 [主入口](../ai/)、[旧入口](index.html)、静态手册、单文件版、Markdown、三份 OPML、JSON 与 [Agent 册反向映射](../assets/model-links.js)。两个网页入口共用 `models/assets/` 和 `models/data/`，保留 `/models/` 及其旧书签。日常用 `npm run build` 同步三册。修改内容、插图或印刷脚本后，按下一节用 `npm run build:print` 重建全部产物。
- `npm test` 校验生成物、三册链接、年表单元格、全部领域配对、资料反查路径、语义图连通性、实验边界与算例、OPML、ZIP 内容和印刷文件摘要。数量变化时请在 [check-models.mjs](../scripts/check-models.mjs) 复核对应的版本断言。默认测试不向第三方资料站点发请求。

## 重新制作印刷版

印刷版、两张长图、分享图与标题字体已随仓库发布。只有重排或运行额外检查时才需要下面的工具。当前版使用 Python 3.12、Playwright 1.58、PyMuPDF 1.28、Pillow 10.4、ReportLab 4.4、FontTools 4.62 和 Brotli。

```sh
python3 -m venv .cache/models/env
. .cache/models/env/bin/activate
python3 -m pip install playwright pymupdf pillow reportlab fonttools brotli
python3 -m playwright install chromium
mkdir -p .cache/models/fonts
curl -fL 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf' -o .cache/models/fonts/NotoSansSC.ttf
curl -fL 'https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf' -o .cache/models/fonts/NotoSerifSC.ttf
npm run build:print
npm test
npm run test:browser
```

可用 `MODEL_ATLAS_FONTS` 指定已含这两个字体文件的目录，用 `ATLAS_CHROMIUM` 指定兼容的 Chromium 可执行文件。字体与浏览器版本会影响重排结果。字体许可见 [Noto Sans SC](assets/notosanssc-OFL.txt)、[Noto Serif SC](../assets/fonts/notoserifsc-OFL.txt) 和 [Newsreader](../assets/fonts/newsreader-OFL.txt)。

`build:print` 重建标题字、封面插图、长图和 PDF，用第二个 PDF 引擎逐页检查文字、页码、书签、链接和边界，再写入 [print.json](data/print.json) 并重新打包。日常构建只比对摘要，若内容与印刷版不符会提示重新制作。不要直接修改摘要。发布前还应渲染抽查封面、年表、领域史、交汇案例、正文、对照表、实验和谱系矩阵。

`npm run test:print` 可单独复核 PDF 和 PNG。`npm run test:browser` 临时启动本机服务，用 Chromium 打开三册入口，并检查不同视口下的年表、双线、交汇案例、短文、各章、模型谱系、离线文件、实验和评测工作台。若要复核已发布的版本，可用 `python3 scripts/models/browser.py --site https://binary-1024.github.io/agent-evolution/ai/`。
