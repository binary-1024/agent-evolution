[![Agent Atlas · AI Agent 技术演进树，1943 至 2026 年](assets/cover.png)](https://binary-1024.github.io/agent-evolution/)

[打开交互图谱](https://binary-1024.github.io/agent-evolution/)　·　[展开完整技术树](https://binary-1024.github.io/agent-evolution/#topics/nodes)　·　[阅读图册](https://binary-1024.github.io/agent-evolution/output/pdf/agent-evolution.pdf)　·　[下载完整资料包](https://binary-1024.github.io/agent-evolution/output/agent-evolution-bundle.zip)

# AI Agent 技术演进树

从反馈控制到多智能体协作，每一代解决了什么，又留下了哪些难题？

## 如何阅读

- [**看年代**](https://binary-1024.github.io/agent-evolution/#era/origins)　从 1943 年的目标反馈读到 2026 年的并行调度与长期运行。每个时期都列出当时的问题、并行方案与尚未解决的局限。
- [**看技术**](https://binary-1024.github.io/agent-evolution/#topics/all)　从 5 类技术进入 25 条主分支和 80 组子分支。374 个节点各自附有机制、局限和原始资料。
- [**做对照**](https://binary-1024.github.io/agent-evolution/#compare/swarm)　10 个专题辨析容易混淆的术语。70 组关系进一步区分了版本接续、具体实现、机制对照与互补方法。

以 [Swarm 与群体智能](https://binary-1024.github.io/agent-evolution/#compare/swarm) 为例。群体智能可以通过局部规则形成协调，OpenAI Swarm 用交接转移对话控制权，Kimi 的 PARL 则训练调度者分派并行任务。名称相近，决策权和执行方式各有不同。

按 `/` 或 `⌘ / Ctrl + K` 搜索中文名、英文缩写、年份和资料编号。试试 `Swarm`、`MCP`、`2024.10` 或 `#212`。打开节点后可以复制直达链接，用左右方向键翻页，按 `Esc` 返回。

## 下载

| 文件 | 用途 |
| --- | --- |
| [年代演进树](agent-evolution-timeline.png) | 放大查看每个时期同时发展的技术 |
| [技术全景树](agent-evolution.png) | 查看全部技术归属 |
| [42 页图册](output/pdf/agent-evolution.pdf) | 通过书签、内部跳转及 432 条资料链接阅读 |
| [离线交互版](agent-evolution.html) | 下载后用浏览器打开，可离线查阅正文 |
| [年代树 OPML](agent-evolution-timeline.opml) · [技术树 OPML](agent-evolution.opml) | 导入支持 OPML 的思维导图或大纲编辑器 |
| [文字大纲](agent-evolution.md) | 按技术分支阅读工作机制、条件、局限及相关引用 |
| [结构化数据](data/atlas.json) | 完整节点、分类、关系和来源，可用于检索和补充 |

## 时间和证据

资料截至 2026 年 12 月 28 日，侧重大模型智能体，同时收录经典规划、控制、强化学习和分布式智能中的代表工作。

13 个时期按技术问题归纳，划分方式仅供阅读。313 个日期标记指向代表性论文、版本、产品公告或案例，有些概念出现得更早。另有 61 个通用概念与持续维护的项目归入跨期类别。树的父子关系表示分类，直接继承需要明确证据。

若要提出勘误或补充节点，请同时提供具体条目、建议改动及可核查的论文、规范、仓库或官方发布链接。

## 本地预览与校验

网站是静态文件，没有构建步骤。先在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，再打开 [本地预览](http://127.0.0.1:8000/)。直接双击使用离线版时，请选择 [agent-evolution.html](agent-evolution.html)。

- [data/atlas.json](data/atlas.json) 包含节点、来源、年代与分支分类、技术联系和对照专题。节点的 `id` 用于分享网址，应保持稳定。
- [assets/model.js](assets/model.js) 负责索引、检索和路由。[assets/canopy.js](assets/canopy.js) 根据节点归属绘制首页技术树。网页交互与样式分别位于 [atlas.js](assets/atlas.js) 和 [atlas.css](assets/atlas.css)。
- 使用 Node.js 18 或更高版本运行 `npm test`，无需安装依赖。校验覆盖两棵分类树、资料引用、节点链接、搜索和静态文件。下载区文件是独立快照，编辑 JSON 后需同步更新。
- GitHub Pages 从 `main` 分支根目录发布。字体随站点托管，使用 [Newsreader](assets/fonts/newsreader-OFL.txt) 和 [Noto Serif SC](assets/fonts/notoserifsc-OFL.txt) 的子集，两者均采用 SIL Open Font License 1.1。
