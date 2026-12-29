# Agent 评测与验证图谱

打开 `atlas.html` 即可离线浏览。先选「核对流水」，在相同净额的两份记录之间切换。再进「判定器体检」，看看只验净额会放过哪些错误。案例可以逐步回放，可以改规则。离线版已内嵌字库子集、图谱正文、案例、实验和判定逻辑，联网后可以阅读外部原文和另外两册。

## 这份资料包里有什么

- **eval-atlas.pdf**　带书签和交叉链接的印刷图册。附录含案例、基准、实验与原始资料。
- **tree.png 与 timeline.png**　把同一批概念按评测问题和代表年份各排一次。
- **tree.opml 与 timeline.opml**　导入大纲或思维导图工具。短文、分析与来源保留在节点笔记。
- **atlas.md 与 atlas.json**　供笔记软件或程序读取的图谱内容。
- **kit/**　命令行判定程序、示例契约、结构化运行记录、教学标注和接入说明。在该目录内运行 `node evaluate.mjs`，需要 Node.js 18 或更新版本。
- **licenses/**　字体许可。

## 读数边界

案例和演算是教学数据，不反映产品能力。判定程序不会执行输入中的代码，也不会自动读取真实业务系统。它只按明确写下的条件核对输入，证据的真实性、顺序和完整性需要采集方负责。请先脱敏。基准以代表版本为准，进展、编者判断和预测请分开阅读。

[在线交互版](https://binary-1024.github.io/agent-evolution/evals/)　·　[研读手册](https://binary-1024.github.io/agent-evolution/evals/read/)　·　[仓库](https://github.com/binary-1024/agent-evolution)
