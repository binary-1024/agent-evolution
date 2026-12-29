[![大模型演进图谱 · 1763 至 2026 年](assets/cover.png)](https://binary-1024.github.io/agent-evolution/models/)

# 大模型演进图谱

[**在线图谱**](https://binary-1024.github.io/agent-evolution/models/)　·　[研读手册](https://binary-1024.github.io/agent-evolution/models/read/)　·　[PDF](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf)　·　[下载完整资料包](https://binary-1024.github.io/agent-evolution/models/downloads/model-atlas.zip)　·　[配套 Agent 册](https://binary-1024.github.io/agent-evolution/)　·　[Agent 评测与验证](https://binary-1024.github.io/agent-evolution/evals/)

“买的鞋小了，能换吗？”一封信可以出三道不同的题。

- **分到哪里**　给出旧工单和处理部门，让机器从已有标签学习分流。这是监督学习。
- **怎样读懂**　来信里没写“退换货”。深层网络可以从字词组合中学到与尺码和意图有关的表示。
- **下一步做什么**　先追问订单号，还是先查替换库存？当选择会改变后续机会时，可以用整次服务的结果改进策略。这是强化学习关心的问题。

同一个助手能同时用到这些方法。树按问题归类，年代标出代表工作，关联图展示它们怎样交叉。先比较[人工智能、学习与大模型](https://binary-1024.github.io/agent-evolution/models/#compare/levels)，也可以跟着[第一条十站路线](https://binary-1024.github.io/agent-evolution/models/#tour/start)走一遍。

## 九条主线

| 卷 | 章节 | 篇数 | 先问一个问题 |
| --- | --- | ---: | --- |
| [01 机器学习](https://binary-1024.github.io/agent-evolution/models/#tree/learners) | 01–05 | 84 | 机器从样本中学到了什么，换一批数据还管用吗？ |
| [02 深度学习](https://binary-1024.github.io/agent-evolution/models/#tree/neural) | 06–10 | 76 | 神经网络怎样从原始信号中找出特征？ |
| [03 强化学习](https://binary-1024.github.io/agent-evolution/models/#tree/decisions) | 11–15 | 68 | 只有终局得分，如何评价中途的一步？ |
| [04 语言与架构](https://binary-1024.github.io/agent-evolution/models/#tree/language) | 16–20 | 68 | 从词频到注意力和状态空间，模型怎样保存前文？ |
| [05 数据与规模训练](https://binary-1024.github.io/agent-evolution/models/#tree/scaling) | 21–25 | 61 | 给定算力，怎样分配数据量、参数和训练时间？ |
| [06 后训练与推理](https://binary-1024.github.io/agent-evolution/models/#tree/alignment) | 26–30 | 63 | 示范、偏好与可验证奖励各能教会模型什么？ |
| [07 多模态与科学](https://binary-1024.github.io/agent-evolution/models/#tree/modal) | 31–35 | 68 | 模型怎样接收图像和声音，输出动作或科学预测？ |
| [08 推理服务与应用](https://binary-1024.github.io/agent-evolution/models/#tree/runtime) | 36–40 | 67 | 等待和显存耗在哪一步，怎样把生成接上外部工具？ |
| [09 评测、可靠性与模型谱系](https://binary-1024.github.io/agent-evolution/models/#tree/evidence) | 41–48 | 118 | 换一个模型，怎样知道任务真的完成得更好？ |

9 卷、48 章、157 个专题共收录 **673 篇概念短文**。每篇从一个问题切入，写明原理、例子、适用边界和参考资料。卷、章、专题合计 214 篇分支分析，加上 17 组年代与跨期分析、20 条问题路线、24 张对照表和 8 组模型谱系，共 283 篇分析。每组各有进展、编者判断与展望。

## 问题路线与实验

| 想弄清的事 | 读一条线 | 试着改变一个条件 |
| --- | --- | --- |
| 机器如何续写一句话 | [从切分到采样](https://binary-1024.github.io/agent-evolution/models/#tour/next-token) | 在[注意力计算](https://binary-1024.github.io/agent-evolution/models/#lab/attention)中屏蔽一个位置 |
| 强化学习怎样改进推理 | [从游戏到推理训练](https://binary-1024.github.io/agent-evolution/models/#tour/from-game-to-rlvr) | 给[同题的四份答卷](https://binary-1024.github.io/agent-evolution/models/#lab/grpo)全打满分，观察组内相对优势 |
| 混合专家和蜂群怎样分工 | [从一个模型到蜂群](https://binary-1024.github.io/agent-evolution/models/#tour/swarm-guide) | 改变[每次激活的专家数量](https://binary-1024.github.io/agent-evolution/models/#lab/moe)，再看[蜂群对照](https://binary-1024.github.io/agent-evolution/models/#compare/expert-or-swarm) |
| 长对话为什么越聊越占显存 | [本地运行要多大显存](https://binary-1024.github.io/agent-evolution/models/#tour/local-llm) | 改变[缓存长度或键值头数量](https://binary-1024.github.io/agent-evolution/models/#lab/kv) |
| 榜单涨了两分要不要切换 | [模型选择](https://binary-1024.github.io/agent-evolution/models/#tour/deploy) | 比较[区间估计](https://binary-1024.github.io/agent-evolution/models/#lab/interval)与[每份合格交付的成本](https://binary-1024.github.io/agent-evolution/models/#lab/cost) |

[技术树](https://binary-1024.github.io/agent-evolution/models/#tree/all)可一次展开全部节点。[关联图](https://binary-1024.github.io/agent-evolution/models/#map/ml/swarm)允许选择任意起点和终点，沿 895 条带解释的关系寻找最短路径。120 处跨册对应可从概念页跳转到 [Agent 演进树](https://binary-1024.github.io/agent-evolution/)，也可沿相反方向查阅。

[模型谱系](https://binary-1024.github.io/agent-evolution/models/#lineage)将 2017 至 2026 年的 182 份代表资料排在 36 行里。选择年份圆点看版本、技术变化、概念短文与出处。比如看[中文基座与推理](https://binary-1024.github.io/agent-evolution/models/#lineage/chinese)，可以把稀疏专家、历史读取与强化学习拆开研究。谱系记录沿用原文编号，不另计为概念。

如果问题是“模型能力提升后，任务真的交付了吗”，可继续读[第三册](https://binary-1024.github.io/agent-evolution/evals/)。两册之间有 148 处双向对应。例如从[模型裁判](https://binary-1024.github.io/agent-evolution/models/#node/judge)走到[判定偏差](https://binary-1024.github.io/agent-evolution/evals/#node/position)，再试[一万件里的警报队列](https://binary-1024.github.io/agent-evolution/evals/#lab/base-rate)。

按 `/` 或 `⌘ / Ctrl + K` 搜索，可试 `Transformer`、`GRPO`、`Qwen4`、`2017` 或 `#160`。左右方向键翻篇，`Esc` 返回。点[资料索引](https://binary-1024.github.io/agent-evolution/models/#sources)中的“图谱引用”反查资料用在什么地方。

## 离线使用

- [资料包](https://binary-1024.github.io/agent-evolution/models/downloads/model-atlas.zip)解压后用浏览器打开 [atlas.html](https://binary-1024.github.io/agent-evolution/models/downloads/atlas.html)。全文、检索、手册、关联图、谱系和 22 组数值实验都能断网使用。外部原文与跨册链接需要联网。
- [545 页 PDF](https://binary-1024.github.io/agent-evolution/output/pdf/model-atlas.pdf)保留各级书签、正文、例子、分析、实验的两组算例和出处。第 3–4 页为目录，第 385 页起读年代，第 411 页起读路线，第 432 页起做对照，第 457 页起看实验，第 480 页是可点击的谱系矩阵，第 503 页起为资料索引。
- [技术长图](downloads/tree.png)与[年代长图](downloads/timeline.png)共用概念编号。支持 OPML 的软件可导入[技术树](downloads/tree.opml)与[年代树](downloads/timeline.opml)，正文与参考资料存于节点笔记。
- [Markdown](downloads/atlas.md)收录全部短文、分析、谱系、关系说明和算例。[JSON](data/atlas.json)包含同一套结构化内容。两者都可直接下载，正文超过部分代码托管平台的预览上限。

## 编选与证据

选材截至 **2026 年 12 月 29 日**。以语言和多模态基础模型为主，兼顾历史基础、工程系统与科学应用。以能解释技术转折的工作为选取单位，不追求列尽每一款模型、检查点或产品版本。

- [年代](https://binary-1024.github.io/agent-evolution/models/#time)采用所引文献、模型卡或公告的代表年份，从 1763 年的贝叶斯论文到 2026 年。具体思想可能早于所引记录。108 个通用概念及持续演进的实践归入跨期。
- 技术树表示分类，关联图包含互补、应用、对照等多种关系。并列在同一行、年份先后或存在路径都不足以证明某模型直接继承另一套权重。
- 852 份资料包括论文、教材、模型卡、规范、项目文档和发布记录。预印本可能已有后续版本。产品声称与评测数字受所披露的配置限制，不能代替独立复测。公开链接指向原站，原站可能改版或限制全文访问。
- 教学算例有意保留少数变量，便于手算。每组实验写出假设和边界。编者判断与 2027–2028 年展望单列，方便以后根据实测修正。

[提出勘误](https://github.com/binary-1024/agent-evolution/issues/new)时请附具体条目、建议改法与可核对的资料链接。

## 内容维护

所有命令都从仓库根目录执行。静态站点可直接由 GitHub Pages 发布。日常构建使用 Node.js 18+ 和 Python 3.8+，无需安装前端依赖。

```sh
npm run build
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览 [本地图谱](http://127.0.0.1:8000/models/) 或 [本地手册](http://127.0.0.1:8000/models/read/)。主站通过 HTTP 读取 JSON，直接双击请用 `models/downloads/atlas.html`。

- [src/](src/) 中的 `01-math.txt` 至 `48-choice.txt` 按章组织。首行 `@章ID`，专题行以 `#` 开头。各字段用竖线分隔。概念行依次为 ID、名称、别名、年份方式、资料 ID 列表、问题、原理、例子、边界。`=` 取首份资料的年份，`–` 表示跨期。保持已有 ID 稳定，分享链接依赖它们。
- [domains.txt](src/domains.txt)、[eras.txt](src/eras.txt)、[tour.txt](src/tour.txt)、[compare.txt](src/compare.txt) 与 [lineages.txt](src/lineages.txt) 分别定义各卷、年代、导读、对照和谱系。[links.txt](src/links.txt) 与路线相邻站点共同定义关系。[agents.txt](src/agents.txt) 对应配套册的节点 ID。
- [sources.json](src/sources.json) 维护资料标题、公开年份、类别和地址。[compile.mjs](src/compile.mjs) 检查引用、年代、顺序及冲突。每一条谱系记录必须引用对应概念已列出的资料。
- [lab.js](assets/lab.js) 提供实验和计算逻辑。[observations.txt](src/observations.txt) 保存对照说明。[samples.mjs](../scripts/models/samples.mjs) 用同一组公式生成印刷算例。
- 运行 `node scripts/models.mjs` 生成新册网页、单文件版、Markdown、OPML、JSON 与 [Agent 册反向映射](../assets/model-links.js)。随后 `npm run build` 同步三册手册和资料包。修改内容、插图或印刷脚本后，按下一节重做印刷版。
- `npm test` 校验生成物、三册链接、资料反查路径、语义图连通性、实验边界与算例、OPML、ZIP 内容和印刷文件摘要。数量变化时请在 [check-models.mjs](../scripts/check-models.mjs) 复核对应的版本断言。默认测试不向第三方资料站点发请求。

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

`build:print` 重建标题字、扇形树、长图和 PDF，用第二个 PDF 引擎逐页检查文字、页码、书签、链接和边界，再写入 [print.json](data/print.json) 并重新打包。日常构建只比对摘要，若内容与印刷版不符会提示重新制作。不要直接修改摘要。发布前还应渲染抽查封面、正文、对照表、实验和谱系矩阵。

`npm run test:print` 可单独复核 PDF 和 PNG。`npm run test:browser` 临时启动本机服务，用 Chromium 打开三册入口，并检查不同视口下的短文、各章、模型谱系、离线文件、实验和评测工作台。若要复核已发布的版本，可用 `python3 scripts/models/browser.py --site https://binary-1024.github.io/agent-evolution/models/`。
