# AI Agent 技术演进树

资料截至 2026 年 12 月 28 日。5 类技术、25 条主分支、80 组子分支、374 个节点。

日期取所引论文、版本、公告或代表实践的时间。跨期概念不指定唯一发明时间。每个节点在主树出现一次。关系说明区分实现、机制对照和版本接续。

## 代际演进

### 1943–1979 · 反馈控制与符号规划（9）

机器如何把目标变成动作？

反馈控制用偏差修正动作，符号规划用显式状态推演下一步。与模式对话并行发展的还有能实际移动物体的机器人。

手工定义的环境覆盖有限，遇到未知状态时难以直接套用。

- **目标和反馈**　依据偏差修正动作，在不确定环境中选择策略。
  - 1943 · 目标与负反馈　理论
  - 1957 · MDP 马尔可夫决策过程　理论
- **对话与环境理解**　从语言行为的检验，到规则对话和积木世界里的指令。
  - 1950 · 模仿游戏　理论
  - 1966 · ELIZA 模式对话　系统
  - 1972 · SHRDLU 积木世界　系统
- **机器人与符号规划**　把目标写成状态变化，搜索可执行的动作序列。
  - 1966 · Shakey 机器人　系统
  - 1968 · A\* 启发式搜索　算法
  - 1971 · STRIPS 动作模型　算法
  - 1972 · 泛化计划与执行监控　论文

### 1980–1999 · 自治、群体与策略学习（19）

世界变化太快或信息分散时，谁来决定下一步？

反应式架构、BDI、强化学习与群体智能沿不同路线发展。多个行动者还可以共享假设、竞标任务或观察邻居。

合作收益取决于可观察信息和反馈，通信与冲突也会产生代价。

- **个体怎样自主行动**　反应式架构和认知架构各自回答何时改变行为。
  - 1986 · 包容架构 Subsumption　架构
  - 1987 · Soar 认知架构　架构
  - 1995 · 自主、反应、主动与社会性　理论
  - 1995 · BDI 信念、愿望、意图　架构
  - 1996 · AgentSpeak(L) 逻辑编程　语言
- **策略怎样从反馈中学习**　从经验估计价值，也研究观察不完整时如何行动。
  - 1988 · TD 时序差分　算法
  - 1991 · Dyna 学习与规划　架构
  - 1992 · Q-learning　算法
  - 1998 · POMDP 部分可观测决策　理论
  - 1999 · Options 时间抽象　算法
- **显式分工与协调**　让参与者共享假设，或让各方竞标任务。
  - 1980 · 黑板系统 Blackboard　架构
  - 1980 · 合同网 Contract Net　协议
- **局部规则与群体行为**　观察邻居、历史最优位置或环境留下的信号。
  - 1987 · Boids 群集行为　算法
  - 1995 · PSO 粒子群优化　算法
  - 1996 · ACO 蚁群优化　算法
  - 1999 · 环境介导协作 Stigmergy　理论
- **计划表达与失败补偿**　规划描述动作，补偿事务处理副作用。
  - 1987 · Saga 补偿事务　理论
  - 1994 · HTN 层次任务网络　算法
  - 1998 · PDDL 规划描述语言　规范

### 2000–2016 · 平台、树搜索与深度控制（8）

怎样把可编程个体和学习策略用到复杂环境？

多智能体平台落实消息与生命周期管理。搜索算法和神经网络在规则清楚的环境里联合选动作，语音助手把自然语言接到服务。

在一种环境学到的策略，迁移到另一套动作或目标时常需重做。

- **自然群体如何形成共识**　支持数量与交叉抑制共同影响集体选址。
  - 2003 · 蜜蜂选址与法定数　研究
  - 2012 · 停止信号与交叉抑制　研究
- **智能体平台与服务**　消息标准和解释器承载程序，语音助手连接服务。
  - 2007 · JADE 与 FIPA 消息　框架
  - 2007 · Jason 解释器　框架
  - 2011.10 · Siri 语音任务助手　产品
- **从树搜索到深度控制**　搜索评估候选动作，神经网络学习状态价值和策略。
  - 2006 · UCT 与蒙特卡洛树搜索　算法
  - 2013 · DQN 深度动作价值　算法
  - 2016 · AlphaGo 策略与价值网络　系统

### 2017–2021 · 预训练、检索与可迁移表示（25）

同一个模型能否处理多种任务？

预训练和上下文学习提供通用接口。检索接入外部知识，代码与网页逐渐成为可用的行动空间，控制策略也开始按序列建模。

生成流畅答案仍可能缺少事实依据，也未必能根据外部结果调整。

- **表示学习与任务迁移**　预训练模型借助示例和轻量适配迁移到新任务。
  - 2017.01 · MoE 稀疏专家路由　架构
  - 2017.06 · Transformer 自注意力　架构
  - 2018.06 · GPT 生成式预训练　模型
  - 2018.10 · BERT 双向表示　模型
  - 2020.05 · GPT-3 与上下文学习　模型
  - 2021.06 · LoRA 低秩适配　算法
- **策略优化与多方协作**　从奖励与人类偏好学习，也可训练多个决策者。
  - 2017 · PPO 近端策略优化　算法
  - 2017 · AlphaZero 自我博弈　系统
  - 2017 · MADDPG 集中训练分散执行　算法
  - 2017.06 · 人类偏好学习　训练
  - 2018 · QMIX 价值分解　算法
- **学习环境和决策序列**　模拟未来状态，或直接从历史轨迹预测动作。
  - 2018 · World Models 世界模型　架构
  - 2019 · Dreamer 潜空间想象　算法
  - 2019 · MuZero 学习式规划　算法
  - 2021 · Decision Transformer　架构
- **外部知识与检索**　检索、重排和生成逐步连成一条证据处理流程。
  - 2019.01 · BERT 段落重排　算法
  - 2020.04 · ColBERT 后期交互　算法
  - 2020.04 · DPR 稠密检索　算法
  - 2020.05 · RAG 检索增强生成　论文
  - 2021.12 · WebGPT 浏览与引用　论文
- **把语言接到任务环境**　对话、图像、代码和模拟环境为行动提供接口。
  - 2017.12 · Rasa NLU 与对话管理　框架
  - 2020.10 · ALFWorld 文本与具身环境　基准
  - 2021.02 · CLIP 图文对齐　模型
  - 2021.08 · Codex 代码模型　模型
  - 2021.10 · 候选验证器 Verifier　训练

### 2022 · 语言模型进入行动循环（17）

如何让一次回答变成多步执行？

分步提示和问题拆解改善求解，MRKL、PAL、SayCan 与 ReAct 连接模块、解释器、机器人技能和环境观察。

运行器还要决定如何表示动作、保存中间结果，以及什么时候结束。

- **指令跟随与对齐**　从人类示例和偏好中学习怎样回应请求。
  - 2022.03 · InstructGPT 与 RLHF　训练
  - 2022.11 · ChatGPT 多轮助手　产品
  - 2022.12 · Constitutional AI　训练
- **分解问题与候选采样**　先分解复杂问题，再比较不同路径的候选答案。
  - 2022.01 · Prompt Engineering 提示工程　方法
  - 2022.01 · CoT 思维链提示　方法
  - 2022.03 · Self-Consistency 自洽采样　方法
  - 2022.05 · Zero-shot CoT　方法
  - 2022.05 · Least-to-Most 由简到繁　方法
- **工具与执行循环**　模型调用模块和解释器，并根据观察选择后续动作。
  - 2022.05 · MRKL 专家模块路由　架构
  - 2022.10 · LangChain 组件与链　框架
  - 2022.10 · ReAct 推理与行动交替　方法
  - 2022.11 · PAL 程序辅助求解　方法
- **检索、网页与机器人**　自然语言可引导检索、网页选择和物理动作。
  - 2022.04 · SayCan 语言与可行性　方法
  - 2022.07 · WebShop 模拟购物　基准
  - 2022.09 · Code as Policies　方法
  - 2022.12 · HyDE 假设文档　算法
  - 2022.12 · RT-1 机器人策略　模型

### 2023 上半年 · 工具契约与自主任务（24）

模型如何调用真实接口并追踪目标？

插件、工具学习与函数调用把文本意图接到程序。任务队列、反思和代码技能库开始让经历影响下一轮。

开放式循环可能反复执行，经验可能过时，任务一长还需要显式状态。

- **工具学习与函数接口**　学习何时调用工具，把动作参数交给程序执行。
  - 2023.02 · Toolformer 自监督用工具　训练
  - 2023.03 · ChatGPT Plugins 插件　产品
  - 2023.03 · HuggingGPT 模型工具化　架构
  - 2023.03 · Semantic Kernel　框架
  - 2023.05 · Gorilla 检索 API 文档　模型
  - 2023.06 · Function Calling 函数调用　接口
- **自主任务与角色协作**　保存目标和经历，让角色协作、辩论或接力。
  - 2023.03 · BabyAGI 任务队列　原型
  - 2023.03 · CAMEL 角色扮演　论文
  - 2023.04 · Auto-GPT 自主目标循环　原型
  - 2023.04 · Generative Agents 记忆流　系统
  - 2023.05 · Multi-Agent Debate 多方辩论　方法
- **规划、搜索与修订**　先拆任务、再选路径，或根据反馈修订候选。
  - 2023.03 · Self-Refine 自我修订　方法
  - 2023.03 · Reflexion 反思记忆　方法
  - 2023.05 · Plan-and-Solve 先规划再解题　方法
  - 2023.05 · ToT 思维树　方法
  - 2023.05 · RAP 以世界模型作规划　方法
  - 2023.05 · ReWOO 计划与观察解耦　方法
- **环境感知与技能积累**　观察图像、网页与仿真环境，积累操作技能。
  - 2023.03 · PaLM-E 具身多模态模型　模型
  - 2023.04 · LLaVA 视觉指令微调　模型
  - 2023.05 · Voyager 代码技能库　系统
  - 2023.06 · Mind2Web 网页操作示范　数据
- **什么信号算进步**　过程评分、偏好对和模型裁判提供不同反馈。
  - 2023.05 · 过程奖励与结果奖励　训练
  - 2023.05 · DPO 直接偏好优化　训练
  - 2023.06 · LLM-as-a-Judge 模型裁判　方法

### 2023 下半年 · 多角色协作与记忆分层（21）

一条对话容不下整个任务怎么办？

团队角色通过对话或流程交付工作。分层记忆、主动检索和候选树搜索保留更多可用线索，仓库任务带来真实测试。

多角色会复制噪声，历史会膨胀。判断成功需要可检查的环境状态。

- **协作流程与并行调度**　角色按流程协作，调度器根据依赖安排执行。
  - 2023.07 · ChatDev 软件团队　系统
  - 2023.08 · MetaGPT 与 SOP　框架
  - 2023.08 · AutoGen 可对话智能体　框架
  - 2023.10 · DSPy 声明式模型程序　框架
  - 2023.12 · LLMCompiler 依赖图调度　架构
- **检索、缓存与分层记忆**　长输入容易丢失线索，检索支持压缩与自评。
  - 2023.07 · Lost in the Middle 位置效应　研究
  - 2023.09 · RAGAS 分解检索误差　评测
  - 2023.09 · PagedAttention 与 KV 缓存　工程
  - 2023.10 · RECOMP 检索内容压缩　算法
  - 2023.10 · Self-RAG 检索与自评　算法
  - 2023.10 · MemGPT 分层记忆　架构
- **候选图与校验**　合并不同推理分支，用验证问题或环境结果筛选。
  - 2023.08 · GoT 思维图　方法
  - 2023.09 · CoVe 验证链　方法
  - 2023.10 · LATS 语言智能体树搜索　方法
- **工具与实体动作**　用工具数据和跨机器人轨迹训练行动能力。
  - 2023.07 · ToolLLM 与 ToolBench　训练
  - 2023.07 · RT-2 与 VLA　模型
  - 2023.10 · Open X-Embodiment 与 RT-X　数据
- **在可交互任务中评估**　用网页、仓库和多环境任务检验交付结果。
  - 2023.07 · WebArena 网页任务　基准
  - 2023.08 · AgentBench 多环境决策　基准
  - 2023.10 · SWE-bench 真实仓库修复　基准
  - 2023.11 · GAIA 通用助手　基准

### 2024 上半年 · 状态图、仓库与桌面（21）

如何编排可回环的工作，并在真实系统中检查进度？

图结构显式描述状态和转移。更多智能体在代码库、手机与桌面中行动，检索也从文本块扩展到层级摘要和实体关系。

真实界面会漂移，工作流有副作用。接口约束和环境复现成为瓶颈。

- **显式状态与调度**　记录状态转移、动态重规划，将调度独立出来。
  - 2024.01 · LangGraph 有状态图　框架
  - 2024.02 · Plan-and-Execute 动态重规划　架构
  - 2024.02 · AgentScope 消息与分布式运行　框架
  - 2024.03 · AIOS 智能体操作系统　架构
  - 2024.06 · Mixture-of-Agents 分层聚合　架构
- **知识结构与跨会话状态**　检索扩展到摘要树和实体图，记忆单独保存历史。
  - 2024.01 · RAPTOR 层次摘要树　算法
  - 2024.01 · CRAG 纠正式检索　算法
  - 2024.02 · BGE-M3 混合检索表示　模型
  - 2024.02 · ChatGPT 跨会话记忆　产品
  - 2024.04 · GraphRAG 实体与社区　算法
- **研究、编程与执行接口**　多视角写作和仓库级任务需要专门的工作环境。
  - 2024.02 · STORM 视角驱动写作　系统
  - 2024.03 · Devin 软件工程环境　产品
  - 2024.05 · SWE-agent 与 ACI　论文
- **网页、桌面与机器人**　通过界面执行任务，或学习连续的机器人动作。
  - 2024.01 · WebVoyager 视觉网页导航　系统
  - 2024.04 · OSWorld 电脑任务　基准
  - 2024.05 · Octo 通用机器人策略　模型
  - 2024.05 · AndroidWorld 手机任务　基准
  - 2024.06 · OpenVLA 开放视觉动作模型　模型
- **奖励信号与任务评测**　比较候选回报，检查任务状态和约束是否满足。
  - 2024.02 · GRPO 组相对策略优化　算法
  - 2024.06 · τ-bench 用户、工具与规则　基准
  - 2024.06 · AgentDojo 工具安全评测　基准

### 2024 下半年 · 结构化调用与任务交接（33）

如何连接异构工具与专长角色？

结构化输出收紧动作格式，视觉操作覆盖没有 API 的界面。Swarm 探索角色交接，MCP 推动工具与数据接入标准化。

格式正确、连接成功与业务完成分别需要验证，分工还要明确谁负责结果。

- **记忆分类与上下文复用**　按事实、经历和操作方法选择索引或复用方式。
  - 2024.09 · 上下文化检索　工程
  - 2024.10 · 语义记忆　概念
  - 2024.10 · 情景记忆　概念
  - 2024.10 · 程序性记忆　概念
  - 2024.10 · MemTree 动态树状记忆　算法
  - 2024.10 · LongMemEval 长期记忆评测　评测
  - 2024.10 · Prompt Caching 前缀复用　接口
- **角色交接与工作流**　控制权可以转移，也可以由编排者组织多个分支。
  - 2024.10 · OpenAI Swarm 任务交接　框架
  - 2024.11 · Magentic-One 双层账本　架构
  - 2024.12 · Prompt Chaining 顺序链　模式
  - 2024.12 · Routing 条件路由　模式
  - 2024.12 · 并行拆分与投票　模式
  - 2024.12 · 动态编排与执行者　模式
- **接口、工具与环境评测**　参数约束、外部能力发现与环境行为分别验证。
  - 2024.08 · Structured Outputs 结构化输出　接口
  - 2024.08 · BFCL 函数调用榜　基准
  - 2024.08 · ToolSandbox 有状态工具　基准
  - 2024.10 · AgentHarm 多步行为评测　基准
  - 2024.11 · MCP 模型上下文协议　协议
  - 2024.11 · Tools、Resources 与 Prompts　协议
  - 2024.12 · TheAgentCompany 模拟公司　基准
- **仓库、研究与界面操作**　交付范围扩展到修复代码、收集证据和操纵界面。
  - 2024.07 · Agentless 固定修复流程　方法
  - 2024.07 · OpenHands 软件开发平台　框架
  - 2024.07 · MindSearch 动态问题图　系统
  - 2024.10 · Claude Computer Use　接口
  - 2024.10 · π0 连续动作流匹配　模型
  - 2024.12 · Gemini Deep Research　产品
- **计算、奖励与结束条件**　分配推理预算，用反馈和停止规则控制循环。
  - 2024.08 · 按难度分配推理计算　论文
  - 2024.08 · SWE-bench Verified　基准
  - 2024.09 · o1 推理模型　模型
  - 2024.11 · RLVR 可验证奖励　训练
  - 2024.12 · 生成器与评估器循环　模式
  - 2024.12 · 停止条件与预算边界　工程
  - 2024.12 · SWE-Gym 软件任务环境　数据

### 2025 上半年 · 研究、编程与跨系统协作（36）

长任务怎样跨越单个应用？

深度研究、终端编程与云端工作区形成可交付的任务产品。SDK 固化编排模式，A2A 开始约定智能体之间的协作。

协调者需要选择任务粒度，同时控制权限、延迟和跨系统状态。

- **检索、研究与长期记忆**　将检索决策、证据汇总和经验更新分别处理。
  - 2025.01 · Agentic RAG 检索智能体　架构
  - 2025.01 · Zep 时间知识图谱　架构
  - 2025.02 · A-MEM 链接笔记　方法
  - 2025.02 · Deep Research 深度研究　产品
  - 2025.04 · Mem0 事实抽取与更新　系统
  - 2025.06 · MEM1 压缩式状态更新　训练
  - 2025.06 · 并行研究与证据汇总　系统
- **框架与跨系统任务**　框架管理运行，协议规范工具传输和远程协作。
  - 2025.03 · OpenAI Agents SDK　框架
  - 2025.03 · Streamable HTTP 传输　协议
  - 2025.04 · Google ADK　框架
  - 2025.04 · A2A 智能体互操作　协议
  - 2025.04 · Agent Card 能力声明　协议
  - 2025.04 · Message、Task 与 Artifact　协议
  - 2025.06 · MCP 补充输入与结构化结果　协议
- **终端、图形界面与仓库**　对比屏幕操作、终端代理和云端代码工作区。
  - 2025.01 · CUA 与 Operator　模型
  - 2025.01 · UI-TARS 原生 GUI 智能体　模型
  - 2025.02 · GitHub Copilot Agent Mode　产品
  - 2025.02 · Claude Code 终端智能体　产品
  - 2025.05 · Codex 云端编程任务　产品
  - 2025.06 · Gemini CLI　产品
- **推理训练与科学探索**　让搜索、工具和代码环境提供可检验的学习信号。
  - 2025.01 · s1 推理预算控制　方法
  - 2025.01 · DeepSeek-R1 与 R1-Zero　模型
  - 2025.02 · Google AI Co-Scientist　系统
  - 2025.02 · SWE-RL 代码变更奖励　训练
  - 2025.03 · Search-R1 搜索强化学习　训练
  - 2025.04 · DeepResearcher 真实网页训练　训练
  - 2025.04 · ToolRL 工具奖励设计　训练
  - 2025.04 · SWE-smith 任务合成　数据
  - 2025.05 · AlphaEvolve 进化搜索　系统
- **轨迹与任务难度**　诊断协作故障，衡量任务时长和交付质量。
  - 2025.03 · MAST 多智能体失败分类　研究
  - 2025.03 · Trace 与 Span 执行追踪　工程
  - 2025.03 · METR 任务时间跨度　指标
  - 2025.03 · 输入与输出护栏　工程
  - 2025.04 · PaperBench 论文复现　基准
  - 2025.05 · Deep Research Bench　基准
  - 2025.06 · τ²-bench 双方控制　基准

### 2025 下半年 · 上下文工程与可移植技能（47）

工具越多、工作越长，怎样保留必要信息？

文件外置、上下文隔离和压缩共同控制输入。技能包按需装载，持久进度与分段验收支撑跨会话工作。

过度压缩会丢失关键事实。反复加载错误技能或复用过期进度也会放大错误。

- **上下文怎样取舍**　把状态写到文件，按需读取、隔离、清理或压缩。
  - 2025.07 · Context Engineering 上下文工程　方法
  - 2025.07 · 文件系统作为外部工作区　工程
  - 2025.07 · 待办与工作笔记　工程
  - 2025.08 · Memento 案例记忆学习　架构
  - 2025.09 · 即时装载 JIT Context　工程
  - 2025.09 · 子任务上下文隔离　工程
  - 2025.09 · 过期工具结果清理　工程
  - 2025.09 · Compaction 上下文压缩　工程
  - 2025.10 · ACE 增量经验手册　方法
  - 2025.12 · RLM 递归语言模型　方法
- **工具规模与技能装载**　先列出工具和技能目录，需要时再加载细节。
  - 2025.09 · 工具描述与返回设计　工程
  - 2025.10 · Agent Skills 技能包　机制
  - 2025.10 · 渐进式披露　机制
  - 2025.11 · 工具调用示例　工程
  - 2025.11 · MCP 与代码执行　工程
  - 2025.11 · Tool Search 按需发现　接口
  - 2025.11 · Programmatic Tool Calling　接口
  - 2025.12 · AGENTS.md 项目约定　规范
  - 2025.12 · Agent Skills 开放格式　规范
- **服务发现与交互协议**　工具注册、商务、编辑器、实时交互各有接口。
  - 2025.08 · ACP 编辑器与编程智能体　协议
  - 2025.08 · 实时语音与工具调用　接口
  - 2025.09 · MCP Registry 服务发现　服务
  - 2025.09 · AP2 支付授权　协议
  - 2025.09 · ACP 智能体商务协议　协议
  - 2025.10 · ChatGPT Apps SDK　框架
  - 2025.11 · 实验性 MCP Tasks　协议
  - 2025.12 · AAIF 开放项目治理　治理
  - 2025.12 · A2UI 声明式界面　协议
- **多任务与训练框架**　研究哪些任务能从协作和经验中获益。
  - 2025.07 · Deep Agents 长程组合　架构
  - 2025.07 · Manus Wide Research　产品
  - 2025.07 · ChatGPT Agent 研究与行动　产品
  - 2025.07 · GEPA 反思式提示进化　算法
  - 2025.07 · Kimi K2 工具轨迹合成　训练
  - 2025.08 · Agent Lightning 执行训练解耦　框架
  - 2025.09 · Gemini Robotics 1.5　系统
  - 2025.10 · LangChain 与 LangGraph 1.0　框架
  - 2025.10 · AgentKit 与 Agent Builder　产品
  - 2025.12 · 多智能体扩展规律　研究
- **跨会话交付与验收**　保存工作进度，把规格变成可验证的功能。
  - 2025.08 · MCP-Bench 跨工具任务　基准
  - 2025.09 · Spec Kit 规格驱动开发　工程
  - 2025.09 · SWE-Bench Pro 长程软件任务　基准
  - 2025.10 · 沙箱文件与网络边界　工程
  - 2025.11 · Agent Harness 智能体运行框架　工程
  - 2025.11 · 初始化智能体　模式
  - 2025.11 · 功能清单与验收条件　工程
  - 2025.11 · 跨会话进度交接　工程
  - 2025.11 · 增量执行与端到端检查　模式

### 2026 上半年 · 并行调度与长程运行框架（39）

如何在更大的任务上协调、验证和恢复？

并行调度器开始接受专门训练，团队分工和工单编排连接仓库。托管运行框架把会话、模型与执行环境分开。

并行度受关键路径约束。不同运行环境的预算与测试质量也会影响成绩。

- **训练并行调度与团队协作**　让调度者拆分任务，检查最长路径和并行收益。
  - 2026.01 · Kimi K2.5 · PARL　训练
  - 2026.01 · Critical Steps 关键步骤　评测
  - 2026.01 · Cursor 规划者与执行者　工程
  - 2026.02 · Claude Code Agent Teams　产品
  - 2026.02 · 并行编译器项目　工程
  - 2026.04 · Kimi K2.6 异构并行　系统
- **常驻助手与经验整理**　长期运行需要唤醒、记忆整理和反馈更新。
  - 2026.01 · 数据分析智能体　工程
  - 2026.01 · OpenClaw 个人智能体　系统
  - 2026.02 · 服务端自动压缩　接口
  - 2026.03 · Karpathy autoresearch　原型
  - 2026.05 · 税务文档智能体经验迭代　工程
  - 2026.05 · 生产纠正转回归案例　工程
  - 2026.06 · ChatGPT Dreaming 后台综合　产品
- **工具入口与任务传输**　网页、客户端与远程服务分别约定能力接口。
  - 2026.01 · MCP Apps 交互视图　扩展
  - 2026.01 · UCP 通用商务协议　协议
  - 2026.02 · WebMCP 网页原生工具　草案
  - 2026.02 · Codex App Server　接口
  - 2026.03 · Shell 与受控计算环境　接口
  - 2026.03 · A2A 1.0 版本协商　协议
  - 2026.04 · WebSocket 多轮工具链　接口
- **长程运行与仓库工程**　运行器、可观察环境和分段验收支持跨会话任务。
  - 2026.01 · Agent Loop 运行循环　工程
  - 2026.01 · Runner 调度循环　工程
  - 2026.02 · Harness Engineering 仓库设计　工程
  - 2026.02 · 结构约束与自定义检查　工程
  - 2026.02 · 让应用对智能体可观测　工程
  - 2026.02 · 固定模型改进运行框架　工程
  - 2026.03 · 规划、生成、评估分离　架构
  - 2026.04 · Symphony 工单编排　工程
  - 2026.04 · Claude Managed Agents　架构
- **稳定性、权限与测量偏差**　单独评估稳定性、资源、数据污染和权限。
  - 2026.01 · 任务、试次与评分器　方法
  - 2026.01 · pass@k 与 pass^k　指标
  - 2026.02 · SkillsBench 技能增益　评测
  - 2026.02 · 环境与资源预算对照　工程
  - 2026.02 · 真实使用中的自主程度　研究
  - 2026.02 · 基准污染与测试缺陷　研究
  - 2026.03 · Eval Awareness 评测感知　研究
  - 2026.03 · 外部内容与指令边界　工程
  - 2026.03 · Claude Code Auto Mode　产品
  - 2026.05 · 跨产品约束与数据流　工程

### 2026 下半年 · 协议、托管与记忆巩固（14）

长期运行的系统如何升级并核对结果？

协议调整会话与任务语义，托管服务接手恢复和验收，记忆系统探索后台整理，异构模型协作细分调度和执行。

仍需保存版本、证据和授权记录。自动验收、离线整理和多模型协作都可能产生新误差。

- **协议版本与开放治理**　会话语义和长任务机制调整，规范继续分工。
  - 2026.07 · MCP 2026-07-28 版本　协议
  - 2026.07 · MRTR 多轮请求　协议
  - 2026.07 · MCP Tasks 扩展　扩展
  - 2026.08 · A2A 加入 AAIF　治理
  - 2026.10 · 技能规范加入 AAIF　治理
- **交互、托管与独立验收**　托管执行接管部分运行职责，验收可单独配置。
  - 2026.08 · 实时输入与打断处理　工程
  - 2026.09 · OpenAI Agents API　接口
  - 2026.09 · Manus 2.0 Cascade　产品
  - 2026.12 · Outcomes 独立验收　工程
- **多域训练与异构执行**　模型可以联合学习多类任务，运行时仍可分开选型。
  - 2026.10 · Kimi K3.1 Pro 多域联合训练　训练
  - 2026.12 · K3.1 Pro 与 K3.2 Flash 分工　系统
- **记忆维护和运行边界**　后台整理、评测有效性和操作权限需要单独核对。
  - 2026.11 · Claude 记忆巩固实验　研究
  - 2026.11 · 安全评测的有效性　方法
  - 2026.11 · 执行隔离与最小权限　工程

### 跨时期 · 通用构型与工程实践（61）

哪些概念很难归为某一代独有？

这些概念按用途归档。教材分类、持续更新的文档和通用工程模式通常没有足够依据标注唯一的发明日期。

用代表资料理解具体实现，查看同一机制在不同框架下的控制权与状态边界。

- **构型与知识状态**　任务规格说明目标、观察、动作和评价方式。
  - 跨期 · PEAS 任务说明　概念
  - 跨期 · 理性智能体 Rational Agent　概念
  - 跨期 · 简单反射型　架构
  - 跨期 · 基于模型的反射型　架构
  - 跨期 · 目标导向型　架构
  - 跨期 · 效用导向型　架构
  - 跨期 · 学习型智能体　架构
  - 跨期 · 切片与元数据　工程
  - 跨期 · 短期状态与工作记忆　概念
  - 跨期 · Alexa 自定义技能　接口
- **分工、交接和组合**　区分上下文隔离、任务委派和控制权交接。
  - 跨期 · 主管委派 Agents as Tools　模式
  - 跨期 · Handoff 控制权交接　模式
  - 跨期 · Subagent 独立子上下文　模式
  - 跨期 · CrewAI 分工流程　框架
  - 跨期 · AutoGen Swarm 团队　框架
  - 跨期 · LangGraph Swarm 接力　框架
  - 跨期 · Pydantic AI 类型化智能体　框架
  - 跨期 · Dify 可视化工作流　平台
  - 跨期 · Coze Studio 智能体工作台　平台
  - 跨期 · Qwen-Agent　框架
  - 跨期 · Microsoft Agent Framework　框架
- **项目指令与动作入口**　通过指令、技能、扩展与协议组织能力。
  - 跨期 · Skills over MCP　扩展
  - 跨期 · AG-UI 事件流　协议
  - 跨期 · CLAUDE.md 与自动记忆　工程
  - 跨期 · 斜杠命令与显式调用　交互
  - 跨期 · Hooks 生命周期钩子　工程
  - 跨期 · 插件与分发包　工程
  - 跨期 · Hermes Agent 经验沉淀　系统
  - 跨期 · Superpowers 技能工作流　框架
  - 跨期 · 技能触发与执行分测　评测
  - 跨期 · RPA 规则化界面自动化　对照
  - 跨期 · Playwright MCP 结构化网页操作　工具
  - 跨期 · Open-AutoGLM 手机操作　系统
- **状态恢复与服务运行**　分别管理状态、任务分发、恢复和外部副作用。
  - 跨期 · Session 与 Thread　工程
  - 跨期 · Checkpoint 状态检查点　工程
  - 跨期 · Interrupt 中断与恢复　工程
  - 跨期 · 历史回放与状态分叉　工程
  - 跨期 · 状态合并 Reducer　工程
  - 跨期 · 动态分发与归并　模式
  - 跨期 · Middleware 中间件　工程
  - 跨期 · 持久执行 Durable Execution　工程
  - 跨期 · 幂等调用与去重　工程
  - 跨期 · 任务状态与取消　工程
  - 跨期 · 控制器与计算沙箱　架构
  - 跨期 · Amazon Bedrock AgentCore　平台
  - 跨期 · Artifact 结果交付　工程
- **工作区、权限与验收**　工作区和助手要有明确的授权、回退和审计机制。
  - 跨期 · Aider 仓库地图　工程
  - 跨期 · Git Worktree 并行工作区　工程
  - 跨期 · 代码检查点与回退　工程
  - 跨期 · Ralph 外部迭代循环　模式
  - 跨期 · 网关与会话路由　架构
  - 跨期 · 定时任务、心跳与唤醒　工程
  - 跨期 · 持久个人助手　架构
  - 跨期 · MCP 授权与传输　规范
  - 跨期 · Trace Grading 轨迹评分　方法
  - 跨期 · 失败集、回归集与留出集　工程
  - 跨期 · 智能体身份与用户委托　工程
  - 跨期 · 隔离记忆与运行轨迹　工程
  - 跨期 · 工具级策略检查　工程
  - 跨期 · 人在回路 HITL　模式
  - 跨期 · 授权、执行与审计证据　工程

## 决策与模型基础

如何观察、学习和选择行动

### 智能体的基本构型

判断一个系统有多强的自主性，先看什么？ 用感知、状态、目标、决策和执行描述系统。经典智能体类型是设计选择，并非产品等级。

#### 先定义任务环境

同一模型在不同观察范围、工具权限和成功判据下，表现会发生变化。

##### 跨期 · PEAS 任务说明（概念）

- 机制　先写绩效标准、环境、执行器与传感器，再决定如何做决策。
- 条件与局限　以订票为例，看到可选航班、能够下单、收到出票确认是三个不同事实。
- 相关节点　自主、反应、主动与社会性、任务、试次与评分器
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

##### 跨期 · 理性智能体 Rational Agent（概念）

- 机制　基于已有观察、知识和可选动作，选择预期表现最好的行动。
- 条件与局限　理性取决于当时可用信息。结果不理想不能单独证明当时决策不合理。
- 相关节点　PEAS 任务说明、效用导向型
- 参考资料　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)

#### 内部怎样选动作

反射、状态、目标、效用与学习机制可以组合在同一系统中。

##### 跨期 · 简单反射型（架构）

- 机制　只按当前观察匹配条件与动作，在可见信息充足时快速响应。
- 条件与局限　若两个隐藏状态具有相同表象却需要相反动作，只看当前观察就会选错。
- 相关节点　基于模型的反射型、包容架构 Subsumption
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

##### 跨期 · 基于模型的反射型（架构）

- 机制　结合过去内部状态、新观测和动作效果，估计当前环境再选择响应。
- 条件与局限　这里的“模型”指对状态变化的描述，可以完全由规则实现。
- 相关节点　简单反射型、POMDP 部分可观测决策
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

##### 跨期 · 目标导向型（架构）

- 机制　依据目标状态判断候选行动的后果，可通过搜索或规划选择动作。
- 条件与局限　当多种路径都能达到目标时，还需其他标准区分成本和风险。
- 相关节点　STRIPS 动作模型、效用导向型
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

##### 跨期 · 效用导向型（架构）

- 机制　用效用函数比较结果的偏好，在有不确定性时权衡多种可能后果。
- 条件与局限　效用定义遗漏的目标不会自动得到满足，必须核对优化标准。
- 相关节点　MDP 马尔可夫决策过程、人类偏好学习
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

##### 跨期 · 学习型智能体（架构）

- 机制　根据经验反馈改进后续表现，区分行动、评价、学习和探索等职能。
- 条件与局限　学习可以改变策略、经验库或其他组件，需指出到底更新了什么。
- 相关节点　Q-learning、Reflexion 反思记忆、Agent Lightning 执行训练解耦
- 参考资料　[001 Artificial Intelligence: A Modern Approach, Chapter 2 - Intelligent Agents (slides)](<https://aima.cs.berkeley.edu/slides-pdf/chapter02.pdf>)　[002 Artificial Intelligence: A Modern Approach, 4e, Chapter 2 - Intelligent Agents](<https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf>)

#### 从逻辑程序到多智能体平台

早期软件智能体就已有显式目标、事件和通信协议。

##### 1996 · AgentSpeak(L) 逻辑编程（语言）

- 机制　用事件、信念、目标和计划库实现 BDI 风格的决策。
- 条件与局限　计划集合来自显式程序。碰到未覆盖的目标要有失败处理方式。
- 相关节点　BDI 信念、愿望、意图、Jason 解释器
- 参考资料　[003 AgentSpeak(L): BDI agents speak out in a logical computable language](<https://doi.org/10.1007/BFb0031845>)

##### 2007 · JADE 与 FIPA 消息（框架）

- 机制　分布式平台围绕智能体生命周期、服务发现和标准消息组织交互。
- 条件与局限　日期取专著年份。服务发现与消息交换在大语言模型兴起前就已存在。
- 相关节点　合同网 Contract Net、A2A 智能体互操作
- 参考资料　[004 Developing Multi-Agent Systems with JADE](<https://doi.org/10.1002/9780470058411>)

##### 2007 · Jason 解释器（框架）

- 机制　在扩展的 AgentSpeak 语义上运行计划、事件处理与多智能体通信。
- 条件与局限　此处采用专著年份。模型驱动的自由规划与预定义计划库各有适用场景。
- 相关节点　AgentSpeak(L) 逻辑编程
- 参考资料　[005 Programming Multi-Agent Systems in AgentSpeak using Jason](<https://doi.org/10.1002/9780470061848>)　[006 Jason, a BDI agent programming language](<https://jason-lang.github.io/>)

#### 从受限语言环境到任务型助手

自然语言接口可以先映射到有限动作集合，再演化为开放的工具选择。

##### 1972 · SHRDLU 积木世界（系统）

- 机制　在受限积木环境中把语言指代、推理和虚拟物体操作相连接。
- 条件与局限　环境中对象和可行动作有限，迁移到开放环境需要新的表示与约束。
- 相关节点　ELIZA 模式对话、Shakey 机器人
- 参考资料　[007 Understanding natural language](<https://doi.org/10.1016/0010-0285(72)90002-3>)

##### 2011.10 · Siri 语音任务助手（产品）

- 机制　识别自然语言请求，借系统服务完成信息查询和提醒等任务。
- 条件与局限　任务集合受当时可接入的服务限制，语音只是交互模态。
- 相关节点　Rasa NLU 与对话管理、实时语音与工具调用
- 参考资料　[008 Apple Launches iPhone 4S, iOS 5 & iCloud](<https://www.apple.com/newsroom/2011/10/04Apple-Launches-iPhone-4S-iOS-5-iCloud/>)

##### 2017.12 · Rasa NLU 与对话管理（框架）

- 机制　把意图、实体等语言理解结果交给有状态的对话策略来选择下一步。
- 条件与局限　结构明确的流程可追踪，开放任务需要额外规划或工具发现。
- 相关节点　Routing 条件路由、ChatGPT 多轮助手
- 参考资料　[009 Rasa: Open Source Language Understanding and Dialogue Management](<https://arxiv.org/abs/1712.05181>)　[010 Business Logic with Flows - Rasa Documentation](<https://rasa.com/docs/reference/primitives/flows>)

##### 跨期 · Alexa 自定义技能（接口）

- 机制　把用户话语映射成意图与槽位，通过服务处理请求并返回结果。
- 条件与局限　语音平台中的技能通常定义可交互服务，与文件化 Agent Skills 的装载机制不同。
- 相关节点　Agent Skills 技能包、Rasa NLU 与对话管理
- 参考资料　[011 Understand Custom Skills | Alexa Skills Kit](<https://developer.amazon.com/en-US/docs/alexa/custom-skills/understanding-custom-skills.html>)

### 经典智能体与规划

怎么让机器围绕目标行动？ 从反馈控制到符号规划，行动者需要表示目标、状态和动作的后果。

#### 闭环与交互

能交流和能行动是两种能力，区别在于外部结果能否改变后续选择。

##### 1943 · 目标与负反馈（理论）

- 机制　比较观测与目标，用偏差修正下一次动作。
- 条件与局限　恒温器有反馈，但单凭反馈无法说明它会拆解复杂任务。
- 相关节点　Agent Loop 运行循环
- 参考资料　[012 Behavior, Purpose and Teleology](<https://doi.org/10.1086/286788>)

##### 1950 · 模仿游戏（理论）

- 机制　通过对话表现讨论机器智能的可观察标准。
- 条件与局限　流畅对话无法证明系统能执行外部任务。
- 相关节点　ELIZA 模式对话
- 参考资料　[013 Computing Machinery and Intelligence (A. M. Turing)](<https://doi.org/10.1093/mind/LIX.236.433>)

##### 1966 · ELIZA 模式对话（系统）

- 机制　匹配关键词与改写规则，从输入构造回复。
- 条件与局限　可以维持对话，持续目标与环境反馈需要另行实现。
- 相关节点　ChatGPT 多轮助手
- 参考资料　[014 ELIZA - A Computer Program For the Study of Natural Language Communication Between Man and Machine](<https://doi.org/10.1145/365153.365168>)

##### 1966 · Shakey 机器人（系统）

- 机制　把环境感知、路线规划和物体操作组合到移动机器人。
- 条件与局限　SRI 项目持续到 1972 年。物理行动让计划假设接受执行检验。
- 相关节点　STRIPS 动作模型、SayCan 语言与可行性
- 参考资料　[015 Shakey the Robot - SRI](<https://www.sri.com/hoi/shakey-the-robot/>)

#### 符号搜索与状态转移

把“要做什么”写成目标，把“能做什么”写成可检验的操作。

##### 1968 · A\* 启发式搜索（算法）

- 机制　综合已付代价和剩余代价估计，优先展开候选路径。
- 条件与局限　需要可枚举的后继状态。启发函数的性质关系到最优性。
- 相关节点　UCT 与蒙特卡洛树搜索、ToT 思维树
- 参考资料　[016 A Formal Basis for the Heuristic Determination of Minimum Cost Paths](<https://doi.org/10.1109/TSSC.1968.300136>)

##### 1971 · STRIPS 动作模型（算法）

- 机制　用逻辑条件判断动作是否可用，用增删事实表示结果。
- 条件与局限　动作效果定义错误时，形式上成立的计划也可能执行失败。
- 相关节点　HTN 层次任务网络、PDDL 规划描述语言
- 参考资料　[017 Strips: A new approach to the application of theorem proving to problem solving](<https://doi.org/10.1016/0004-3702(71)90010-5>)

##### 1972 · 泛化计划与执行监控（论文）

- 机制　从已有机器人计划提取可复用步骤，执行中检查条件。
- 条件与局限　环境偏离假设时，先判断哪些步骤仍然可用。
- 相关节点　HTN 层次任务网络、Agent Skills 技能包
- 参考资料　[018 Learning and executing generalized robot plans](<https://doi.org/10.1016/0004-3702(72)90051-3>)

##### 1994 · HTN 层次任务网络（算法）

- 机制　将复合任务按领域方法递归拆解为可执行的基本动作。
- 条件与局限　分解规则由领域知识给出，不能直接等同于语言模型生成的待办列表。
- 相关节点　Plan-and-Solve 先规划再解题、动态编排与执行者
- 参考资料　[019 HTN Planning: Complexity and Expressivity (AAAI 1994)](<https://cdn.aaai.org/AAAI/1994/AAAI94-173.pdf>)

##### 1998 · PDDL 规划描述语言（规范）

- 机制　分开描述领域中的动作规则与具体问题的初始状态、目标。
- 条件与局限　可将同一个问题交给不同规划器。求解仍由算法完成。
- 相关节点　STRIPS 动作模型
- 参考资料　[020 PDDL - The Planning Domain Definition Language, v1.2 (AIPS 1998)](<https://www.cs.cmu.edu/~mmv/planning/readings/98aips-PDDL.pdf>)

#### 智能体架构

反应、显式推理、长期承诺可以在同一系统里组合。

##### 1986 · 包容架构 Subsumption（架构）

- 机制　让多层行为并行运行，高层可抑制或替代低层信号。
- 条件与局限　避障等快速反应可以独立于完整世界模型运行。
- 相关节点　Shakey 机器人
- 参考资料　[021 A robust layered control system for a mobile robot](<https://doi.org/10.1109/JRA.1986.1087032>)

##### 1987 · Soar 认知架构（架构）

- 机制　在问题空间选择操作，遇到决策僵局可形成子目标。
- 条件与局限　规则、搜索和经验学习各自承担不同职责。
- 相关节点　BDI 信念、愿望、意图、HTN 层次任务网络
- 参考资料　[022 SOAR: An architecture for general intelligence](<https://doi.org/10.1016/0004-3702(87)90050-6>)

##### 1995 · 自主、反应、主动与社会性（理论）

- 机制　用能否自主控制、回应环境、主动追求目标、与他者交互描述智能体。
- 条件与局限　这组性质有助于比较系统的不同维度，无法合成统一智能等级。
- 相关节点　BDI 信念、愿望、意图、Agent Loop 运行循环
- 参考资料　[023 Intelligent agents: theory and practice](<https://doi.org/10.1017/S0269888900008122>)

##### 1995 · BDI 信念、愿望、意图（架构）

- 机制　区分对世界的判断、候选目标和已承诺执行的目标。
- 条件与局限　可以解释何时坚持当前计划、何时因新证据重新考虑。
- 相关节点　Plan-and-Solve 先规划再解题、Magentic-One 双层账本
- 参考资料　[024 BDI Agents: From Theory to Practice (ICMAS 1995)](<https://cdn.aaai.org/ICMAS/1995/ICMAS95-042.pdf>)

### 强化学习与世界模型

规则写不全时，行动策略怎样学出来？ 把行动看作序列决策，借助奖励、经验或模拟来改进策略。

#### 状态、不确定性与回报

先说明环境能看见什么、奖励何时出现，再谈学习和规划。

##### 1957 · MDP 马尔可夫决策过程（理论）

- 机制　定义状态、动作、转移和奖励，优化长期累积回报。
- 条件与局限　状态表示要足以预测下一步，现实观测往往只覆盖一部分。
- 相关节点　POMDP 部分可观测决策、TD 时序差分
- 参考资料　[025 A Markovian Decision Process](<https://doi.org/10.1512/iumj.1957.6.56038>)

##### 1988 · TD 时序差分（算法）

- 机制　用即时奖励和下一状态的价值估计修正当前估计。
- 条件与局限　可在任务结束前学习，但自举会传播已有估计偏差。
- 相关节点　Q-learning
- 参考资料　[026 Learning to predict by the methods of temporal differences](<https://doi.org/10.1007/BF00115009>)

##### 1991 · Dyna 学习与规划（架构）

- 机制　从真实经验更新策略相关估计，再从学到的模型生成模拟经验。
- 条件与局限　模拟能复用经验，也会放大模型错误。
- 相关节点　World Models 世界模型、MuZero 学习式规划
- 参考资料　[027 Dyna, an integrated architecture for learning, planning, and reacting](<https://doi.org/10.1145/122344.122377>)

##### 1992 · Q-learning（算法）

- 机制　用样本更新状态与动作的价值，逐渐改进动作选择。
- 条件与局限　此处采用期刊论文年份。大状态空间还需要函数近似。
- 相关节点　DQN 深度动作价值
- 参考资料　[028 Q-learning](<https://doi.org/10.1007/BF00992698>)

##### 1998 · POMDP 部分可观测决策（理论）

- 机制　根据动作和新观测更新对隐状态的概率判断。
- 条件与局限　适合解释为什么只看当前一张截图容易丢失任务状态。
- 相关节点　MemGPT 分层记忆、CUA 与 Operator
- 参考资料　[029 Planning and acting in partially observable stochastic domains](<https://doi.org/10.1016/S0004-3702(98)00023-X>)

##### 1999 · Options 时间抽象（算法）

- 机制　将带启动条件、内部策略和终止条件的一串动作视作一个选项。
- 条件与局限　可以分层决策。选项的学习与文件化技能包属于不同机制。
- 相关节点　Agent Skills 技能包、RT-1 机器人策略
- 参考资料　[030 Between MDPs and semi-MDPs: A framework for temporal abstraction in reinforcement learning](<https://doi.org/10.1016/S0004-3702(99)00052-1>)

#### 搜索与策略学习

搜索在当前任务上试算，训练让下次的策略发生变化。

##### 2006 · UCT 与蒙特卡洛树搜索（算法）

- 机制　把探索奖励放入树节点选择，用模拟结果更新各分支估计。
- 条件与局限　依赖可模拟的环境或可靠的评价函数。试错代价决定搜索预算。
- 相关节点　AlphaGo 策略与价值网络、LATS 语言智能体树搜索
- 参考资料　[031 Bandit Based Monte-Carlo Planning](<https://doi.org/10.1007/11871842_29>)

##### 2013 · DQN 深度动作价值（算法）

- 机制　以神经网络从画面估计动作价值，用经验回放重用交互样本。
- 条件与局限　这里取 Atari 预印本年份。奖励与任务分布仍由环境提供。
- 相关节点　Q-learning
- 参考资料　[032 Playing Atari with Deep Reinforcement Learning](<https://arxiv.org/abs/1312.5602>)

##### 2016 · AlphaGo 策略与价值网络（系统）

- 机制　结合策略网络、价值估计和树搜索来选棋。
- 条件与局限　围棋有明确规则和终局，开放网页任务难以得到同样可靠的模拟器。
- 相关节点　AlphaZero 自我博弈、UCT 与蒙特卡洛树搜索
- 参考资料　[033 Mastering the game of Go with deep neural networks and tree search](<https://doi.org/10.1038/nature16961>)

##### 2017 · PPO 近端策略优化（算法）

- 机制　用受限制的策略更新目标训练行动分布。
- 条件与局限　常见裁剪形式减少一次更新过大的风险，不能保证奖励设计正确。
- 相关节点　InstructGPT 与 RLHF、GRPO 组相对策略优化
- 参考资料　[034 Proximal Policy Optimization Algorithms](<https://arxiv.org/abs/1707.06347>)

##### 2017 · AlphaZero 自我博弈（系统）

- 机制　用规则、自我对弈和树搜索产生训练信号。
- 条件与局限　适用于有规则和可判定结果的场景，自我对话本身不提供胜负标准。
- 相关节点　MuZero 学习式规划
- 参考资料　[035 Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm](<https://arxiv.org/abs/1712.01815>)

#### 学习环境模型

可以先在内部模型里预演，也可以把历史轨迹直接当序列。

##### 2018 · World Models 世界模型（架构）

- 机制　学习压缩的环境表示和随动作变化的动态，用它辅助控制。
- 条件与局限　长期滚动预测可能偏离真实环境，需用新观测校正。
- 相关节点　Dreamer 潜空间想象、RAP 以世界模型作规划
- 参考资料　[036 World Models](<https://arxiv.org/abs/1803.10122>)

##### 2019 · Dreamer 潜空间想象（算法）

- 机制　在学到的潜在动态里生成未来轨迹，训练行为策略。
- 条件与局限　这里的“想象”用于控制，与对话记忆的离线整理有不同目标。
- 相关节点　ChatGPT Dreaming 后台综合
- 参考资料　[037 Dream to Control: Learning Behaviors by Latent Imagination](<https://arxiv.org/abs/1912.01603>)

##### 2019 · MuZero 学习式规划（算法）

- 机制　为搜索学习奖励、价值与策略等决策所需预测。
- 条件与局限　模型可服务于行动选择，无需逐像素还原未来画面。
- 相关节点　UCT 与蒙特卡洛树搜索、RAP 以世界模型作规划
- 参考资料　[038 Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model](<https://arxiv.org/abs/1911.08265>)

##### 2021 · Decision Transformer（架构）

- 机制　将目标回报、状态和动作串成序列，在历史轨迹上预测下一步。
- 条件与局限　受离线数据覆盖限制。指定高回报不保证出现相应的能力。
- 相关节点　Transformer 自注意力、RT-1 机器人策略
- 参考资料　[039 Decision Transformer: Reinforcement Learning via Sequence Modeling](<https://arxiv.org/abs/2106.01345>)

### 语言模型与行动接口

为什么自然语言可以成为控制入口？ 预训练提供通用表示，指令学习塑造交互方式，外部环境再把文本变成可验证的行动。

#### 从表示到任务迁移

预训练先提供可迁移的模型，具体任务可以用提示、微调或外部工具接入。

##### 2017.01 · MoE 稀疏专家路由（架构）

- 机制　门控网络为输入选择部分专家子网络参与计算。
- 条件与局限　专家位于同一模型的计算图内。多智能体则有独立的任务状态或行动循环。
- 相关节点　主管委派 Agents as Tools、Kimi K2.5 · PARL
- 参考资料　[040 Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer](<https://arxiv.org/abs/1701.06538>)　[041 Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity](<https://arxiv.org/abs/2101.03961>)

##### 2017.06 · Transformer 自注意力（架构）

- 机制　用注意力建模序列中不同位置的关系，支持并行训练。
- 条件与局限　这是大量语言模型的底层架构，应用仍需决定何时行动与停止。
- 相关节点　GPT 生成式预训练、BERT 双向表示
- 参考资料　[042 Attention Is All You Need](<https://arxiv.org/abs/1706.03762>)

##### 2018.06 · GPT 生成式预训练（模型）

- 机制　以文本预测学习可迁移表示，再针对下游任务适配。
- 条件与局限　角色、工具和长期任务状态都需要额外机制。
- 相关节点　GPT-3 与上下文学习
- 参考资料　[043 Improving language understanding with unsupervised learning](<https://openai.com/index/language-unsupervised/>)

##### 2018.10 · BERT 双向表示（模型）

- 机制　让上下文两侧共同参与掩码词预测，为编码与匹配提供表示。
- 条件与局限　可作检索器和重排器的基础，编码检索与生成行动承担不同职责。
- 相关节点　DPR 稠密检索、ColBERT 后期交互
- 参考资料　[044 BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](<https://arxiv.org/abs/1810.04805>)

##### 2020.05 · GPT-3 与上下文学习（模型）

- 机制　在输入中给出任务示例，让同一模型按示例完成新任务。
- 条件与局限　示例只影响当次上下文，持久学习需要其他途径。
- 相关节点　CoT 思维链提示、Agent Skills 技能包
- 参考资料　[045 Language Models are Few-Shot Learners](<https://arxiv.org/abs/2005.14165>)

##### 2021.06 · LoRA 低秩适配（算法）

- 机制　冻结基础权重，在部分层加入少量可训练的低秩参数。
- 条件与局限　适合稳定、可积累训练数据的能力。频繁改变的事实更适合外部存储。
- 相关节点　InstructGPT 与 RLHF、RAG 检索增强生成
- 参考资料　[046 LoRA: Low-Rank Adaptation of Large Language Models](<https://arxiv.org/abs/2106.09685>)

#### 从语言到观察与动作

文字、图片、程序和网页都可以成为行动循环的一部分。

##### 2021.02 · CLIP 图文对齐（模型）

- 机制　利用配对图像与文本的对比学习，让视觉和语义能互相匹配。
- 条件与局限　图文相似度没有直接给出屏幕坐标与操作后果。
- 相关节点　LLaVA 视觉指令微调、CUA 与 Operator
- 参考资料　[047 Learning Transferable Visual Models From Natural Language Supervision](<https://arxiv.org/abs/2103.00020>)

##### 2021.08 · Codex 代码模型（模型）

- 机制　把自然语言意图翻译为代码，供解释器或应用执行。
- 条件与局限　2021 年指代码模型。2025 年同名产品拥有仓库环境和任务循环。
- 相关节点　Codex 云端编程任务、PAL 程序辅助求解
- 参考资料　[048 OpenAI Codex](<https://openai.com/index/openai-codex/>)

##### 2021.12 · WebGPT 浏览与引用（论文）

- 机制　在文本浏览器中搜索、打开页面和摘录来源，再生成长回答。
- 条件与局限　引用可追溯到网页，仍应逐条核对网页是否支持结论。
- 相关节点　Deep Research 深度研究、WebArena 网页任务
- 参考资料　[049 WebGPT: Browser-assisted question-answering with human feedback](<https://arxiv.org/abs/2112.09332>)

##### 2023.04 · LLaVA 视觉指令微调（模型）

- 机制　把视觉编码器连接到语言模型，用图文指令训练多模态对话。
- 条件与局限　识别图标和把动作准确落到控件上依赖不同的评测。
- 相关节点　UI-TARS 原生 GUI 智能体
- 参考资料　[050 Visual Instruction Tuning](<https://arxiv.org/abs/2304.08485>)

#### 指令跟随与偏好

能遵循指令、会选择工具和完成真实目标，需要不同的训练信号。

##### 2017.06 · 人类偏好学习（训练）

- 机制　让人比较两段行为，用偏好拟合奖励，再优化策略。
- 条件与局限　人的判断会受呈现方式影响，奖励模型也可能被策略过度优化。
- 相关节点　InstructGPT 与 RLHF、DPO 直接偏好优化
- 参考资料　[051 Deep reinforcement learning from human preferences](<https://arxiv.org/abs/1706.03741>)

##### 2022.03 · InstructGPT 与 RLHF（训练）

- 机制　先做示范监督微调，再学人类偏好奖励，用策略优化改进行为。
- 条件与局限　训练更贴合偏好，真实任务成功还需要运行证据。
- 相关节点　PPO 近端策略优化、ChatGPT 多轮助手、DPO 直接偏好优化
- 参考资料　[052 Training language models to follow instructions with human feedback](<https://arxiv.org/abs/2203.02155>)

##### 2022.11 · ChatGPT 多轮助手（产品）

- 机制　把对话历史用于追问、纠错与澄清，降低语言交互门槛。
- 条件与局限　早期对话与后来可操纵电脑的产品应按版本区分。
- 相关节点　ChatGPT Plugins 插件、ChatGPT Agent 研究与行动
- 参考资料　[053 Introducing ChatGPT](<https://openai.com/index/chatgpt/>)

##### 2022.12 · Constitutional AI（训练）

- 机制　按书面原则让模型批评并修订输出，再以 AI 偏好信号进行训练。
- 条件与局限　原则和偏好可以影响模型行为，工具授权还需运行时强制执行。
- 相关节点　输入与输出护栏、沙箱文件与网络边界
- 参考资料　[054 Constitutional AI: Harmlessness from AI Feedback](<https://arxiv.org/abs/2212.08073>)

### 推理、分解与搜索

任务一长，如何降低一次猜错的代价？ 从单条推理路径到候选搜索、外部验证和按难度分配计算量。

#### 提示与任务分解

组织问题能减少遗漏，但语言步骤还要与环境中的实际动作对应。

##### 2022.01 · CoT 思维链提示（方法）

- 机制　在示例中呈现中间推导，帮助模型解决多步问题。
- 条件与局限　推导文本与工具日志承担不同作用，前者不能证明操作已经发生。
- 相关节点　ReAct 推理与行动交替、ToT 思维树
- 参考资料　[055 Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](<https://arxiv.org/abs/2201.11903>)

##### 2022.05 · Zero-shot CoT（方法）

- 机制　使用通用分步提示，在缺少人工示例时引导多步推理。
- 条件与局限　对模型与任务敏感。需通过可核验的结果来比较提示效果。
- 相关节点　CoT 思维链提示
- 参考资料　[056 Large Language Models are Zero-Shot Reasoners](<https://arxiv.org/abs/2205.11916>)

##### 2022.05 · Least-to-Most 由简到繁（方法）

- 机制　把复杂问题拆成较易子问题，后一步利用前一步的答案。
- 条件与局限　若前面答案错误，后续步骤会继承偏差。
- 相关节点　Plan-and-Solve 先规划再解题
- 参考资料　[057 Least-to-Most Prompting Enables Complex Reasoning in Large Language Models](<https://arxiv.org/abs/2205.10625>)

##### 2023.05 · Plan-and-Solve 先规划再解题（方法）

- 机制　首先列出求解计划，再按计划完成子问题。
- 条件与局限　静态计划适合条件清楚的问题。工具结果改变条件时需要重规划。
- 相关节点　Plan-and-Execute 动态重规划、HTN 层次任务网络
- 参考资料　[058 Plan-and-Solve Prompting: Improving Zero-Shot Chain-of-Thought Reasoning by Large Language Models](<https://arxiv.org/abs/2305.04091>)

#### 一条路径到多候选

采样、树搜索与图复用分别改变候选的产生、选择和合并方式。

##### 2022.03 · Self-Consistency 自洽采样（方法）

- 机制　独立采样多条推理路径，再按最终答案聚合。
- 条件与局限　多个相同模型可能共享系统偏差，多数一致无法替代证据。
- 相关节点　Multi-Agent Debate 多方辩论、蜜蜂选址与法定数
- 参考资料　[059 Self-Consistency Improves Chain of Thought Reasoning in Language Models](<https://arxiv.org/abs/2203.11171>)

##### 2023.05 · ToT 思维树（方法）

- 机制　在若干中间候选之间评估、展开或回退。
- 条件与局限　分支越宽调用越多。候选评价器偏差会提前剪掉正确路径。
- 相关节点　A\* 启发式搜索、LATS 语言智能体树搜索、GoT 思维图
- 参考资料　[060 Tree of Thoughts: Deliberate Problem Solving with Large Language Models](<https://arxiv.org/abs/2305.10601>)

##### 2023.05 · RAP 以世界模型作规划（方法）

- 机制　让模型预测行动后的状态，通过树搜索比较未来路径。
- 条件与局限　想象出来的后果可能不真实，应与可执行反馈对照。
- 相关节点　World Models 世界模型、UCT 与蒙特卡洛树搜索
- 参考资料　[061 Reasoning with Language Model is Planning with World Model](<https://arxiv.org/abs/2305.14992>)

##### 2023.08 · GoT 思维图（方法）

- 机制　用图表示中间结果及依赖，使不同分支可合并或再加工。
- 条件与局限　这里的图描述推理内容。执行图还涉及状态持久化和副作用。
- 相关节点　ToT 思维树、LangGraph 有状态图
- 参考资料　[062 Graph of Thoughts: Solving Elaborate Problems with Large Language Models](<https://arxiv.org/abs/2308.09687>)

##### 2023.10 · LATS 语言智能体树搜索（方法）

- 机制　将行动、环境反馈、反思和树搜索组合成可探索的轨迹。
- 条件与局限　外部系统若无法回滚，尝试多条真实分支可能重复产生副作用。
- 相关节点　UCT 与蒙特卡洛树搜索、ReAct 推理与行动交替、持久执行 Durable Execution
- 参考资料　[063 Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models](<https://arxiv.org/abs/2310.04406>)

#### 验证与试时计算

优化推理质量的资源包括候选数量、评估器和下次尝试的预算。

##### 2021.10 · 候选验证器 Verifier（训练）

- 机制　生成多个解答，训练独立模型为候选排序。
- 条件与局限　验证器只能从给定候选里选，若都错就需要再生成或换方法。
- 相关节点　过程奖励与结果奖励、Self-Consistency 自洽采样
- 参考资料　[064 Training Verifiers to Solve Math Word Problems](<https://arxiv.org/abs/2110.14168>)

##### 2023.05 · 过程奖励与结果奖励（训练）

- 机制　对中间步骤给反馈，或仅判断最终答案，二者提供不同粒度的监督。
- 条件与局限　中间标签更细也更昂贵。过程高分仍需终点验收。
- 相关节点　候选验证器 Verifier、RLVR 可验证奖励
- 参考资料　[065 Let's Verify Step by Step](<https://arxiv.org/abs/2305.20050>)

##### 2023.09 · CoVe 验证链（方法）

- 机制　先拟答案，生成核验问题，分别作答后修订原结果。
- 条件与局限　若核验始终依赖同一错误知识，仍会保留错误。
- 相关节点　Self-Refine 自我修订、WebGPT 浏览与引用
- 参考资料　[066 Chain-of-Verification Reduces Hallucination in Large Language Models](<https://arxiv.org/abs/2309.11495>)

##### 2024.08 · 按难度分配推理计算（论文）

- 机制　比较多采样、反复修订和搜索，把算力分配给更有收益的步骤。
- 条件与局限　最优分配会随题型、模型和预算变化。
- 相关节点　o1 推理模型、s1 推理预算控制
- 参考资料　[067 Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters](<https://arxiv.org/abs/2408.03314>)

##### 2024.09 · o1 推理模型（模型）

- 机制　通过强化学习改进推理，并在回答前投入更多计算。
- 条件与局限　更长推理与外部任务执行是两条轴，完成任务仍需检查结果。
- 相关节点　DeepSeek-R1 与 R1-Zero、按难度分配推理计算
- 参考资料　[068 Learning to reason with LLMs](<https://openai.com/index/learning-to-reason-with-llms/>)

##### 2025.01 · s1 推理预算控制（方法）

- 机制　研究用提前截断或延长生成来控制思考预算。
- 条件与局限　延长预算可能提升部分任务表现，也会增加延迟。
- 相关节点　按难度分配推理计算
- 参考资料　[069 s1: Simple test-time scaling](<https://arxiv.org/abs/2501.19393>)

## 单体行动与知识

如何调用工具、取证和保留状态

### 单智能体行动循环

系统何时由生成回答转为追踪目标？ 模型选择下一步，运行器执行并带回观察，外部条件决定继续、改道或结束。

#### 决策与执行分离

模型提出动作，环境决定动作实际上发生了什么。

##### 2022.05 · MRKL 专家模块路由（架构）

- 机制　将语言理解与计算器、知识库等专用模块组合，按问题分流。
- 条件与局限　模块路由可能只发生一次。持续追踪目标需要额外状态。
- 相关节点　Function Calling 函数调用、Routing 条件路由
- 参考资料　[070 MRKL Systems: A modular, neuro-symbolic architecture that combines large language models, external knowledge sources and discrete reasoning](<https://arxiv.org/abs/2205.00445>)

##### 2022.10 · ReAct 推理与行动交替（方法）

- 机制　交错选择行动、读取外部观察和修正解题方向。
- 条件与局限　工具失败也应成为观察，模型写出的“已完成”还需与真实结果对照。
- 相关节点　Agent Loop 运行循环、CoT 思维链提示、WebGPT 浏览与引用
- 参考资料　[071 ReAct: Synergizing Reasoning and Acting in Language Models](<https://arxiv.org/abs/2210.03629>)

##### 2022.11 · PAL 程序辅助求解（方法）

- 机制　让模型生成求解程序，用解释器承担运算。
- 条件与局限　代码能运行只说明语法与环境可用，公式是否正确要单独验证。
- 相关节点　Programmatic Tool Calling、Codex 代码模型
- 参考资料　[072 PAL: Program-aided Language Models](<https://arxiv.org/abs/2211.10435>)

##### 2026.01 · Agent Loop 运行循环（工程）

- 机制　组装输入、请求模型、分发工具调用、回填结果，再判断是否继续。
- 条件与局限　这里用 Codex 的实现说明早已存在的循环。模型输出与工具回执要区分。
- 相关节点　停止条件与预算边界、Agent Harness 智能体运行框架
- 参考资料　[073 Unrolling the Codex agent loop](<https://openai.com/index/unrolling-the-codex-agent-loop/>)　[071 ReAct: Synergizing Reasoning and Acting in Language Models](<https://arxiv.org/abs/2210.03629>)

#### 长目标与重规划

让待办、执行结果和计划可更新，处理原先无法预见的新情况。

##### 2023.03 · BabyAGI 任务队列（原型）

- 机制　把执行、生成后续任务、重排优先级拆开，循环消费队列。
- 条件与局限　初版是任务驱动原型，后续同名仓库方向已有变化。
- 相关节点　Auto-GPT 自主目标循环、Plan-and-Execute 动态重规划
- 参考资料　[074 Task-driven Autonomous Agent Utilizing GPT-4, Pinecone, and LangChain for Diverse Applications - Yohei Nakajima](<https://yoheinakajima.com/task-driven-autonomous-agent-utilizing-gpt-4-pinecone-and-langchain-for-diverse-applications/>)　[075 yoheinakajima/babyagi - Project repository](<https://github.com/yoheinakajima/babyagi>)

##### 2023.04 · Auto-GPT 自主目标循环（原型）

- 机制　给定目标，反复选择搜索、写文件等动作并引用历史信息。
- 条件与局限　工具可用性扩大了行动范围，重复计划和缺少完工判断会消耗预算。
- 相关节点　停止条件与预算边界、MemGPT 分层记忆
- 参考资料　[076 Auto-GPT: An Autonomous GPT-4 Experiment - v0.2.2](<https://github.com/Significant-Gravitas/AutoGPT/tree/v0.2.2>)

##### 2023.05 · ReWOO 计划与观察解耦（方法）

- 机制　先生成带变量依赖的调用计划，执行者填入结果，最后集中作答。
- 条件与局限　减少重复输入。早期结果推翻计划时要有回退路径。
- 相关节点　LLMCompiler 依赖图调度、Plan-and-Execute 动态重规划
- 参考资料　[077 ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models](<https://arxiv.org/abs/2305.18323>)

##### 2024.02 · Plan-and-Execute 动态重规划（架构）

- 机制　规划器拆任务，执行器完成步骤，再根据结果更新剩余计划。
- 条件与局限　应记录哪些步骤已产生外部效果，避免重规划后再次提交。
- 相关节点　Plan-and-Solve 先规划再解题、Magentic-One 双层账本、持久执行 Durable Execution
- 参考资料　[078 Plan-and-Execute Agents](<https://blog.langchain.com/planning-agents/>)

##### 2025.07 · Deep Agents 长程组合（架构）

- 机制　把明确规划、文件系统、子智能体和详细任务说明组合起来。
- 条件与局限　可按需使用其中一部分。文件交接要保留来源和完成标准。
- 相关节点　文件系统作为外部工作区、Subagent 独立子上下文、Agent Harness 智能体运行框架
- 参考资料　[079 Deep Agents](<https://blog.langchain.com/deep-agents/>)　[080 Deep Agents overview - Docs by LangChain](<https://docs.langchain.com/oss/python/deepagents/overview>)

#### 反思与退出

修订文本、积累经验、验证外部结果分别处理不同层次的失败。

##### 2023.03 · Self-Refine 自我修订（方法）

- 机制　同一模型先产生、再批评、再修改一次输出。
- 条件与局限　语气更自信或表达更流畅未必提高事实正确率。
- 相关节点　CoVe 验证链、生成器与评估器循环
- 参考资料　[081 Self-Refine: Iterative Refinement with Self-Feedback](<https://arxiv.org/abs/2303.17651>)

##### 2023.03 · Reflexion 反思记忆（方法）

- 机制　把任务反馈转成语言经验，存入记忆供下一次尝试使用。
- 条件与局限　经验通过上下文生效。错误归因也可能在后续尝试中反复出现。
- 相关节点　情景记忆、GEPA 反思式提示进化
- 参考资料　[082 Reflexion: Language Agents with Verbal Reinforcement Learning](<https://arxiv.org/abs/2303.11366>)

##### 2024.12 · 生成器与评估器循环（模式）

- 机制　依据明确准则评审产物，把可操作的反馈交给下一轮生成。
- 条件与局限　判断标准不清或生成与评估共享盲点时，循环会原地打转。
- 相关节点　规划、生成、评估分离、Outcomes 独立验收
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)

##### 2024.12 · 停止条件与预算边界（工程）

- 机制　根据已验证完成、需要人介入、轮次或成本上限结束当前循环。
- 条件与局限　达到限额表示本次运行终止。是否成功应另看验收证据。
- 相关节点　Outcomes 独立验收、任务、试次与评分器
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)　[084 Prebuilt middleware - Docs by LangChain](<https://docs.langchain.com/oss/python/deepagents/middleware>)

##### 2026.12 · Outcomes 独立验收（工程）

- 机制　Agents API 让独立评估器依照会话目标检查产物，未通过时限轮修订。
- 条件与局限　适合需要判断的标准。可执行测试和数据库状态应优先直接检查。
- 相关节点　生成器与评估器循环、任务、试次与评分器
- 参考资料　[085 Check an agent's work with outcomes | OpenAI API](<https://developers.openai.com/api/docs/guides/agents-api/sessions/outcomes>)　[086 OpenAI API Changelog - 2026 releases](<https://developers.openai.com/api/docs/changelog>)

### 工具学习与函数调用

如何把模型请求变成可靠的外部动作？ 从自然语言选工具、结构化参数到按需发现和代码编排，执行边界始终由宿主掌握。

#### 从想调用到会调用

要识别工具、构造参数、读回结果，再判断工具是否解决了问题。

##### 2023.02 · Toolformer 自监督用工具（训练）

- 机制　构造候选 API 调用，筛选能改善文本预测的样本再训练模型。
- 条件与局限　训练出的能力依赖可用接口和过滤目标，实际操作仍由外部执行。
- 相关节点　ToolRL 工具奖励设计、Gorilla 检索 API 文档
- 参考资料　[087 Toolformer: Language Models Can Teach Themselves to Use Tools](<https://arxiv.org/abs/2302.04761>)

##### 2023.03 · ChatGPT Plugins 插件（产品）

- 机制　通过插件描述和 API 为早期对话助手接入外部服务。
- 条件与局限　这是当年的产品形态，后来的工具调用、MCP 和交互应用有各自接口。
- 相关节点　Function Calling 函数调用、MCP 模型上下文协议
- 参考资料　[088 ChatGPT plugins](<https://openai.com/index/chatgpt-plugins/>)

##### 2023.03 · HuggingGPT 模型工具化（架构）

- 机制　由语言模型分解任务，选择专用模型，执行并汇总跨模态结果。
- 条件与局限　专长模型作为可调用能力存在时，无需独立维持目标。
- 相关节点　MRKL 专家模块路由、主管委派 Agents as Tools
- 参考资料　[089 HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face](<https://arxiv.org/abs/2303.17580>)

##### 2023.05 · Gorilla 检索 API 文档（模型）

- 机制　先找接口文档再生成调用，以适应大量及持续变动的 API。
- 条件与局限　接口说明可能滞后，实际版本和可用权限仍要核验。
- 相关节点　Tool Search 按需发现
- 参考资料　[090 Gorilla: Large Language Model Connected with Massive APIs](<https://arxiv.org/abs/2305.15334>)

##### 2023.07 · ToolLLM 与 ToolBench（训练）

- 机制　收集真实 API，合成指令及工具解题路径，训练和评估选用工具的能力。
- 条件与局限　训练数据覆盖、API 可用性和评判规则都会影响结果。
- 相关节点　BFCL 函数调用榜、MCP-Bench 跨工具任务
- 参考资料　[091 ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs](<https://arxiv.org/abs/2307.16789>)

#### 动作契约

先验证参数，再执行业务动作，最后区分回执、部分成功和失败。

##### 2023.06 · Function Calling 函数调用（接口）

- 机制　模型给出函数名和参数，应用执行并把观测交还模型。
- 条件与局限　合法的函数名不代表有权执行，发出调用也不代表操作成功。
- 相关节点　Structured Outputs 结构化输出、Agent Loop 运行循环、MCP 模型上下文协议
- 参考资料　[092 Function calling and other API updates](<https://openai.com/index/function-calling-and-other-api-updates/>)　[093 Function calling | OpenAI API](<https://developers.openai.com/api/docs/guides/function-calling>)

##### 2024.08 · Structured Outputs 结构化输出（接口）

- 机制　用受支持的 JSON Schema 约束输出结构或严格工具参数。
- 条件与局限　字段符合结构仍可能引用错误对象，业务规则和拒绝分支需要另行检查。
- 相关节点　Function Calling 函数调用、输入与输出护栏
- 参考资料　[094 Introducing Structured Outputs in the API](<https://openai.com/index/introducing-structured-outputs-in-the-api/>)　[095 JSON Schema - What is JSON Schema?](<https://json-schema.org/overview/what-is-jsonschema>)

##### 2025.09 · 工具描述与返回设计（工程）

- 机制　明确名称、参数语义、错误信息和返回范围，用真实任务测试选择行为。
- 条件与局限　大而全的响应挤占上下文。对模型暴露有区分度、可执行的反馈。
- 相关节点　SWE-agent 与 ACI、Tool Search 按需发现
- 参考资料　[096 Writing effective tools for AI agents](<https://www.anthropic.com/research/writing-tools-for-agents>)

##### 2025.11 · 工具调用示例（工程）

- 机制　把可运行示例与形式化参数描述一起提供，说明格式和字段之间的关系。
- 条件与局限　示例帮助说明意图，不能替代运行时的范围、权限和幂等检查。
- 相关节点　Structured Outputs 结构化输出、工具描述与返回设计
- 参考资料　[097 Introducing advanced tool use for Claude](<https://www.anthropic.com/research/advanced-tool-use>)

#### 规模、延迟与预算

工具特别多时，瓶颈转向发现、调度和中间数据搬运。

##### 2023.12 · LLMCompiler 依赖图调度（架构）

- 机制　把函数调用编译成有依赖关系的任务图，就绪的节点可并行执行。
- 条件与局限　共享资源写入可能有隐藏依赖，不能只按参数依赖断定安全并行。
- 相关节点　ReWOO 计划与观察解耦、并行拆分与投票
- 参考资料　[098 An LLM Compiler for Parallel Function Calling](<https://arxiv.org/abs/2312.04511>)

##### 2025.11 · MCP 与代码执行（工程）

- 机制　将工具作为代码接口使用，先在执行环境中筛选和转换大结果。
- 条件与局限　减少进入模型的原始数据，同时需要管理运行环境和数据权限。
- 相关节点　MCP 模型上下文协议、Programmatic Tool Calling
- 参考资料　[099 Code execution with MCP for efficient agents](<https://www.anthropic.com/research/code-execution-with-mcp>)

##### 2025.11 · Tool Search 按需发现（接口）

- 机制　把部分工具延迟加载，先检索候选，再将相关定义送入上下文。
- 条件与局限　漏召回会让模型误以为能力不存在。要区分未发现和调用失败。
- 相关节点　Gorilla 检索 API 文档、即时装载 JIT Context
- 参考资料　[097 Introducing advanced tool use for Claude](<https://www.anthropic.com/research/advanced-tool-use>)　[100 Tool search | OpenAI API](<https://developers.openai.com/api/docs/guides/tools-tool-search>)

##### 2025.11 · Programmatic Tool Calling（接口）

- 机制　模型写程序串联多个工具调用，在执行器里循环、分支和聚合。
- 条件与局限　可减少逐次往返。失败重试要识别程序中已经完成的外部写入。
- 相关节点　PAL 程序辅助求解、持久执行 Durable Execution、沙箱文件与网络边界
- 参考资料　[097 Introducing advanced tool use for Claude](<https://www.anthropic.com/research/advanced-tool-use>)　[101 Programmatic tool calling](<https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling>)

##### 2026.03 · Shell 与受控计算环境（接口）

- 机制　给智能体可持续访问的文件和命令执行环境，以调用现有软件工具。
- 条件与局限　可用命令、文件可见性和网络范围由宿主环境确定。
- 相关节点　沙箱文件与网络边界、文件系统作为外部工作区
- 参考资料　[102 From model to agent: Equipping the Responses API with a computer environment](<https://openai.com/index/equip-responses-api-computer-environment/>)　[103 Shell | OpenAI API](<https://developers.openai.com/api/docs/guides/tools-shell>)

### 知识检索与 Agentic RAG

怎样让答案依赖能追溯的外部材料？ 索引决定能找到什么，检索策略决定何时查、是否重查，引用检验决定结论是否站得住。

#### 索引、召回与重排

先得到候选内容，再精确重排。上游漏掉的证据很难靠后续生成补回。

##### 2019.01 · BERT 段落重排（算法）

- 机制　把问题和候选段落一起输入模型，重新估计相关性并排序。
- 条件与局限　联合计算较贵，常用于候选集。候选集缺失的证据无法靠排序补回。
- 相关节点　DPR 稠密检索、上下文化检索
- 参考资料　[104 Passage Re-ranking with BERT](<https://arxiv.org/abs/1901.04085>)

##### 2020.04 · ColBERT 后期交互（算法）

- 机制　先独立编码查询和文档，再用词元级匹配保留细粒度关联。
- 条件与局限　相比单向量可保留更多局部信息，同时增加存储与查询负担。
- 相关节点　BERT 双向表示、DPR 稠密检索
- 参考资料　[105 ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT](<https://arxiv.org/abs/2004.12832>)

##### 2020.04 · DPR 稠密检索（算法）

- 机制　用双编码器分别生成问题和段落向量，再按相似度召回。
- 条件与局限　语义近似不保证实体、版本、时间完全一致，精确词匹配仍有用。
- 相关节点　RAG 检索增强生成、BGE-M3 混合检索表示
- 参考资料　[106 Dense Passage Retrieval for Open-Domain Question Answering](<https://arxiv.org/abs/2004.04906>)

##### 2024.02 · BGE-M3 混合检索表示（模型）

- 机制　用同一模型支持稠密、稀疏词项和多向量匹配等检索方式。
- 条件与局限　不同信号适合不同问题，融合权重和召回规模要在目标语料上验证。
- 相关节点　DPR 稠密检索、上下文化检索
- 参考资料　[107 M3-Embedding: Multi-Linguality, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation](<https://arxiv.org/abs/2402.03216>)

##### 跨期 · 切片与元数据（工程）

- 机制　按文档结构拆段，为每段保留来源、位置与版本等可追踪字段。
- 条件与局限　块太短会切断条件，块太长会稀释线索。可用原文定位核对召回。
- 相关节点　上下文化检索、RAG 检索增强生成
- 参考资料　[108 Build a semantic search engine with LangChain - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/knowledge-base>)　[109 Contextual retrieval in AI systems](<https://www.anthropic.com/news/contextual-retrieval>)

#### 检索增强生成

检索的基本单元可以是文本块、层次摘要或实体关系。

##### 2020.05 · RAG 检索增强生成（论文）

- 机制　把参数化生成模型与外部文档检索结合，让生成依赖取回的材料。
- 条件与局限　固定检索一次也可做 RAG。是否继续检索要看控制逻辑。
- 相关节点　Self-RAG 检索与自评、Agentic RAG 检索智能体、MemGPT 分层记忆
- 参考资料　[110 Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](<https://arxiv.org/abs/2005.11401>)

##### 2022.12 · HyDE 假设文档（算法）

- 机制　先生成一段可能的答案，再用它的向量到真实语料中查找近邻。
- 条件与局限　生成的假设用于搜索，引用和结论应落在真实文档上。
- 相关节点　DPR 稠密检索、RAG 检索增强生成
- 参考资料　[111 Precise Zero-Shot Dense Retrieval without Relevance Labels](<https://arxiv.org/abs/2212.10496>)

##### 2023.10 · RECOMP 检索内容压缩（算法）

- 机制　先抽取或概括对当前问题有效的检索内容，再交给生成模型。
- 条件与局限　如果压缩删掉反例，短上下文会掩盖错误。需要可回查原文。
- 相关节点　Compaction 上下文压缩、RAG 检索增强生成
- 参考资料　[112 RECOMP: Improving Retrieval-Augmented LMs with Compression and Selective Augmentation](<https://arxiv.org/abs/2310.04408>)

##### 2024.01 · RAPTOR 层次摘要树（算法）

- 机制　对文本分块、聚类并递归生成摘要，在不同层级检索。
- 条件与局限　适合跨段问题。摘要可能遗漏例外，细节仍需回到叶子原文。
- 相关节点　GraphRAG 实体与社区
- 参考资料　[113 RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval](<https://arxiv.org/abs/2401.18059>)

##### 2024.04 · GraphRAG 实体与社区（算法）

- 机制　从语料构造实体关系图与社区摘要，支持跨文档全局问题。
- 条件与局限　图构建和维护有成本。抽取错误可能在社区摘要中被继续放大。
- 相关节点　RAPTOR 层次摘要树、Zep 时间知识图谱
- 参考资料　[114 From Local to Global: A Graph RAG Approach to Query-Focused Summarization](<https://arxiv.org/abs/2404.16130>)

##### 2024.09 · 上下文化检索（工程）

- 机制　索引前为片段补充来自整篇文档的背景，再做向量和词项检索。
- 条件与局限　补充背景要能追溯到原文。改进切片检索与扩大提示窗口解决不同问题。
- 相关节点　切片与元数据、BERT 段落重排
- 参考资料　[109 Contextual retrieval in AI systems](<https://www.anthropic.com/news/contextual-retrieval>)

#### 检索控制与证据核验

把查不查、查哪个库、材料够不够也纳入决策。

##### 2023.09 · RAGAS 分解检索误差（评测）

- 机制　分别评估上下文相关性、答案相关性及回答对材料的忠实程度。
- 条件与局限　评测器自身也有误差。命中正确文档与忠实使用文档需要分别验证。
- 相关节点　LLM-as-a-Judge 模型裁判
- 参考资料　[115 Ragas: Automated Evaluation of Retrieval Augmented Generation](<https://arxiv.org/abs/2309.15217>)

##### 2023.10 · Self-RAG 检索与自评（算法）

- 机制　训练模型按需发起检索，评价材料相关性和回答是否得到支持。
- 条件与局限　模型自评可能失准，需用外部标注或可核对引用复验。
- 相关节点　RAG 检索增强生成、CRAG 纠正式检索
- 参考资料　[116 Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection](<https://arxiv.org/abs/2310.11511>)

##### 2024.01 · CRAG 纠正式检索（算法）

- 机制　评价检索结果质量，必要时补充网络搜索或整理证据。
- 条件与局限　评价器阈值和搜索源质量会影响是否该重查。
- 相关节点　Agentic RAG 检索智能体
- 参考资料　[117 Corrective Retrieval Augmented Generation](<https://arxiv.org/abs/2401.15884>)

##### 2025.01 · Agentic RAG 检索智能体（架构）

- 机制　把检索封装为工具，允许选库、改写问题、评估材料、再次检索或停止。
- 条件与局限　可用循环预算和证据要求防止反复搜索。固定问答也可以走简单路径。
- 相关节点　ReAct 推理与行动交替、Deep Research 深度研究
- 参考资料　[118 Agentic Retrieval-Augmented Generation: A Survey on Agentic RAG](<https://arxiv.org/abs/2501.09136>)　[119 Build a custom RAG agent with LangGraph - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/agentic-rag>)　[120 Retrieval - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/retrieval>)

### 短期状态与长期记忆

怎样跨步骤、跨会话保留可用经验？ 工作状态支撑当前任务，长期记忆需要写入、更新、召回、纠错和遗忘。

#### 按信息用途划分

记忆内容决定写入和召回策略，底层可用文件、向量索引或数据库承载。

##### 2024.10 · 语义记忆（概念）

- 机制　把稳定事实、偏好或关系组织成可更新的资料或记录集合。
- 条件与局限　偏好会变化。若记录相互冲突，需要来源、时间和适用范围。
- 相关节点　Zep 时间知识图谱、Mem0 事实抽取与更新
- 参考资料　[121 Memory for agents](<https://blog.langchain.com/memory-for-agents/>)　[122 Core Concepts](<https://langchain-ai.github.io/langmem/concepts/conceptual_guide/>)

##### 2024.10 · MemTree 动态树状记忆（算法）

- 机制　用树状层级存放不同抽象程度的记录，写入新经历时更新相关路径。
- 条件与局限　高层概括加快定位，但细节必须可回溯到具体记录。
- 相关节点　RAPTOR 层次摘要树、A-MEM 链接笔记
- 参考资料　[123 From Isolated Conversations to Hierarchical Schemas: Dynamic Tree Memory Representation for LLMs](<https://arxiv.org/abs/2410.14052>)

##### 2024.10 · 情景记忆（概念）

- 机制　保存过去某次任务的场景、尝试和后果，遇到相似问题时召回。
- 条件与局限　旧案例只有在约束相近时才可复用。一次成功不能直接提升为规则。
- 相关节点　Reflexion 反思记忆、Memento 案例记忆学习
- 参考资料　[121 Memory for agents](<https://blog.langchain.com/memory-for-agents/>)　[122 Core Concepts](<https://langchain-ai.github.io/langmem/concepts/conceptual_guide/>)

##### 2024.10 · 程序性记忆（概念）

- 机制　以可复用步骤、规则或提示保留“如何完成某事”的经验。
- 条件与局限　应记录前提及适用版本。过时流程会导致系统性误操作。
- 相关节点　Voyager 代码技能库、Agent Skills 技能包
- 参考资料　[121 Memory for agents](<https://blog.langchain.com/memory-for-agents/>)　[122 Core Concepts](<https://langchain-ai.github.io/langmem/concepts/conceptual_guide/>)

##### 跨期 · 短期状态与工作记忆（概念）

- 机制　保存当前目标、对话、工具结果和未决事项，供同一任务继续使用。
- 条件与局限　会话里保存的全部记录常常多于模型这一轮真正读到的内容。
- 相关节点　Context Engineering 上下文工程、Checkpoint 状态检查点
- 参考资料　[124 Memory overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/memory>)　[125 Scaling Managed Agents with stable interfaces](<https://www.anthropic.com/research/managed-agents>)

#### 组织、存取和更新

记录可以按显著性、时间、语义、链接或事实有效期选择。

##### 2023.04 · Generative Agents 记忆流（系统）

- 机制　综合相关性、新近性和重要性召回经历，并通过反思形成高层认识。
- 条件与局限　来自模拟社会的设计。重要性由模型估计，不能保证记录真实。
- 相关节点　情景记忆、A-MEM 链接笔记
- 参考资料　[126 Generative Agents: Interactive Simulacra of Human Behavior](<https://arxiv.org/abs/2304.03442>)

##### 2023.10 · MemGPT 分层记忆（架构）

- 机制　借用虚拟内存思路，管理有限主上下文与可调取的外部记忆。
- 条件与局限　调入错误或遗漏关键片段仍会影响决策，外部容量不限于上下文长度。
- 相关节点　短期状态与工作记忆、文件系统作为外部工作区
- 参考资料　[127 MemGPT: Towards LLMs as Operating Systems](<https://arxiv.org/abs/2310.08560>)

##### 2024.02 · ChatGPT 跨会话记忆（产品）

- 机制　允许后续对话利用先前记住的偏好，并提供查看与删除等控制。
- 条件与局限　产品记忆与模型训练权重的更新机制不同。这里取初版公告时间。
- 相关节点　ChatGPT Dreaming 后台综合
- 参考资料　[128 Memory and new controls for ChatGPT](<https://openai.com/index/memory-and-new-controls-for-chatgpt/>)

##### 2025.01 · Zep 时间知识图谱（架构）

- 机制　用带时间信息的实体关系表示事实变化和跨会话关联。
- 条件与局限　“当时有效”和“现在有效”是不同查询，需要保存时间语义。
- 相关节点　语义记忆、GraphRAG 实体与社区
- 参考资料　[129 Zep: A Temporal Knowledge Graph Architecture for Agent Memory](<https://arxiv.org/abs/2501.13956>)

##### 2025.02 · A-MEM 链接笔记（方法）

- 机制　为经历生成结构化笔记与语义链接，新记录可触发旧记忆更新。
- 条件与局限　链接能支持联想，也可能把不相关的经历错误聚合。
- 相关节点　Generative Agents 记忆流
- 参考资料　[130 A-MEM: Agentic Memory for LLM Agents](<https://arxiv.org/abs/2502.12110>)

##### 2025.04 · Mem0 事实抽取与更新（系统）

- 机制　从对话提取候选事实，与已存记录比较并决定如何更新。
- 条件与局限　抽取与合并会损失原始语境。高影响记录需要可追溯的依据。
- 相关节点　语义记忆、Zep 时间知识图谱
- 参考资料　[131 Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory](<https://arxiv.org/abs/2504.19413>)

#### 学习与整理

记忆可以在任务中更新，也可以在任务结束后离线整理。

##### 2024.10 · LongMemEval 长期记忆评测（评测）

- 机制　分别考查提取、跨会话推理、时间、知识更新和信息不足时的弃答。
- 条件与局限　失败可能发生在写入、召回或读取任一环节，应逐段定位。
- 相关节点　语义记忆、情景记忆
- 参考资料　[132 LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory](<https://arxiv.org/abs/2410.10813>)

##### 2025.06 · MEM1 压缩式状态更新（训练）

- 机制　训练模型将新观测和旧状态整合为紧凑内部状态，用于长程推理。
- 条件与局限　压缩目标要覆盖未来仍需的信息，过早丢弃的线索难以恢复。
- 相关节点　Compaction 上下文压缩、短期状态与工作记忆
- 参考资料　[133 MEM1: Learning to Synergize Memory and Reasoning for Efficient Long-Horizon Agents](<https://arxiv.org/abs/2506.15841>)

##### 2025.08 · Memento 案例记忆学习（架构）

- 机制　用历史问题、行动与结果更新可检索经验，通过案例改善后续决策。
- 条件与局限　适应发生在记忆层，评测时要控制哪些历史经验允许被看到。
- 相关节点　情景记忆、Agent Lightning 执行训练解耦
- 参考资料　[134 Memento: Fine-tuning LLM Agents without Fine-tuning LLMs](<https://arxiv.org/abs/2508.16153>)

##### 2026.06 · ChatGPT Dreaming 后台综合（产品）

- 机制　在交互之外回看历史，整理与更新可供未来会话使用的记忆。
- 条件与局限　综合摘要容易压平例外，需要评估过期信息、纠错和个性化是否得当。
- 相关节点　ChatGPT 跨会话记忆、Claude 记忆巩固实验
- 参考资料　[135 Dreaming: Better memory for a more helpful ChatGPT](<https://openai.com/index/chatgpt-memory-dreaming/>)

##### 2026.11 · Claude 记忆巩固实验（研究）

- 机制　区分任务当下的记录与离线回看，研究如何合并经验并修正错误。
- 条件与局限　这项实验展示了特定配置的效果，迁移到新任务应单测记忆写入和使用。
- 相关节点　ChatGPT Dreaming 后台综合、LongMemEval 长期记忆评测
- 参考资料　[136 The components of agent memory](<https://www.anthropic.com/research/components-of-agent-memory>)

### 上下文工程

模型这一轮究竟应该读到哪些信息？ 把有限的注意力和输入预算用在相关材料上，兼顾完整性、成本和跨轮连续性。

#### 窗口、缓存和注意力

存得下、用得对、重复处理得快，是三个不同的技术目标。

##### 2023.07 · Lost in the Middle 位置效应（研究）

- 机制　实验中，信息出现在长输入不同位置时，模型取用能力会变化。
- 条件与局限　大小相同的上下文也可能表现不同。结论需在目标模型和任务重测。
- 相关节点　即时装载 JIT Context、Compaction 上下文压缩
- 参考资料　[137 Lost in the Middle: How Language Models Use Long Contexts](<https://arxiv.org/abs/2307.03172>)

##### 2023.09 · PagedAttention 与 KV 缓存（工程）

- 机制　把注意力键值缓存切为可管理块，提高服务端内存利用率。
- 条件与局限　缓存服务于推理计算，与跨会话保存用户事实分属两层。
- 相关节点　Prompt Caching 前缀复用、短期状态与工作记忆
- 参考资料　[138 Efficient Memory Management for Large Language Model Serving with PagedAttention](<https://arxiv.org/abs/2309.06180>)

##### 2024.10 · Prompt Caching 前缀复用（接口）

- 机制　重复请求共享稳定前缀的计算，减少重复预填充开销。
- 条件与局限　频繁改动前缀会降低命中率。命中缓存不会让模型获得额外长期记忆。
- 相关节点　PagedAttention 与 KV 缓存、Context Engineering 上下文工程
- 参考资料　[139 Prompt Caching in the API](<https://openai.com/index/api-prompt-caching/>)　[140 Context Engineering for AI Agents: Lessons from Building Manus](<https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus>)

##### 2025.07 · Context Engineering 上下文工程（方法）

- 机制　联合设计系统指令、工具描述、记忆、检索材料和历史记录的装配。
- 条件与局限　提示是其中一部分。每次加入信息都要权衡相关性、来源与剩余预算。
- 相关节点　即时装载 JIT Context、Compaction 上下文压缩、Subagent 独立子上下文
- 参考资料　[141 A Survey of Context Engineering for Large Language Models](<https://arxiv.org/abs/2507.13334>)　[142 Effective context engineering for AI agents](<https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>)

#### 选择、写出和隔离

把当前不需要的内容存到可寻址位置，减少主循环中无关信息。

##### 2025.07 · 文件系统作为外部工作区（工程）

- 机制　将长日志、草稿和中间结果写到文件，主上下文保留位置与摘要。
- 条件与局限　注意路径有效期、并发修改和版本。临时工作区与持久记忆需明确区分。
- 相关节点　MemGPT 分层记忆、Checkpoint 状态检查点
- 参考资料　[140 Context Engineering for AI Agents: Lessons from Building Manus](<https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus>)　[079 Deep Agents](<https://blog.langchain.com/deep-agents/>)

##### 2025.07 · 待办与工作笔记（工程）

- 机制　把目标、已完成事项和下一步写出，再按需读回主循环。
- 条件与局限　若没有同步真实执行结果，模型可能反复依赖已经失效的计划。
- 相关节点　BabyAGI 任务队列、Agent Harness 智能体运行框架
- 参考资料　[140 Context Engineering for AI Agents: Lessons from Building Manus](<https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus>)　[079 Deep Agents](<https://blog.langchain.com/deep-agents/>)

##### 2025.09 · 即时装载 JIT Context（工程）

- 机制　初始只保留索引或标识，遇到相应任务再读取原始资料。
- 条件与局限　路径、元数据和检索工具必须足够清楚，否则关键材料永远不会加载。
- 相关节点　Tool Search 按需发现、渐进式披露
- 参考资料　[142 Effective context engineering for AI agents](<https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>)

##### 2025.09 · 子任务上下文隔离（工程）

- 机制　让子智能体消化大量局部信息，只向主任务返回摘要和证据位置。
- 条件与局限　压减噪声的代价是细节丢失，应让主任务能回查原始材料。
- 相关节点　Subagent 独立子上下文、并行研究与证据汇总
- 参考资料　[142 Effective context engineering for AI agents](<https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>)　[143 How we built our multi-agent research system](<https://www.anthropic.com/engineering/multi-agent-research-system>)

#### 清理、压缩与递归

长任务要决定舍弃哪些消息、保留哪些事实、怎样回到原件。

##### 2025.09 · 过期工具结果清理（工程）

- 机制　选择性移除已经失效或可重新获取的长工具输出。
- 条件与局限　先保存仍无法重建的证据和已发生的副作用，避免重做。
- 相关节点　Compaction 上下文压缩
- 参考资料　[144 Managing context on the Claude Developer Platform](<https://claude.com/blog/context-management>)　[145 Introducing Claude Sonnet 4.5](<https://www.anthropic.com/news/claude-sonnet-4-5>)

##### 2025.09 · Compaction 上下文压缩（工程）

- 机制　把早期历史浓缩为任务目标、约束、进度、关键证据和未决事项。
- 条件与局限　多次压缩容易累积省略。可把高价值细节保存在外部并保留索引。
- 相关节点　服务端自动压缩、Agent Harness 智能体运行框架
- 参考资料　[142 Effective context engineering for AI agents](<https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>)　[146 Compaction | OpenAI API](<https://developers.openai.com/api/docs/guides/compaction>)

##### 2025.10 · ACE 增量经验手册（方法）

- 机制　让生成、反思和整理模块对上下文手册作增量修改。
- 条件与局限　增量变更要处理冗余、冲突与错误条目，不能让手册无限膨胀。
- 相关节点　GEPA 反思式提示进化、程序性记忆
- 参考资料　[147 Agentic Context Engineering: Evolving Contexts for Self-Improving Language Models](<https://arxiv.org/abs/2510.04618>)

##### 2025.12 · RLM 递归语言模型（方法）

- 机制　把超长输入作为外部环境对象，用程序检查片段并按需递归调用模型。
- 条件与局限　成本由访问策略和递归深度决定，适合能分段读取的任务。
- 相关节点　文件系统作为外部工作区、Programmatic Tool Calling
- 参考资料　[148 Recursive Language Models](<https://arxiv.org/abs/2512.24601>)

##### 2026.02 · 服务端自动压缩（接口）

- 机制　Responses API 可在达到条件时由服务端接管长对话压缩。
- 条件与局限　压缩是运行时的上下文治理。任务状态、外部写入与审计记录要另行保留。
- 相关节点　Compaction 上下文压缩、Claude Managed Agents
- 参考资料　[146 Compaction | OpenAI API](<https://developers.openai.com/api/docs/guides/compaction>)　[086 OpenAI API Changelog - 2026 releases](<https://developers.openai.com/api/docs/changelog>)

## 组织与互操作

如何分工、通信和交换控制权

### 工作流与图编排

哪些步骤交给模型，哪些交给代码？ 代码可预设路径，也可只限定状态和边界，允许模型在运行中决定下一步。

#### 可组合的路径

工作流可以含模型节点和智能体节点，分辨方式是每一步的控制权。

##### 2022.10 · LangChain 组件与链（框架）

- 机制　用可组合接口连接模型、提示和外部能力，后续发展出智能体抽象。
- 条件与局限　时间对应早期软件包发布。当前版本的运行机制要按版本文档理解。
- 相关节点　LangChain 与 LangGraph 1.0、LangGraph 有状态图
- 参考资料　[149 LangChain 0.0.1 - PyPI release history](<https://pypi.org/project/langchain/0.0.1/>)　[150 LangChain overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/overview>)

##### 2024.12 · Prompt Chaining 顺序链（模式）

- 机制　上一步的产物进入下一步，中间可插入程序校验门槛。
- 条件与局限　适合能分清步骤的任务。上一步的错误若未识别就会向后传播。
- 相关节点　Routing 条件路由、生成器与评估器循环
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)

##### 2024.12 · Routing 条件路由（模式）

- 机制　先识别请求类别，再派发到预设处理分支。
- 条件与局限　路由器可由规则或模型实现。必须覆盖歧义、未命中和多意图请求。
- 相关节点　MRKL 专家模块路由、Handoff 控制权交接
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)　[151 Router - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/multi-agent/router>)

##### 2024.12 · 并行拆分与投票（模式）

- 机制　同时运行独立子任务再合并，或以多次尝试比较答案。
- 条件与局限　并行加速依赖可拆分性，多份相似回答的错误可能高度相关。
- 相关节点　LLMCompiler 依赖图调度、Self-Consistency 自洽采样、Critical Steps 关键步骤
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)

##### 2024.12 · 动态编排与执行者（模式）

- 机制　中心模型根据任务内容临时决定子任务数量、范围和汇总方法。
- 条件与局限　适用于子任务无法预先枚举的情况。调度者也要处理重复和遗漏。
- 相关节点　主管委派 Agents as Tools、Kimi K2.5 · PARL
- 参考资料　[083 Building effective AI agents](<https://www.anthropic.com/engineering/building-effective-agents>)

#### 图作为执行结构

在可分支、回环和暂停的路径中，清晰定义谁能更新什么状态。

##### 2023.03 · Semantic Kernel（框架）

- 机制　用宿主程序编排模型调用、提示和可调用的本地函数，后续扩展到智能体。
- 条件与局限　插件接口、智能体角色和跨服务协议分别处在不同层。
- 相关节点　Function Calling 函数调用、Microsoft Agent Framework
- 参考资料　[152 Hello, Semantic Kernel! - Microsoft](<https://devblogs.microsoft.com/semantic-kernel/hello-world/>)　[153 Introduction to Semantic Kernel](<https://learn.microsoft.com/en-us/semantic-kernel/overview/>)　[154 Semantic Kernel Agent Framework](<https://learn.microsoft.com/en-us/semantic-kernel/frameworks/agent/>)

##### 2024.01 · LangGraph 有状态图（框架）

- 机制　用共享状态、节点和条件边表示行动、分支、回路与结束。
- 条件与局限　图可以编码固定流程，也能承载模型决策。节点数量与智能体数量无关。
- 相关节点　状态合并 Reducer、Checkpoint 状态检查点、Agent Loop 运行循环
- 参考资料　[155 LangGraph](<https://blog.langchain.com/langgraph/>)　[156 Graph API overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/graph-api>)

##### 跨期 · 状态合并 Reducer（工程）

- 机制　为状态字段定义更新规则，让并行节点的结果按规则归并。
- 条件与局限　同一字段多次写入时要明确覆盖、追加或去重，避免静默丢失结果。
- 相关节点　并行拆分与投票、Checkpoint 状态检查点
- 参考资料　[156 Graph API overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/graph-api>)

##### 跨期 · 动态分发与归并（模式）

- 机制　依据运行时得到的输入条目派发多个同构节点，再收集结果。
- 条件与局限　分派大量节点并不要求每个节点拥有独立目标和上下文。
- 相关节点　并行拆分与投票、主管委派 Agents as Tools
- 参考资料　[156 Graph API overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/graph-api>)　[157 Workflows and agents - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/workflows-agents>)

##### 跨期 · Middleware 中间件（工程）

- 机制　在模型或工具调用前后介入，改写上下文、记录轨迹或执行约束。
- 条件与局限　先后顺序影响语义。记录下来的动作还需与实际执行回执关联。
- 相关节点　Hooks 生命周期钩子、工具级策略检查
- 参考资料　[084 Prebuilt middleware - Docs by LangChain](<https://docs.langchain.com/oss/python/deepagents/middleware>)　[158 Context engineering in agents - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/context-engineering>)

#### 工程框架与平台

相同模式能由代码库、开发套件或可视化工作台表达。

##### 2024.02 · AgentScope 消息与分布式运行（框架）

- 机制　用消息交换组织多智能体协作，提供运行管理和分布式支持。
- 条件与局限　通信框架处理传输与组织，分工策略和最终验收仍由应用定义。
- 相关节点　AutoGen 可对话智能体、A2A 智能体互操作
- 参考资料　[159 AgentScope: A Flexible yet Robust Multi-Agent Platform](<https://arxiv.org/abs/2402.14034>)

##### 2025.04 · Google ADK（框架）

- 机制　把智能体、工具和多智能体组合纳入同一开发套件。
- 条件与局限　同一框架可表达顺序、循环或模型驱动的协作，需要看具体控制流。
- 相关节点　A2A 智能体互操作、LangGraph 有状态图
- 参考资料　[160 Agent Development Kit: Making it easy to build multi-agent applications](<https://developers.googleblog.com/en/agent-development-kit-easy-to-build-multi-agent-applications/>)　[161 Agent Development Kit (ADK)](<https://google.github.io/adk-docs/>)

##### 2025.10 · LangChain 与 LangGraph 1.0（框架）

- 机制　高层智能体接口复用底层图运行时，按需下沉到状态和控制流。
- 条件与局限　框架抽象减少常规代码，但持久化后端和故障恢复语义仍须配置。
- 相关节点　LangChain 组件与链、LangGraph 有状态图
- 参考资料　[162 LangChain and LangGraph Agent Frameworks Reach v1.0 Milestones](<https://blog.langchain.com/langchain-langgraph-1dot0/>)　[150 LangChain overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/overview>)

##### 2025.10 · AgentKit 与 Agent Builder（产品）

- 机制　发布时提供可视化工作流构建和嵌入式界面等组件。
- 条件与局限　历史节点。官方公告列明 Agent Builder 于 2026 年 11 月 30 日停止服务。
- 相关节点　OpenAI Agents SDK、OpenAI Agents API
- 参考资料　[163 Introducing AgentKit, new Evals, and RFT for agents](<https://openai.com/index/introducing-agentkit/>)　[164 OpenAI API Deprecations - Agent Builder schedule](<https://developers.openai.com/api/docs/deprecations>)

##### 跨期 · Pydantic AI 类型化智能体（框架）

- 机制　以类型声明组织工具参数、依赖、结构化结果和校验。
- 条件与局限　类型检查能发现格式问题，无法证明模型对领域事实的判断正确。
- 相关节点　Structured Outputs 结构化输出
- 参考资料　[165 Pydantic AI](<https://ai.pydantic.dev/>)

##### 跨期 · Dify 可视化工作流（平台）

- 机制　在可视化编辑器里连接模型、知识库、工具和智能体步骤。
- 条件与局限　判断一个应用是否自主，要看节点之间实际由谁决定下一步。
- 相关节点　Coze Studio 智能体工作台、Prompt Chaining 顺序链
- 参考资料　[166 langgenius/dify - Project repository](<https://github.com/langgenius/dify>)

##### 跨期 · Coze Studio 智能体工作台（平台）

- 机制　把智能体配置、插件、工作流和知识库组合为可运行应用。
- 条件与局限　平台提供构建与发布界面，调用权限、知识质量和评价仍然要设计。
- 相关节点　Dify 可视化工作流
- 参考资料　[167 coze-dev/coze-studio - Project repository](<https://github.com/coze-dev/coze-studio>)

##### 跨期 · Qwen-Agent（框架）

- 机制　提供工具调用、代码解释器和检索等组件，用来接入通义系列模型。
- 条件与局限　同一工具在不同模型模板和服务端上的参数格式需要实际对照。
- 相关节点　Function Calling 函数调用、Agentic RAG 检索智能体
- 参考资料　[168 QwenLM/Qwen-Agent - Project repository](<https://github.com/QwenLM/Qwen-Agent>)

### 多智能体组织与协作

任务、上下文和最终责任如何分配？ 从角色对话发展出主管委派、交接、团队共享与异步并行等可组合的协作方式。

#### 对话与组织结构

分角色可以分离视角、工具和上下文。多份提示不必然带来独立证据。

##### 2023.03 · CAMEL 角色扮演（论文）

- 机制　为两个对话角色设定身份与任务，让它们通过交流推进工作。
- 条件与局限　对话需要明确任务、允许的动作和结束条件，否则可能只是在相互附和。
- 相关节点　AutoGen 可对话智能体、ChatDev 软件团队
- 参考资料　[169 CAMEL: Communicative Agents for "Mind" Exploration of Large Language Model Society](<https://arxiv.org/abs/2303.17760>)

##### 2023.05 · Multi-Agent Debate 多方辩论（方法）

- 机制　多个模型提出候选并相互质疑，再依据讨论修订答案。
- 条件与局限　成员可能共享训练偏差。保留独立证据比单纯增加辩论轮数更重要。
- 相关节点　Self-Consistency 自洽采样、生成器与评估器循环
- 参考资料　[170 Improving Factuality and Reasoning in Language Models through Multiagent Debate](<https://arxiv.org/abs/2305.14325>)　[171 AI safety via debate](<https://arxiv.org/abs/1805.00899>)

##### 2023.07 · ChatDev 软件团队（系统）

- 机制　将设计、编码和测试等职责安排成不同角色之间的对话链。
- 条件与局限　角色边界能组织工作，但需要真实构建和测试来检验产物。
- 相关节点　MetaGPT 与 SOP、SWE-agent 与 ACI
- 参考资料　[172 ChatDev: Communicative Agents for Software Development](<https://arxiv.org/abs/2307.07924>)

##### 2023.08 · MetaGPT 与 SOP（框架）

- 机制　用标准流程和结构化产物规定各专业角色之间的交付物。
- 条件与局限　有助于减轻自由对话的歧义。新情况仍需要异常处理和重规划。
- 相关节点　ChatDev 软件团队、合同网 Contract Net
- 参考资料　[173 MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework](<https://arxiv.org/abs/2308.00352>)

##### 2023.08 · AutoGen 可对话智能体（框架）

- 机制　用可编程对话连接模型、工具、人工参与者和执行环境。
- 条件与局限　发言规则、可见历史与终止条件会直接改变团队行为。
- 相关节点　AutoGen Swarm 团队、AgentScope 消息与分布式运行、Microsoft Agent Framework
- 参考资料　[174 AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](<https://arxiv.org/abs/2308.08155>)

##### 2024.06 · Mixture-of-Agents 分层聚合（架构）

- 机制　多位提案者生成候选，后续层读取并综合上层的多个回答。
- 条件与局限　MoA 融合的是多次模型输出，MoE 路由的是模型内部子网络。
- 相关节点　MoE 稀疏专家路由、Multi-Agent Debate 多方辩论、并行拆分与投票
- 参考资料　[175 Mixture-of-Agents Enhances Large Language Model Capabilities](<https://arxiv.org/abs/2406.04692>)　[176 Together MoA - collective intelligence of open-source models pushing the frontier of LLM capabilities](<https://www.together.ai/blog/together-moa>)

##### 跨期 · CrewAI 分工流程（框架）

- 机制　将角色与任务组合成团队，通过顺序流程或层级管理协调执行。
- 条件与局限　应确认每个角色能看到哪些材料，交付给谁，以及出了冲突怎样裁决。
- 相关节点　主管委派 Agents as Tools、MetaGPT 与 SOP
- 参考资料　[177 Processes - CrewAI](<https://docs.crewai.com/en/concepts/processes>)　[178 crewAIInc/crewAI - Project repository](<https://github.com/crewAIInc/crewAI>)

#### 控制权与信息边界

主管可以保留最终回复，也可以把当前任务的后续控制权转给专家。

##### 2024.11 · Magentic-One 双层账本（架构）

- 机制　调度者分别记录任务事实与计划、当前进展与下一位执行者。
- 条件与局限　区分“计划是什么”和“是否真的前进”，遇到停滞时修订方案。
- 相关节点　黑板系统 Blackboard、Plan-and-Execute 动态重规划
- 参考资料　[179 Magentic-One: A Generalist Multi-Agent System for Solving Complex Tasks](<https://arxiv.org/abs/2411.04468>)　[180 Magentic-One - AutoGen](<https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/magentic-one.html>)

##### 2025.03 · OpenAI Agents SDK（框架）

- 机制　承接 Swarm，提供智能体、工具、交接、护栏与追踪等运行抽象。
- 条件与局限　由应用管理运行循环的接入方式和托管 Agents API 有不同生命周期。
- 相关节点　OpenAI Swarm 任务交接、主管委派 Agents as Tools、Handoff 控制权交接、OpenAI Agents API
- 参考资料　[181 New tools for building agents](<https://openai.com/index/new-tools-for-building-agents/>)　[182 OpenAI Swarm - README, migration to Agents SDK](<https://github.com/openai/swarm>)　[183 OpenAI Agents SDK for Python](<https://github.com/openai/openai-agents-python>)

##### 跨期 · 主管委派 Agents as Tools（模式）

- 机制　主智能体将专家当作可调用工具，自己继续持有任务并合成答复。
- 条件与局限　适合需要统一结论的任务，主管必须能判断各返回值是否可合并。
- 相关节点　Handoff 控制权交接、Kimi K2.5 · PARL
- 参考资料　[184 OpenAI Agents SDK - Orchestration and handoffs](<https://developers.openai.com/api/docs/guides/agents/orchestration>)　[185 Subagents - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/multi-agent/subagents>)

##### 跨期 · Handoff 控制权交接（模式）

- 机制　当前角色选定下一位专家并传递所需上下文，由专家继续响应。
- 条件与局限　重点是后续负责人改变。历史可按权限过滤，避免上下文无界传递。
- 相关节点　OpenAI Swarm 任务交接、主管委派 Agents as Tools
- 参考资料　[184 OpenAI Agents SDK - Orchestration and handoffs](<https://developers.openai.com/api/docs/guides/agents/orchestration>)　[186 Handoffs - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs>)

##### 跨期 · Subagent 独立子上下文（模式）

- 机制　给子任务独立的上下文与工具范围，完成后向上级返回结果。
- 条件与局限　可串行也可并行。父子关系与独立启动多少模型实例是两个问题。
- 相关节点　子任务上下文隔离、Claude Code Agent Teams
- 参考资料　[187 Create custom subagents - Claude Code Docs](<https://code.claude.com/docs/en/sub-agents>)　[188 Subagents | ChatGPT Learn](<https://developers.openai.com/codex/subagents>)

##### 跨期 · Microsoft Agent Framework（框架）

- 机制　以智能体和工作流接口组织工具、上下文、中间件和跨服务运行。
- 条件与局限　从 AutoGen 迁移需核对状态、消息、工具和工作流的实际语义。
- 相关节点　AutoGen 可对话智能体、LangGraph 有状态图
- 参考资料　[189 Microsoft Agent Framework Overview](<https://learn.microsoft.com/en-us/agent-framework/overview/>)　[190 microsoft/agent-framework - Project repository](<https://github.com/microsoft/agent-framework>)

#### 团队执行与故障

长程团队要处理任务认领、资源争用、重复劳动与收敛。

##### 2025.03 · MAST 多智能体失败分类（研究）

- 机制　把常见失败归为系统设计、智能体间不一致与验证或终止等问题。
- 条件与局限　先定位团队失败环节。增加角色可能放大遗漏和交接成本。
- 相关节点　Magentic-One 双层账本、任务、试次与评分器
- 参考资料　[191 Why Do Multi-Agent LLM Systems Fail?](<https://arxiv.org/abs/2503.13657>)

##### 2025.06 · 并行研究与证据汇总（系统）

- 机制　主研究者并行委派不同角度的调研，收回结果并处理引用。
- 条件与局限　广度探索容易受益，强依赖或频繁共享同一状态的任务协调成本更高。
- 相关节点　Deep Research 深度研究、子任务上下文隔离、主管委派 Agents as Tools
- 参考资料　[143 How we built our multi-agent research system](<https://www.anthropic.com/engineering/multi-agent-research-system>)

##### 2025.07 · Manus Wide Research（产品）

- 机制　为同构条目分别分配独立上下文并行调研，再按一致字段合并结果。
- 条件与局限　适合大量相似、互相独立的对象。关系紧密的跨项推理另需综合核查。
- 相关节点　并行研究与证据汇总、Kimi K2.5 · PARL、动态分发与归并
- 参考资料　[192 Introducing Wide Research](<https://manus.im/blog/introducing-wide-research>)　[193 Wide Research: Beyond the Context Window](<https://manus.im/blog/manus-wide-research-solve-context-problem>)　[194 Manus - Product and engineering archive](<https://manus.im/blog/>)

##### 2025.12 · 多智能体扩展规律（研究）

- 机制　控制模型、工具和任务条件，比较协作拓扑相对单智能体的收益。
- 条件与局限　在该研究的任务上，可并行程度、工具开销和协调方式影响净收益。
- 相关节点　MAST 多智能体失败分类、Kimi K2.5 · PARL、Critical Steps 关键步骤
- 参考资料　[195 Towards a Science of Scaling Agent Systems](<https://arxiv.org/abs/2512.08296>)

##### 2026.01 · Cursor 规划者与执行者（工程）

- 机制　长程代码实验中拆开持续探索的规划者和专注单项产出的执行者。
- 条件与局限　需要处理任务划分、队列和集成冲突。更高并发不保证等比例提速。
- 相关节点　并行编译器项目、Kimi K2.5 · PARL
- 参考资料　[196 Scaling long-running autonomous coding · Cursor](<https://cursor.com/blog/scaling-agents>)　[197 Expanding our long-running agents research preview · Cursor](<https://cursor.com/blog/long-running-agents>)

##### 2026.02 · Claude Code Agent Teams（产品）

- 机制　多会话成员使用任务列表和成员间通信协作，由团队负责人协调。
- 条件与局限　与只向父级交结果的子任务相比，成员间消息会增加协调和上下文成本。
- 相关节点　Subagent 独立子上下文、并行编译器项目、黑板系统 Blackboard
- 参考资料　[198 Claude Opus 4.6](<https://www.anthropic.com/news/claude-opus-4-6>)　[199 Orchestrate teams of Claude Code sessions - Claude Code Docs](<https://code.claude.com/docs/en/agent-teams>)

##### 2026.02 · 并行编译器项目（工程）

- 机制　多个独立会话通过代码库、任务占用和测试反馈共同推进一个项目。
- 条件与局限　共享状态需要任务互斥、集成检查和能暴露失败的测试。
- 相关节点　环境介导协作 Stigmergy、Claude Code Agent Teams
- 参考资料　[200 Building a C compiler with parallel Claudes](<https://www.anthropic.com/research/building-c-compiler>)

### 分布式智能与蜂群

多个行动者如何在缺少全局指挥时协调？ 从共享黑板和任务竞标，到局部反馈、自组织，再到训练并行调度器。

#### 显式协调

把知识和任务放在哪里，会改变谁能发起行动。

##### 1980 · 黑板系统 Blackboard（架构）

- 机制　多个知识源读写共享的中间假设，按当前状态继续求解。
- 条件与局限　共享空间可配合中央调度。共享数据本身无法推出自组织。
- 相关节点　Magentic-One 双层账本、Claude Code Agent Teams
- 参考资料　[201 The Hearsay-II Speech-Understanding System: Integrating Knowledge to Resolve Uncertainty](<https://doi.org/10.1145/356810.356816>)

##### 1980 · 合同网 Contract Net（协议）

- 机制　发布任务、征集能力或报价，再由管理者授予合同。
- 条件与局限　分布式分配仍可存在局部管理者，竞标也有通信成本。
- 相关节点　A2A 智能体互操作、主管委派 Agents as Tools
- 参考资料　[202 The Contract Net Protocol: High-Level Communication and Control in a Distributed Problem Solver](<https://doi.org/10.1109/TC.1980.1675516>)

#### 群体智能

个体按照邻居、共享环境或局部信号调整自身选择。

##### 1987 · Boids 群集行为（算法）

- 机制　依据邻居进行分离、对齐和聚合，产生整体一致的移动。
- 条件与局限　群体轨迹来自局部交互，模型研究的是运动协调。
- 相关节点　环境介导协作 Stigmergy、蜜蜂选址与法定数
- 参考资料　[203 Flocks, herds and schools: A distributed behavioral model](<https://doi.org/10.1145/37401.37406>)

##### 1995 · PSO 粒子群优化（算法）

- 机制　粒子综合自身历史最优和邻域优良位置，反复调整搜索方向。
- 条件与局限　用群体寻找数值解。粒子并不需要语言模型或自然语言协商。
- 相关节点　ACO 蚁群优化
- 参考资料　[204 Particle swarm optimization](<https://doi.org/10.1109/ICNN.1995.488968>)　[205 Particle Swarm Optimization (Kennedy & Eberhart, 1995)](<https://www.cs.tufts.edu/comp/150GA/homeworks/hw3/_reading6%201995%20particle%20swarming.pdf>)

##### 1996 · ACO 蚁群优化（算法）

- 机制　用路径质量更新信息素，后续个体依据痕迹概率性选路。
- 条件与局限　强化和挥发需要平衡，否则群体可能过早集中到次优路径。
- 相关节点　环境介导协作 Stigmergy
- 参考资料　[206 Ant system: optimization by a colony of cooperating agents](<https://doi.org/10.1109/3477.484436>)

##### 1999 · 环境介导协作 Stigmergy（理论）

- 机制　个体改变环境，留下的痕迹影响后来个体的行动。
- 条件与局限　此处取历史综述年份。共享任务文件也可起类似作用，取决于谁做决策。
- 相关节点　ACO 蚁群优化、并行编译器项目
- 参考资料　[207 A Brief History of Stigmergy](<https://doi.org/10.1162/106454699568700>)

##### 2003 · 蜜蜂选址与法定数（研究）

- 机制　侦察蜂感知候选地点的支持数量，达到局部阈值后触发集体行动。
- 条件与局限　这是自然群体的决策机制，与多个模型投票选答案应分开理解。
- 相关节点　停止信号与交叉抑制、Self-Consistency 自洽采样
- 参考资料　[208 Choosing a home: how the scouts in a honey bee swarm perceive the completion of their group decision making](<https://doi.org/10.1007/s00265-003-0664-6>)

##### 2012 · 停止信号与交叉抑制（研究）

- 机制　支持竞争地点的侦察蜂借停止信号压制对方招募。
- 条件与局限　群体决策既有正反馈，也通过抑制机制缓和僵局。
- 相关节点　蜜蜂选址与法定数
- 参考资料　[209 Stop Signals Provide Cross Inhibition in Collective Decision-Making by Honeybee Swarms](<https://doi.org/10.1126/science.1210361>)

#### 多智能体强化学习

训练时能共享多少信息，与执行时由谁做决策，是两个问题。

##### 2017 · MADDPG 集中训练分散执行（算法）

- 机制　训练时让评论器利用联合信息，执行时各自基于局部观察行动。
- 条件与局限　其他成员的策略也在变化，单个成员看到的环境可能不平稳。
- 相关节点　QMIX 价值分解、Kimi K2.5 · PARL
- 参考资料　[210 Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments](<https://arxiv.org/abs/1706.02275>)

##### 2018 · QMIX 价值分解（算法）

- 机制　以单调混合网络组合个体动作价值，训练协作团队。
- 条件与局限　单调约束有利于独立选动作，同时限制可表示的联合价值。
- 相关节点　MADDPG 集中训练分散执行
- 参考资料　[211 QMIX: Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning](<https://arxiv.org/abs/1803.11485>)

#### 以 Swarm 命名的 LLM 系统

辨认系统时要看谁制定子目标、分配任务、汇总和终止。

##### 2024.10 · OpenAI Swarm 任务交接（框架）

- 机制　当前智能体通过工具返回下一角色，框架继续执行对话。
- 条件与局限　可串行交接，默认没有全体并发要求。官方后续推荐 Agents SDK。
- 相关节点　Handoff 控制权交接、OpenAI Agents SDK、Kimi K2.5 · PARL
- 参考资料　[212 OpenAI Swarm - October 2024 snapshot (9db581c)](<https://github.com/openai/swarm/tree/9db581cecaacea0d46a933d6453c312b034dbf47>)　[182 OpenAI Swarm - README, migration to Agents SDK](<https://github.com/openai/swarm>)　[213 OpenAI Swarm - public commit history](<https://github.com/openai/swarm/commits/main/>)

##### 2026.01 · Kimi K2.5 · PARL（训练）

- 机制　训练调度智能体拆解并行子任务，论文方案中的执行子智能体参数冻结。
- 条件与局限　并发由调度者组织。奖励设计还需处理策略退化为全串行的问题。
- 相关节点　Critical Steps 关键步骤、Kimi K2.6 异构并行、主管委派 Agents as Tools
- 参考资料　[214 Kimi K2.5 Tech Blog: Visual Agentic Intelligence](<https://www.kimi.com/blog/kimi-k2-5.html>)　[215 Kimi K2.5: Visual Agentic Intelligence](<https://arxiv.org/abs/2602.02276>)

##### 2026.01 · Critical Steps 关键步骤（评测）

- 机制　每轮合计协调开销和最慢分支的步数，再对多轮求和。
- 条件与局限　这是延迟的代理指标。总调用量、端到端耗时和费用仍要分开看。
- 相关节点　Kimi K2.5 · PARL、K3.1 Pro 与 K3.2 Flash 分工
- 参考资料　[214 Kimi K2.5 Tech Blog: Visual Agentic Intelligence](<https://www.kimi.com/blog/kimi-k2-5.html>)

##### 2026.04 · Kimi K2.6 异构并行（系统）

- 机制　根据任务动态创建不同专长的执行者，并行完成异构子任务。
- 条件与局限　厂商案例展示更大协作规模。相互依赖的步骤仍会限制并行度。
- 相关节点　Kimi K2.5 · PARL、K3.1 Pro 与 K3.2 Flash 分工
- 参考资料　[216 Kimi K2.6 Tech Blog: Advancing Open-Source Coding](<https://www.kimi.com/en/blog/kimi-k2-6>)

##### 2026.12 · K3.1 Pro 与 K3.2 Flash 分工（系统）

- 机制　官方给出强模型负责拆解，快速模型并行探索代码、测试等组合。
- 条件与局限　这是模型分工示例。调度者要判断哪些任务可独立完成以及怎样验收。
- 相关节点　Kimi K2.5 · PARL、Claude Code Agent Teams
- 参考资料　[217 Kimi K3.2 Flash Tech Blog: Cost-Efficient and Fast AI](<https://www.kimi.com/en/blog/kimi-k3-2-flash>)

##### 跨期 · AutoGen Swarm 团队（框架）

- 机制　成员通过交接消息指定接下来由谁发言，共享团队上下文。
- 条件与局限　可设置终止条件。交接拓扑与环境痕迹驱动的自组织有别。
- 相关节点　AutoGen 可对话智能体、OpenAI Swarm 任务交接
- 参考资料　[218 Swarm - AutoGen](<https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/swarm.html>)

##### 跨期 · LangGraph Swarm 接力（框架）

- 机制　用交接工具在多个专长角色之间切换，并记录当前活跃的角色。
- 条件与局限　面向多轮对话时，必须定义下一轮由哪个角色接手，以及哪些状态共享。
- 相关节点　OpenAI Swarm 任务交接、LangGraph 有状态图、Handoff 控制权交接
- 参考资料　[219 langchain-ai/langgraph-swarm-py - Project repository](<https://github.com/langchain-ai/langgraph-swarm-py>)

### 工具与智能体互操作

模型应用和外部服务如何跨实现连接？ MCP 侧重能力与上下文接入，A2A 侧重独立智能体协作。二者可以出现在同一任务中。

#### MCP 能力模型

宿主结合用户意图决定是否启用能力，协议给出描述与交互格式。

##### 2024.11 · MCP 模型上下文协议（协议）

- 机制　用统一的客户端与服务端协议把模型应用连接到数据源和工具。
- 条件与局限　协议让接口可互认，工具调用的权限、数据可信度与运行策略仍由系统管理。
- 相关节点　Function Calling 函数调用、A2A 智能体互操作、MCP 2026-07-28 版本
- 参考资料　[220 Introducing the Model Context Protocol](<https://www.anthropic.com/news/model-context-protocol>)　[221 Architecture - Model Context Protocol](<https://modelcontextprotocol.io/specification/2026-07-28/architecture>)

##### 2024.11 · Tools、Resources 与 Prompts（协议）

- 机制　分别暴露可调用操作、可读取资源和可复用提示模板。
- 条件与局限　模型建议调用、应用读取数据和用户选择模板有不同控制边界。
- 相关节点　Skills over MCP、Tool Search 按需发现
- 参考资料　[222 MCP 2024-11-05 - Specification](<https://modelcontextprotocol.io/specification/2024-11-05>)　[223 Tools - Model Context Protocol](<https://modelcontextprotocol.io/specification/2026-07-28/server/tools>)　[224 Resources - Model Context Protocol](<https://modelcontextprotocol.io/specification/2026-07-28/server/resources>)　[225 Prompts - Model Context Protocol](<https://modelcontextprotocol.io/specification/2026-07-28/server/prompts>)

##### 2025.03 · Streamable HTTP 传输（协议）

- 机制　MCP 2025-03-26 修订用 Streamable HTTP 替换此前的 HTTP 与 SSE 传输方案。
- 条件与局限　SSE 仍可作为流式返回形式。传输、连接和业务会话是三层概念。
- 相关节点　MCP 2026-07-28 版本、MCP 授权与传输
- 参考资料　[226 MCP 2025-03-26 - Key changes](<https://modelcontextprotocol.io/specification/2025-03-26/changelog>)　[227 MCP 2025-03-26 - Transports](<https://modelcontextprotocol.io/specification/2025-03-26/basic/transports>)　[228 Transports - Model Context Protocol](<https://modelcontextprotocol.io/specification/2024-11-05/basic/transports>)

##### 2025.06 · MCP 补充输入与结构化结果（协议）

- 机制　2025-06-18 引入 Elicitation，支持服务端请求用户补充信息，并增强工具结果约束。
- 条件与局限　2026 年新版用多轮请求承接补充输入，集成前先确认版本。
- 相关节点　MRTR 多轮请求、Structured Outputs 结构化输出
- 参考资料　[229 MCP 2025-06-18 - Key changes](<https://modelcontextprotocol.io/specification/2025-06-18/changelog>)　[230 Elicitation - Model Context Protocol](<https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation>)

##### 2025.09 · MCP Registry 服务发现（服务）

- 机制　发布与检索服务端元数据，帮助客户端或分发平台定位实现。
- 条件与局限　注册信息解决发现问题。运行前还要确认来源、版本和授权。
- 相关节点　MCP 模型上下文协议、Tool Search 按需发现
- 参考资料　[231 Introducing the MCP Registry](<https://blog.modelcontextprotocol.io/posts/2025-09-08-mcp-registry-preview/>)　[232 The MCP Registry - Model Context Protocol](<https://modelcontextprotocol.io/registry/about>)

##### 跨期 · MCP 授权与传输（规范）

- 机制　区分本地进程通信与远程 HTTP，按部署和授权规范限制资源访问。
- 条件与局限　能发现某个工具并不意味着已获得调用权限。每个资源仍要校验身份和范围。
- 相关节点　沙箱文件与网络边界、工具级策略检查
- 参考资料　[233 MCP 2026-07-28 - Authorization](<https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization>)　[234 Overview - Model Context Protocol](<https://modelcontextprotocol.io/specification/2026-07-28/basic/transports>)　[235 Security Best Practices - Model Context Protocol](<https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices>)

#### 协议演进与扩展

按双方协商的版本和能力实现，旧版会话语义不能直接套用到新版。

##### 2025.11 · 实验性 MCP Tasks（协议）

- 机制　在 2025-11-25 规范中给长耗时工作增加可跟踪的异步任务。
- 条件与局限　后续 2026-07-28 版本把任务迁到扩展，生命周期接口也有变化。
- 相关节点　MCP Tasks 扩展
- 参考资料　[236 MCP 2025-11-25 - Tasks (experimental)](<https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks>)　[237 MCP 2026-07-28 - Key changes](<https://modelcontextprotocol.io/specification/2026-07-28/changelog>)

##### 2026.01 · MCP Apps 交互视图（扩展）

- 机制　工具可返回宿主内展示的交互界面，让用户直接操作可视化结果。
- 条件与局限　宿主要支持相应扩展，并明确界面与工具能交换的数据范围。
- 相关节点　AG-UI 事件流、A2UI 声明式界面
- 参考资料　[238 MCP Apps - Bringing UI Capabilities To MCP Clients](<https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/>)　[239 MCP Apps - Official extension](<https://modelcontextprotocol.io/extensions/apps/overview>)

##### 2026.07 · MCP 2026-07-28 版本（协议）

- 机制　引入 server/discover，移除协议层会话，在单次请求上声明版本和能力。
- 条件与局限　去掉协议层会话并未取消业务状态。任务状态和授权仍由应用管理。
- 相关节点　MCP 模型上下文协议、MRTR 多轮请求、MCP Tasks 扩展
- 参考资料　[240 The 2026-07-28 Model Context Protocol Specification](<https://blog.modelcontextprotocol.io/posts/2026-07-28/>)　[237 MCP 2026-07-28 - Key changes](<https://modelcontextprotocol.io/specification/2026-07-28/changelog>)

##### 2026.07 · MRTR 多轮请求（协议）

- 机制　服务端用 input\_required 请求补充输入，客户端携带输入再提交原请求。
- 条件与局限　需保留请求关联，补充信息的重试不能造成业务动作重复。
- 相关节点　持久执行 Durable Execution、MCP 2026-07-28 版本
- 参考资料　[237 MCP 2026-07-28 - Key changes](<https://modelcontextprotocol.io/specification/2026-07-28/changelog>)

##### 2026.07 · MCP Tasks 扩展（扩展）

- 机制　新扩展用任务句柄、轮询和输入更新承载耗时调用的后续交互。
- 条件与局限　客户端和服务器要共同声明支持。它与 A2A 的 Task 是两套协议对象。
- 相关节点　实验性 MCP Tasks、Message、Task 与 Artifact
- 参考资料　[241 MCP Tasks - Official extension](<https://modelcontextprotocol.io/extensions/tasks/overview>)　[237 MCP 2026-07-28 - Key changes](<https://modelcontextprotocol.io/specification/2026-07-28/changelog>)

##### 跨期 · Skills over MCP（扩展）

- 机制　借资源机制发现技能、获取元数据、读取说明和配套文件。
- 条件与局限　技能包描述做事方法，服务端工具提供动作接口。两者各有信任边界。
- 相关节点　Agent Skills 技能包、MCP 模型上下文协议
- 参考资料　[242 Skills over MCP - Official extension](<https://modelcontextprotocol.io/extensions/skills/overview>)　[243 Model Context Protocol - Skills extension](<https://github.com/modelcontextprotocol/ext-skills>)

#### A2A 智能体之间的任务

对端可以自主执行，调用方通过声明、消息、任务状态和产物合作。

##### 2025.04 · A2A 智能体互操作（协议）

- 机制　让独立服务发现能力、发起工作并交换结果，保留各自内部实现。
- 条件与局限　A2A 能承载跨系统协作。具体使用主管、接力或其他拓扑由应用决定。
- 相关节点　MCP 模型上下文协议、Agent Card 能力声明、Message、Task 与 Artifact
- 参考资料　[244 Announcing the Agent2Agent Protocol (A2A)](<https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/>)　[245 Agent2Agent (A2A) Protocol Specification v1.0](<https://a2a-protocol.org/latest/specification/>)

##### 2025.04 · Agent Card 能力声明（协议）

- 机制　用机器可读文档描述角色、服务地址、技能与身份验证要求。
- 条件与局限　能力描述用于发现与选择。实际身份、在线状态和完成质量还要单独判断。
- 相关节点　A2A 智能体互操作、Agent Skills 技能包
- 参考资料　[244 Announcing the Agent2Agent Protocol (A2A)](<https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/>)　[246 A2A - Core Concepts](<https://a2a-protocol.org/latest/topics/key-concepts/>)

##### 2025.04 · Message、Task 与 Artifact（协议）

- 机制　短交互可返回消息，持续工作用任务跟踪状态，成果通过产物交付。
- 条件与局限　要分别处理需要补充输入、完成、失败与取消。收到消息不代表任务完成。
- 相关节点　A2A 智能体互操作、MCP Tasks 扩展
- 参考资料　[247 A2A - Life of a Task](<https://a2a-protocol.org/latest/topics/life-of-a-task/>)　[246 A2A - Core Concepts](<https://a2a-protocol.org/latest/topics/key-concepts/>)　[244 Announcing the Agent2Agent Protocol (A2A)](<https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/>)

##### 2025.12 · AAIF 开放项目治理（治理）

- 机制　Linux Foundation 宣布以 MCP、goose 和 AGENTS.md 等项目成立基金会。
- 条件与局限　基金会是治理组织，协议、运行程序和项目说明文件各自解决不同问题。
- 相关节点　MCP 模型上下文协议、AGENTS.md 项目约定、Agent Skills 开放格式
- 参考资料　[248 Linux Foundation Announces the Formation of the Agentic AI Foundation](<https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation>)　[249 Donating MCP to the Agentic AI Foundation](<https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation>)

##### 2026.03 · A2A 1.0 版本协商（协议）

- 机制　稳定核心语义并支持多协议绑定与版本协商。
- 条件与局限　跨实现互通要对齐双方支持的绑定、扩展和版本，不能只比较协议名称。
- 相关节点　A2A 智能体互操作
- 参考资料　[250 A2A Protocol Ships v1.0](<https://a2a-protocol.org/latest/blog/2026/03/12/a2a-protocol-ships-v10-production-ready-standard-for-agent-to-agent-communication/>)　[245 Agent2Agent (A2A) Protocol Specification v1.0](<https://a2a-protocol.org/latest/specification/>)

##### 2026.08 · A2A 加入 AAIF（治理）

- 机制　A2A 项目公告加入 Agentic AI Foundation，继续维护智能体之间的互操作。
- 条件与局限　共享治理组织不表示 A2A 与 MCP 的角色、消息与任务对象已经合并。
- 相关节点　AAIF 开放项目治理、A2A 智能体互操作、MCP 模型上下文协议
- 参考资料　[251 A New Chapter for A2A: Joining the Agentic AI Foundation](<https://a2a-protocol.org/latest/blog/2026/08/27/a-new-chapter-for-a2a-joining-the-agentic-ai-foundation/>)

### 交互界面与行业协议

如何把智能体接到编辑器、网页、前端和交易系统？ 连接对象不同，协议负责的边界也不同，尤其要辨认两个缩写都叫 ACP 的协议。

#### 开发工具、人机界面与浏览器

编辑器交换会话事件，网页可以暴露能力，应用则决定如何把交互呈现给人。

##### 2025.08 · ACP 编辑器与编程智能体（协议）

- 机制　Agent Client Protocol 统一编辑器与独立编程智能体的会话和操作接口。
- 条件与局限　这里的客户端通常是开发工具，与交易场景的同名缩写要看英文全称。
- 相关节点　ACP 智能体商务协议、Codex App Server
- 参考资料　[252 Bring Your Own Agent to Zed - Featuring Gemini CLI - Zed Blog](<https://zed.dev/blog/bring-your-own-agent-to-zed>)　[253 Introduction - Agent Client Protocol](<https://agentclientprotocol.com/overview/introduction>)　[254 Overview - Agent Client Protocol](<https://agentclientprotocol.com/protocol/overview>)

##### 2025.10 · ChatGPT Apps SDK（框架）

- 机制　把工具、数据与可交互组件组合进对话中的应用体验。
- 条件与局限　应区分用户正在查看的界面状态和已经提交到业务端的结果。
- 相关节点　MCP Apps 交互视图、ChatGPT Plugins 插件
- 参考资料　[255 Introducing apps in ChatGPT and the new Apps SDK](<https://openai.com/index/introducing-apps-in-chatgpt/>)　[256 Plugin development for ChatGPT and Codex | OpenAI Developers](<https://developers.openai.com/apps-sdk/>)

##### 2025.12 · A2UI 声明式界面（协议）

- 机制　智能体返回结构化界面描述，客户端从支持的组件集合渲染。
- 条件与局限　前端保留组件和事件的控制权。声明可渲染并不意味着业务动作获准。
- 相关节点　AG-UI 事件流、MCP Apps 交互视图
- 参考资料　[257 Introducing A2UI: An open project for agent-driven interfaces](<https://developers.googleblog.com/en/introducing-a2ui-an-open-project-for-agent-driven-interfaces/>)

##### 2026.02 · WebMCP 网页原生工具（草案）

- 机制　让网站在浏览器中声明可用操作和参数，供支持的代理发现与使用。
- 条件与局限　2026 年有早期预览与草案，浏览器和网站支持程度需实际核对。
- 相关节点　MCP 模型上下文协议、Playwright MCP 结构化网页操作、CUA 与 Operator
- 参考资料　[258 WebMCP is available for early preview | Blog | Chrome for Developers](<https://developer.chrome.com/blog/webmcp-epp>)　[259 WebMCP - Web Machine Learning Community Group draft](<https://webmachinelearning.github.io/webmcp/>)

##### 跨期 · AG-UI 事件流（协议）

- 机制　在智能体后端与用户界面之间传递文本、工具执行和状态变化等事件。
- 条件与局限　事件协议处理同步与交互，具体展示哪些组件取决于界面实现。
- 相关节点　A2UI 声明式界面、MCP Apps 交互视图
- 参考资料　[260 AG-UI Overview - Agent User Interaction Protocol](<https://docs.ag-ui.com/introduction>)　[261 ag-ui-protocol/ag-ui - Project repository](<https://github.com/ag-ui-protocol/ag-ui>)

#### 实时交互

声音到达、对话轮次、工具状态的节奏不同，不能仅依靠一串文本表示。

##### 2025.08 · 实时语音与工具调用（接口）

- 机制　在流式语音会话中接入工具，让模型在交谈中查询信息和返回结果。
- 条件与局限　语音回复开始、工具成功、用户确认是不同事件。外部动作仍要看回执。
- 相关节点　WebSocket 多轮工具链、实时输入与打断处理
- 参考资料　[262 Introducing gpt-realtime and Realtime API updates for production voice agents](<https://openai.com/index/introducing-gpt-realtime/>)

##### 2026.04 · WebSocket 多轮工具链（接口）

- 机制　在持久连接上传递多次模型请求和工具结果，减少重复传输的开销。
- 条件与局限　连接复用、对话持久化与业务幂等各自处理不同的失败。
- 相关节点　Codex App Server、Checkpoint 状态检查点
- 参考资料　[263 Speeding up agentic workflows with WebSockets in the Responses API](<https://openai.com/index/speeding-up-agentic-workflows-with-websockets/>)

##### 2026.08 · 实时输入与打断处理（工程）

- 机制　并行处理音频流、模型输出与用户打断，让会话对正在发生的输入作出响应。
- 条件与局限　打断语音播放不一定撤销已经送出的外部请求，二者要单独处理。
- 相关节点　实时语音与工具调用、任务状态与取消
- 参考资料　[264 How we built a realtime system for responsive voice AI in six months](<https://openai.com/index/continuous-voice-interaction-with-gpt-live/>)

#### 交易分支

业务发现、结账衔接与付款授权可以由不同协议约束。

##### 2025.09 · AP2 支付授权（协议）

- 机制　通过可验证的授权记录表达用户的购买意图与确认范围。
- 条件与局限　需要能核对授权主体、约束和最终交易内容。仅有对话记录无法覆盖这些要求。
- 相关节点　ACP 智能体商务协议、人在回路 HITL
- 参考资料　[265 Announcing Agent Payments Protocol (AP2) | Google Cloud Blog](<https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol>)　[266 AP2 - Agent Payments Protocol Documentation](<https://ap2-protocol.org/>)

##### 2025.09 · ACP 智能体商务协议（协议）

- 机制　Agentic Commerce Protocol 让助手与商家交换结账状态和订单信息。
- 条件与局限　此处 ACP 指商务协作。结账是否完成要看商家确认和支付状态。
- 相关节点　ACP 编辑器与编程智能体、AP2 支付授权、UCP 通用商务协议
- 参考资料　[267 Buy it in ChatGPT: Instant Checkout and the Agentic Commerce Protocol](<https://openai.com/index/buy-it-in-chatgpt/>)　[268 Agentic Commerce Protocol](<https://www.agenticcommerce.dev/>)

##### 2026.01 · UCP 通用商务协议（协议）

- 机制　让智能体与商家发现彼此支持的商务能力，衔接购物和交易流程。
- 条件与局限　业务能力约定不自动授予支付权限，执行还需遵循相应授权。
- 相关节点　AP2 支付授权、ACP 智能体商务协议
- 参考资料　[269 Under the Hood: Universal Commerce Protocol (UCP)](<https://developers.googleblog.com/en/under-the-hood-universal-commerce-protocol-ucp/>)　[270 New tech and tools for retailers to succeed in an agentic shopping era](<https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms/>)

## 能力扩展与应用

如何训练、复用和落地到任务

### 智能体训练与自我改进

一次成功的轨迹，如何改变下一次表现？ 可优化提示与记忆，也可更新策略参数。训练信号、成本与版本管理各不相同。

#### 改提示、改经验或改权重

先明确什么会被持久改变，才能定义改进与回退方式。

##### 2023.05 · DPO 直接偏好优化（训练）

- 机制　用偏好样本对直接更新模型，省去单独训练显式奖励模型的步骤。
- 条件与局限　偏好与实际任务成功率可能有差异，要对执行结果做独立评测。
- 相关节点　InstructGPT 与 RLHF、人类偏好学习
- 参考资料　[271 Direct Preference Optimization: Your Language Model is Secretly a Reward Model](<https://arxiv.org/abs/2305.18290>)

##### 2023.10 · DSPy 声明式模型程序（框架）

- 机制　以输入输出约定和指标描述模块，自动优化提示、示例或相关参数。
- 条件与局限　优化器会追逐给定指标，需防止训练样本和评测样本泄漏。
- 相关节点　GEPA 反思式提示进化、Prompt Engineering 提示工程
- 参考资料　[272 DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines](<https://arxiv.org/abs/2310.03714>)

##### 2025.07 · GEPA 反思式提示进化（算法）

- 机制　读取运行轨迹和文字反馈，提出多种提示变体并保留有优势的候选。
- 条件与局限　更新的是可读的程序组件或提示，验证时要看样本外收益与预算。
- 相关节点　DSPy 声明式模型程序、ACE 增量经验手册、AlphaEvolve 进化搜索
- 参考资料　[273 GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](<https://arxiv.org/abs/2507.19457>)

#### 可验证奖励与推理训练

设计能分辨正确性的反馈，再决定如何用它更新策略。

##### 2024.02 · GRPO 组相对策略优化（算法）

- 机制　对同一问题采样多个结果，根据组内相对奖励估计优势。
- 条件与局限　组内样本奖励过于相近时，区分好坏的信号有限。
- 相关节点　PPO 近端策略优化、DeepSeek-R1 与 R1-Zero
- 参考资料　[274 DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models](<https://arxiv.org/abs/2402.03300>)

##### 2024.11 · RLVR 可验证奖励（训练）

- 机制　用可执行判题、规则或测试提供训练反馈，Tülu 3 是代表实例。
- 条件与局限　验证器只覆盖其可检查的性质，需关注奖励被钻空子和未测约束。
- 相关节点　过程奖励与结果奖励、DeepSeek-R1 与 R1-Zero
- 参考资料　[275 Tulu 3: Pushing Frontiers in Open Language Model Post-Training](<https://arxiv.org/abs/2411.15124>)

##### 2025.01 · DeepSeek-R1 与 R1-Zero（模型）

- 机制　研究强化学习如何形成复杂推理行为，并结合冷启动数据等方法完善模型。
- 条件与局限　推理策略改善不能代替外部接口、长期任务状态和权限控制。
- 相关节点　GRPO 组相对策略优化、RLVR 可验证奖励、o1 推理模型
- 参考资料　[276 DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning](<https://arxiv.org/abs/2501.12948>)

#### 带环境的工具强化学习

轨迹里包含真实观察，模型必须学会何时调用、怎样选择以及何时停止。

##### 2025.03 · Search-R1 搜索强化学习（训练）

- 机制　让策略在推理中发出检索，接回材料，再依据最终任务反馈优化。
- 条件与局限　检索器版本和语料会改变训练环境，比较时须记录。
- 相关节点　Agentic RAG 检索智能体、DeepResearcher 真实网页训练
- 参考资料　[277 Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning](<https://arxiv.org/abs/2503.09516>)

##### 2025.04 · DeepResearcher 真实网页训练（训练）

- 机制　把网页检索、阅读与多步推理纳入真实环境中的强化学习。
- 条件与局限　网页内容和访问条件会漂移，复现实验需要记录时间与可用工具。
- 相关节点　Deep Research 深度研究、Search-R1 搜索强化学习
- 参考资料　[278 DeepResearcher: Scaling Deep Research via Reinforcement Learning in Real-world Environments](<https://arxiv.org/abs/2504.03160>)

##### 2025.04 · ToolRL 工具奖励设计（训练）

- 机制　比较如何为工具选择、多个参数和调用组合提供细粒度奖励。
- 条件与局限　调用形态正确仍可能没有达成用户意图，需同时评估终态。
- 相关节点　Function Calling 函数调用、Toolformer 自监督用工具
- 参考资料　[279 ToolRL: Reward is All Tool Learning Needs](<https://arxiv.org/abs/2504.13958>)

##### 2025.07 · Kimi K2 工具轨迹合成（训练）

- 机制　构造工具、场景与多步交互，筛选训练轨迹来扩大可学的工具使用范围。
- 条件与局限　合成环境覆盖广，但真实服务中的权限、异常和延迟仍要单测。
- 相关节点　ToolRL 工具奖励设计、Kimi K2.5 · PARL
- 参考资料　[280 Kimi K2: Open Agentic Intelligence](<https://www.kimi.com/en/blog/kimi-k2>)

##### 2025.08 · Agent Lightning 执行训练解耦（框架）

- 机制　从运行轨迹拆出训练转移并分配奖励，让既有应用接入强化学习。
- 条件与局限　末端成功未必说明每一步都正确，信用分配需要保留步骤关联。
- 相关节点　Trace 与 Span 执行追踪、ToolRL 工具奖励设计
- 参考资料　[281 Agent Lightning: Train ANY AI Agents with Reinforcement Learning](<https://arxiv.org/abs/2508.03680>)

#### 软件与多域任务训练

任务环境、正确性判据与调度器可以分别成为训练对象。

##### 2024.12 · SWE-Gym 软件任务环境（数据）

- 机制　配套代码仓库、问题、执行环境和测试，供训练智能体及验证器。
- 条件与局限　构建失败、环境差异和测试覆盖会直接污染学习信号。
- 相关节点　SWE-bench 真实仓库修复、SWE-smith 任务合成
- 参考资料　[282 Training Software Engineering Agents and Verifiers with SWE-Gym](<https://arxiv.org/abs/2412.21139>)

##### 2025.02 · SWE-RL 代码变更奖励（训练）

- 机制　利用真实代码演化样本及规则化相似度反馈训练修复能力。
- 条件与局限　和参考补丁相似只是代理信号，等价正确解也可能写法不同。
- 相关节点　SWE-Gym 软件任务环境、RLVR 可验证奖励
- 参考资料　[283 SWE-RL: Advancing LLM Reasoning via Reinforcement Learning on Open Software Evolution](<https://arxiv.org/abs/2502.18449>)

##### 2025.04 · SWE-smith 任务合成（数据）

- 机制　围绕现有代码与测试制造能导致测试失败的变更，批量构造修复任务。
- 条件与局限　可规模化产生可测样本，仍要检查与真实问题的分布差异。
- 相关节点　SWE-Gym 软件任务环境
- 参考资料　[284 SWE-smith: Scaling Data for Software Engineering Agents](<https://arxiv.org/abs/2504.21798>)

##### 2026.10 · Kimi K3.1 Pro 多域联合训练（训练）

- 机制　厂商披露将多类任务合并到大规模强化学习，并配套长上下文推理和数据检查。
- 条件与局限　同一模型在不同领域的增益应分别验证，联合训练本身不证明迁移成功。
- 相关节点　Kimi K2.5 · PARL、K3.1 Pro 与 K3.2 Flash 分工
- 参考资料　[285 Kimi K3.1 Pro Tech Blog: Advancing Open Intelligence](<https://www.kimi.com/en/blog/kimi-k3-1-pro>)

### 项目指令、技能与扩展

怎样把一次成功经验变成团队可重复使用的能力？ 常驻指令提供约束，技能按任务加载，工具负责具体动作，钩子按外部事件执行。

#### 可复用经验

生成一段能运行的代码，与把它维护成可反复使用的能力有不同成本。

##### 2023.05 · Voyager 代码技能库（系统）

- 机制　在环境中自动提出任务，用执行反馈修正程序，把成功程序加入技能库。
- 条件与局限　复用的是可执行代码与说明，需要环境接口与测试条件保持兼容。
- 相关节点　程序性记忆、Agent Skills 技能包
- 参考资料　[286 Voyager: An Open-Ended Embodied Agent with Large Language Models](<https://arxiv.org/abs/2305.16291>)

##### 2025.12 · AGENTS.md 项目约定（规范）

- 机制　把仓库说明、构建测试方式和局部规则放在机器可读取的项目文件。
- 条件与局限　这里取加入 AAIF 的时间。具体查找层级和覆盖规则由客户端决定。
- 相关节点　CLAUDE.md 与自动记忆、Agent Skills 技能包
- 参考资料　[248 Linux Foundation Announces the Formation of the Agentic AI Foundation](<https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation>)　[287 AGENTS.md](<https://agents.md/>)　[288 Custom instructions with AGENTS.md | ChatGPT Learn](<https://developers.openai.com/codex/guides/agents-md>)

##### 跨期 · CLAUDE.md 与自动记忆（工程）

- 机制　人工项目说明和由智能体积累的记忆可在不同范围参与上下文。
- 条件与局限　需要区分人工约定和模型总结。过期规则会直接影响后续任务。
- 相关节点　AGENTS.md 项目约定、语义记忆
- 参考资料　[289 How Claude remembers your project - Claude Code Docs](<https://code.claude.com/docs/en/memory>)

#### 技能包与按需加载

技能从说明文件发展为可携带脚本和参考资料的可移植工作单元。

##### 2025.10 · Agent Skills 技能包（机制）

- 机制　把某类任务的工作方法、脚本与参考资料放进可发现的目录。
- 条件与局限　技能指导如何使用已有能力。是否能运行某个工具由环境和权限另行决定。
- 相关节点　Voyager 代码技能库、渐进式披露、Skills over MCP
- 参考资料　[290 Equipping agents with Agent Skills](<https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills>)　[291 Introducing Agent Skills](<https://www.anthropic.com/news/skills>)

##### 2025.10 · 渐进式披露（机制）

- 机制　先加载名称和描述，匹配任务后读 SKILL.md，需要时再读脚本和资料。
- 条件与局限　描述决定是否触发技能。写得过宽会误触发，过窄会漏掉适用场景。
- 相关节点　即时装载 JIT Context、SkillsBench 技能增益
- 参考资料　[290 Equipping agents with Agent Skills](<https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills>)　[292 Agent Skills - Format specification](<https://agentskills.io/specification>)

##### 2025.12 · Agent Skills 开放格式（规范）

- 机制　将目录、元数据、主文件及可选资源约定成跨工具可读的规范。
- 条件与局限　移植时仍需确认脚本依赖、工具名称和权限环境是否一致。
- 相关节点　Agent Skills 技能包、技能规范加入 AAIF
- 参考资料　[293 Skills for organizations, partners, the ecosystem](<https://claude.com/blog/organization-skills-and-directory>)　[292 Agent Skills - Format specification](<https://agentskills.io/specification>)　[294 Build skills | ChatGPT Learn](<https://developers.openai.com/codex/skills>)

##### 2026.10 · 技能规范加入 AAIF（治理）

- 机制　Anthropic 公布将 Agent Skills 贡献给 Agentic AI Foundation。
- 条件与局限　治理归属、技能内容和某个宿主的具体实现是三个不同层次。
- 相关节点　AAIF 开放项目治理、Agent Skills 开放格式
- 参考资料　[295 Donating Agent Skills to the Agentic AI Foundation](<https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation>)

#### 运行时扩展点

看触发者和执行主体，才能区分说明、命令、钩子和插件。

##### 2026.02 · SkillsBench 技能增益（评测）

- 机制　在可检查任务上比较提供人工技能、自生成技能与未提供技能的结果。
- 条件与局限　技能价值依赖任务和执行模型，应检查失败、额外成本与触发率。
- 相关节点　渐进式披露、任务、试次与评分器
- 参考资料　[296 SkillsBench: Benchmarking How Well Agent Skills Work Across Diverse Tasks](<https://arxiv.org/abs/2602.12670>)

##### 跨期 · 斜杠命令与显式调用（交互）

- 机制　用户按名称选择技能或快捷任务，把参数放进当前会话。
- 条件与局限　同一个技能也可能由模型按描述自动匹配，触发路径由宿主支持情况决定。
- 相关节点　渐进式披露、Hooks 生命周期钩子
- 参考资料　[297 Extend Claude with skills - Claude Code Docs](<https://code.claude.com/docs/en/skills>)　[294 Build skills | ChatGPT Learn](<https://developers.openai.com/codex/skills>)

##### 跨期 · Hooks 生命周期钩子（工程）

- 机制　运行器在特定事件前后调用已配置的检查或处理程序。
- 条件与局限　只有宿主支持阻断且配置正确的钩子，才能在执行前实际阻止动作。
- 相关节点　Middleware 中间件、工具级策略检查
- 参考资料　[298 Hooks reference - Claude Code Docs](<https://code.claude.com/docs/en/hooks>)　[299 Automate actions with hooks - Claude Code Docs](<https://code.claude.com/docs/en/hooks-guide>)

##### 跨期 · 插件与分发包（工程）

- 机制　把技能、子智能体、钩子和 MCP 配置等组合并安装到宿主。
- 条件与局限　插件是分发和装配单位，不保证各组件能跨不同客户端直接运行。
- 相关节点　Agent Skills 技能包、MCP 模型上下文协议、Hooks 生命周期钩子
- 参考资料　[300 Plugins overview - Claude Code Docs](<https://code.claude.com/docs/en/plugins>)

##### 跨期 · Hermes Agent 经验沉淀（系统）

- 机制　在持续使用中把可复用工作方法写入技能库，并在后续任务读取或修订。
- 条件与局限　经验沉淀需要审查环境假设与触发条件。更新技能文件与训练模型是两条路径。
- 相关节点　程序性记忆、Agent Skills 技能包
- 参考资料　[301 NousResearch/hermes-agent - Project repository](<https://github.com/NousResearch/hermes-agent>)　[302 Skills System](<https://hermes-agent.nousresearch.com/docs/user-guide/features/skills/>)

##### 跨期 · Superpowers 技能工作流（框架）

- 机制　以一组可组合技能引导需求澄清、设计、计划、测试驱动实现和审查。
- 条件与局限　流程本身可复用，是否适合当前项目仍需结合任务规模和仓库约定。
- 相关节点　Spec Kit 规格驱动开发、Agent Skills 技能包、Hooks 生命周期钩子
- 参考资料　[303 obra/superpowers - Project repository](<https://github.com/obra/superpowers>)

##### 跨期 · 技能触发与执行分测（评测）

- 机制　用应触发与不应触发的请求检查描述匹配，再单独评估技能产物。
- 条件与局限　即使脚本总能正确完成任务，技能漏触发时用户也得不到这项能力。
- 相关节点　渐进式披露、SkillsBench 技能增益
- 参考资料　[304 Optimizing skill descriptions - Agent Skills](<https://agentskills.io/skill-creation/optimizing-descriptions>)　[305 Evaluating skill output quality - Agent Skills](<https://agentskills.io/skill-creation/evaluating-skills>)

### 编程智能体与代码仓库

从写一段代码到交付可检查变更，需要哪些能力？ 从代码生成扩展到仓库定位、跨文件编辑、环境执行、测试与并行集成。

#### 仓库级操作

可见文件、编辑方式和反馈工具直接影响智能体能完成的任务。

##### 2024.03 · Devin 软件工程环境（产品）

- 机制　在同一任务环境中连接编辑器、终端和浏览器，按反馈执行长程开发任务。
- 条件与局限　厂商发布说明用于定位产品形态，任务完成水平仍需独立评测。
- 相关节点　SWE-agent 与 ACI、Codex 云端编程任务
- 参考资料　[306 Introducing Devin, the first AI software engineer](<https://cognition.ai/blog/introducing-devin>)

##### 2024.05 · SWE-agent 与 ACI（论文）

- 机制　专为智能体设计搜索、查看、编辑和执行反馈接口。
- 条件与局限　同一模型换一套环境接口就可能表现不同，评测要记录两者。
- 相关节点　工具描述与返回设计、SWE-bench 真实仓库修复
- 参考资料　[307 SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](<https://arxiv.org/abs/2405.15793>)

##### 2024.07 · Agentless 固定修复流程（方法）

- 机制　使用分阶段的定位、补丁生成和筛选等步骤解仓库任务。
- 条件与局限　流程可使用语言模型。它为判断动态循环是否有额外收益提供对照。
- 相关节点　Prompt Chaining 顺序链、SWE-agent 与 ACI
- 参考资料　[308 Agentless: Demystifying LLM-based Software Engineering Agents](<https://arxiv.org/abs/2407.01489>)

##### 2024.07 · OpenHands 软件开发平台（框架）

- 机制　提供可操作代码、命令行与网页的运行环境，用动作和观察连接策略。
- 条件与局限　环境依赖和可用工具决定哪些测试与变更能被实际验证。
- 相关节点　SWE-agent 与 ACI、沙箱文件与网络边界
- 参考资料　[309 OpenHands: An Open Platform for AI Software Developers as Generalist Agents](<https://arxiv.org/abs/2407.16741>)　[310 OpenHands/OpenHands - Project repository](<https://github.com/OpenHands/OpenHands>)

##### 跨期 · Aider 仓库地图（工程）

- 机制　提取关键符号与引用关系，把与当前修改相关的仓库结构放入上下文。
- 条件与局限　压缩后的地图有助于选文件，精确行为仍需回到定义与调用现场。
- 相关节点　即时装载 JIT Context、SWE-agent 与 ACI
- 参考资料　[311 Repository map](<https://aider.chat/docs/repomap.html>)

#### IDE、终端和云任务

同一代码任务放到不同执行边界，权限、并发与回传方式会改变。

##### 2025.02 · GitHub Copilot Agent Mode（产品）

- 机制　在编辑器中按目标查找文件、提出修改并根据运行错误继续迭代。
- 条件与局限　交互式编辑器会话与异步后台提交变更需要不同的状态管理。
- 相关节点　Codex 云端编程任务、Claude Code 终端智能体
- 参考资料　[312 GitHub Copilot: The agent awakens](<https://github.blog/news-insights/product-news/github-copilot-the-agent-awakens/>)

##### 2025.02 · Claude Code 终端智能体（产品）

- 机制　从终端理解代码库、编辑文件、运行命令并用结果继续工作。
- 条件与局限　权限、工作目录与项目约定要共同考虑，命令执行成功仍需任务级验收。
- 相关节点　Hooks 生命周期钩子、代码检查点与回退
- 参考资料　[313 Claude 3.7 Sonnet and Claude Code](<https://www.anthropic.com/news/claude-3-7-sonnet>)　[314 Overview - Claude Code Docs](<https://code.claude.com/docs/en/overview>)

##### 2025.05 · Codex 云端编程任务（产品）

- 机制　在独立云环境里读取仓库、实施修改和测试，可同时处理不同任务。
- 条件与局限　隔离环境减少互相干扰，但不同分支的变更仍可能在集成时冲突。
- 相关节点　Codex 代码模型、Git Worktree 并行工作区、Symphony 工单编排
- 参考资料　[315 Introducing Codex](<https://openai.com/index/introducing-codex/>)

##### 2025.06 · Gemini CLI（产品）

- 机制　通过开放终端智能体把文件、命令、搜索和外部工具接入编程任务。
- 条件与局限　终端是接入位置，功能还取决于配置、模型和沙箱。
- 相关节点　ACP 编辑器与编程智能体、Claude Code 终端智能体
- 参考资料　[316 Gemini CLI: your open-source AI agent](<https://blog.google/technology/developers/introducing-gemini-cli-open-source-ai-agent/>)　[317 google-gemini/gemini-cli - Project repository](<https://github.com/google-gemini/gemini-cli>)

#### 交付契约与并发

从按提示改文件，走向从任务说明出发、以验收结果和审阅为终点。

##### 2025.09 · Spec Kit 规格驱动开发（工程）

- 机制　按规格、计划、任务和实施的次序留下可审阅产物。
- 条件与局限　规格遗漏的约束很容易在后续步骤中被系统性继承，需先校验需求。
- 相关节点　AGENTS.md 项目约定、Agent Harness 智能体运行框架
- 参考资料　[318 Spec-driven development with AI: Get started with a new open source toolkit](<https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/>)　[319 github/spec-kit - Project repository](<https://github.com/github/spec-kit>)

##### 2026.02 · Codex App Server（接口）

- 机制　用线程、轮次和细粒度事件连接智能体运行核心与多个类型的客户端。
- 条件与局限　客户端重连时要从持久状态恢复，显示内容与底层执行必须相互对应。
- 相关节点　WebSocket 多轮工具链、OpenAI Agents API、ACP 编辑器与编程智能体
- 参考资料　[320 Unlocking the Codex harness: how we built the App Server](<https://openai.com/index/unlocking-the-codex-harness/>)　[321 Codex App Server | ChatGPT Learn](<https://developers.openai.com/codex/app-server>)

##### 2026.04 · Symphony 工单编排（工程）

- 机制　从问题跟踪系统选取可处理工单，分配工作区并驱动编程会话。
- 条件与局限　同一工单要有清晰的执行归属，协调重试、验收和工作区清理。
- 相关节点　Git Worktree 并行工作区、Agent Harness 智能体运行框架
- 参考资料　[322 An open-source spec for Codex orchestration: Symphony.](<https://openai.com/index/open-source-codex-orchestration-symphony/>)

##### 跨期 · Git Worktree 并行工作区（工程）

- 机制　为不同智能体或任务提供独立检出的文件树和变更集。
- 条件与局限　隔离工作文件不会自动隔离端口、数据库、远程资源或最终合并冲突。
- 相关节点　Codex 云端编程任务、并行编译器项目
- 参考资料　[323 Worktrees | ChatGPT Learn](<https://developers.openai.com/codex/app/worktrees>)

##### 跨期 · 代码检查点与回退（工程）

- 机制　在会话中保存可回退的文件编辑与上下文状态。
- 条件与局限　外部命令、服务修改和部分非工具写入不一定可撤销，需要查看追踪范围。
- 相关节点　Checkpoint 状态检查点、Saga 补偿事务
- 参考资料　[324 Checkpointing - Claude Code Docs](<https://code.claude.com/docs/en/checkpointing>)

##### 跨期 · Ralph 外部迭代循环（模式）

- 机制　外层脚本重复启动独立会话，以任务清单、进度文件和版本历史交接。
- 条件与局限　停止条件应指向可检查结果。清空对话无法自动消除错误进度记录。
- 相关节点　Agent Harness 智能体运行框架、停止条件与预算边界
- 参考资料　[325 snarktank/ralph - Project repository](<https://github.com/snarktank/ralph>)

### 网页、桌面与具身智能

没有现成函数时，智能体怎样感知和操作环境？ 文本、可访问性树、截图和机器人传感器提供不同的观察，动作需要在真实环境中复核。

#### 从网页结构到屏幕操作

结构化接口更明确，视觉路径能覆盖没有合适 API 的界面。

##### 2023.06 · Mind2Web 网页操作示范（数据）

- 机制　收集跨网站的自然语言任务、目标元素及动作，研究网页操作迁移。
- 条件与局限　离线预测下一步正确，与连续在线完成整个任务有不同的误差来源。
- 相关节点　WebArena 网页任务、WebVoyager 视觉网页导航
- 参考资料　[326 Mind2Web: Towards a Generalist Agent for the Web](<https://arxiv.org/abs/2306.06070>)

##### 2024.01 · WebVoyager 视觉网页导航（系统）

- 机制　依据任务和页面观测选元素、滚动或输入，并在下一轮观察新画面。
- 条件与局限　页面会变化。每一步都要重新确认目标和先前操作是否生效。
- 相关节点　Mind2Web 网页操作示范、CUA 与 Operator
- 参考资料　[327 WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models](<https://arxiv.org/abs/2401.13919>)

##### 2024.10 · Claude Computer Use（接口）

- 机制　模型接收屏幕图像并请求点击、键入和移动，客户端执行后返回新观测。
- 条件与局限　页面延迟、遮挡和误定位会让操作偏离目标，需要复核状态。
- 相关节点　CUA 与 Operator、OSWorld 电脑任务
- 参考资料　[328 Computer use, Claude 3.5 Sonnet, and Claude 3.5 Haiku](<https://www.anthropic.com/news/3-5-models-and-computer-use>)

##### 2025.01 · CUA 与 Operator（模型）

- 机制　用屏幕观测和鼠标键盘操作通用网站，将视觉识别和连续决策结合。
- 条件与局限　CUA 指模型能力，Operator 是当时承载该能力的产品。
- 相关节点　Claude Computer Use、ChatGPT Agent 研究与行动
- 参考资料　[329 Computer-Using Agent](<https://openai.com/index/computer-using-agent/>)　[330 Introducing Operator](<https://openai.com/index/introducing-operator/>)

##### 2025.01 · UI-TARS 原生 GUI 智能体（模型）

- 机制　把界面感知、操作定位和连续行动放进统一的视觉语言策略。
- 条件与局限　识别按钮语义、点击坐标和完成跨应用任务是不同评测层级。
- 相关节点　LLaVA 视觉指令微调、AndroidWorld 手机任务
- 参考资料　[331 UI-TARS: Pioneering Automated GUI Interaction with Native Agents](<https://arxiv.org/abs/2501.12326>)　[332 bytedance/UI-TARS-desktop - Project repository](<https://github.com/bytedance/UI-TARS-desktop>)

##### 跨期 · RPA 规则化界面自动化（对照）

- 机制　通过预先配置的步骤与选择器重复执行业务流程。
- 条件与局限　界面变化可能破坏定位逻辑。也可以把已有 RPA 流程封装成智能体工具。
- 相关节点　Prompt Chaining 顺序链、CUA 与 Operator
- 参考资料　[333 What is Robotic Process Automation - RPA Software | UiPath](<https://www.uipath.com/rpa/robotic-process-automation>)

##### 跨期 · Playwright MCP 结构化网页操作（工具）

- 机制　通过浏览器可访问性快照和元素引用定位交互目标。
- 条件与局限　依赖页面语义与可访问性信息。动态页面变化后要重新取得有效引用。
- 相关节点　WebMCP 网页原生工具、Claude Computer Use
- 参考资料　[334 microsoft/playwright-mcp - Project repository](<https://github.com/microsoft/playwright-mcp>)

##### 跨期 · Open-AutoGLM 手机操作（系统）

- 机制　把手机画面转成观察，按任务规划点击、滑动或输入，再核对下一屏。
- 条件与局限　设备权限、应用版本和弹窗都会影响能否继续。
- 相关节点　UI-TARS 原生 GUI 智能体、AndroidWorld 手机任务
- 参考资料　[335 zai-org/Open-AutoGLM - Project repository](<https://github.com/zai-org/Open-AutoGLM>)

#### 语言落地到机器人技能

高层指令既要符合目标，也要与当前实体的可行动作相容。

##### 2022.04 · SayCan 语言与可行性（方法）

- 机制　结合语言模型对技能相关性的判断与机器人对执行成功率的估计。
- 条件与局限　“应该做什么”和“当前做得到什么”由不同信息约束。
- 相关节点　Shakey 机器人、RT-1 机器人策略
- 参考资料　[336 Do As I Can, Not As I Say: Grounding Language in Robotic Affordances](<https://arxiv.org/abs/2204.01691>)

##### 2022.09 · Code as Policies（方法）

- 机制　把自然语言指令转成调用感知和运动接口的程序。
- 条件与局限　生成代码依赖底层接口的单位、坐标系和安全控制。
- 相关节点　PAL 程序辅助求解、SayCan 语言与可行性
- 参考资料　[337 Code as Policies: Language Model Programs for Embodied Control](<https://arxiv.org/abs/2209.07753>)

##### 2022.12 · RT-1 机器人策略（模型）

- 机制　用机器人示范训练 Transformer，把视觉和语言指令映射到动作。
- 条件与局限　动作空间和训练平台会限制迁移，换硬件通常还要适配。
- 相关节点　RT-2 与 VLA、Decision Transformer
- 参考资料　[338 RT-1: Robotics Transformer for Real-World Control at Scale](<https://arxiv.org/abs/2212.06817>)

#### 视觉、语言与动作联合建模

从高层技能选择走向跨机器人数据、动作词元与连续动作生成。

##### 2023.03 · PaLM-E 具身多模态模型（模型）

- 机制　把视觉、传感器状态等连续输入接入语言模型，支持具身规划。
- 条件与局限　从传感器推理到稳定运动控制仍需动作接口与反馈。
- 相关节点　RT-2 与 VLA、LLaVA 视觉指令微调
- 参考资料　[339 PaLM-E: An Embodied Multimodal Language Model](<https://arxiv.org/abs/2303.03378>)

##### 2023.07 · RT-2 与 VLA（模型）

- 机制　将机器人动作表示成词元，联合网页视觉语言知识与机器人数据训练。
- 条件与局限　语义迁移有助于理解新物体，真正可执行的动作仍受机器人能力约束。
- 相关节点　RT-1 机器人策略、OpenVLA 开放视觉动作模型
- 参考资料　[340 RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control](<https://arxiv.org/abs/2307.15818>)　[341 RT-2: New model translates vision and language into action](<https://deepmind.google/blog/rt-2-new-model-translates-vision-and-language-into-action/>)

##### 2023.10 · Open X-Embodiment 与 RT-X（数据）

- 机制　聚合来自多种机器人平台的数据，研究跨实体策略迁移。
- 条件与局限　观测、控制频率和动作定义需要对齐，数据量本身不能解决这些差异。
- 相关节点　Octo 通用机器人策略、OpenVLA 开放视觉动作模型
- 参考资料　[342 Open X-Embodiment: Robotic Learning Datasets and RT-X Models](<https://arxiv.org/abs/2310.08864>)

##### 2024.05 · Octo 通用机器人策略（模型）

- 机制　用多任务、多机器人示范预训练可适配不同观测和动作空间的策略。
- 条件与局限　换实体时要检查传感器和动作接口，仍需针对任务评估。
- 相关节点　Open X-Embodiment 与 RT-X
- 参考资料　[343 Octo: An Open-Source Generalist Robot Policy](<https://arxiv.org/abs/2405.12213>)

##### 2024.06 · OpenVLA 开放视觉动作模型（模型）

- 机制　提供可在任务与平台上适配的开放视觉语言动作模型。
- 条件与局限　模型迁移效果需要在目标机器上测试，视觉问答分数覆盖不了运动控制。
- 相关节点　RT-2 与 VLA、π0 连续动作流匹配
- 参考资料　[344 OpenVLA: An Open-Source Vision-Language-Action Model](<https://arxiv.org/abs/2406.09246>)

##### 2024.10 · π0 连续动作流匹配（模型）

- 机制　用视觉语言条件和流匹配生成连续动作序列，服务于多种机器人任务。
- 条件与局限　生成的是动作序列，安全执行还依赖低层控制、时序和真实反馈。
- 相关节点　RT-2 与 VLA、OpenVLA 开放视觉动作模型
- 参考资料　[345 π0: A Vision-Language-Action Flow Model for General Robot Control](<https://arxiv.org/abs/2410.24164>)

##### 2025.09 · Gemini Robotics 1.5（系统）

- 机制　以具身推理模型规划和调度，配合视觉语言动作模型控制实体。
- 条件与局限　需要分别验证高层任务理解和具体动作的稳定性。
- 相关节点　RT-2 与 VLA、SayCan 语言与可行性
- 参考资料　[346 Gemini Robotics 1.5 brings AI agents into the physical world](<https://deepmind.google/blog/gemini-robotics-15-brings-ai-agents-into-the-physical-world/>)

### 研究、科学发现与常驻助手

智能体从单次请求走向持续服务时，什么发生了变化？ 知识工作重证据，科学任务重可复验，常驻助手还必须管理身份、触发和跨会话状态。

#### 从搜索到研究报告

搜索质量由问题分解、信息获取、交叉核实和引文完整性共同决定。

##### 2024.02 · STORM 视角驱动写作（系统）

- 机制　在成文前模拟多角度提问与资料收集，组织文章提纲与带来源的内容。
- 条件与局限　角色提出的问题影响材料覆盖，生成观点需要能回查文献。
- 相关节点　MindSearch 动态问题图、Deep Research 深度研究
- 参考资料　[347 Assisting in Writing Wikipedia-like Articles From Scratch with Large Language Models](<https://arxiv.org/abs/2402.14207>)　[348 stanford-oval/storm - Project repository](<https://github.com/stanford-oval/storm>)

##### 2024.07 · MindSearch 动态问题图（系统）

- 机制　以规划者组织问题图，让搜索者处理子问题并汇总信息。
- 条件与局限　并行检索适合独立线索。合并时应识别多篇材料对同一来源的转述。
- 相关节点　Deep Research 深度研究、并行研究与证据汇总
- 参考资料　[349 MindSearch: Mimicking Human Minds Elicits Deep AI Searcher](<https://arxiv.org/abs/2407.20183>)

##### 2024.12 · Gemini Deep Research（产品）

- 机制　从用户问题生成调研计划，多步浏览和分析资料，形成带来源报告。
- 条件与局限　这是 Google 产品的发布节点，同名的深度研究方法和其他产品各有独立实现。
- 相关节点　Deep Research 深度研究、STORM 视角驱动写作
- 参考资料　[350 Try Deep Research and our new experimental model in Gemini, your AI assistant](<https://blog.google/products/gemini/google-gemini-deep-research/>)

##### 2025.02 · Deep Research 深度研究（产品）

- 机制　自主规划多轮在线检索、追踪新线索并生成带来源的报告。
- 条件与局限　报告有引文不等于每个断言都受支持。关键数字要回查上下文和时间。
- 相关节点　WebGPT 浏览与引用、Agentic RAG 检索智能体、Deep Research Bench
- 参考资料　[351 Introducing deep research](<https://openai.com/index/introducing-deep-research/>)　[352 Deep Research: A Survey of Autonomous Research Agents](<https://arxiv.org/abs/2508.12752>)

##### 2025.07 · ChatGPT Agent 研究与行动（产品）

- 机制　在一个任务中结合浏览、检索、计算和外部操作，按需切换工具。
- 条件与局限　任务从阅读转为有外部影响的动作时，权限与完成证据也随之变化。
- 相关节点　CUA 与 Operator、Deep Research 深度研究、人在回路 HITL
- 参考资料　[353 Introducing ChatGPT agent](<https://openai.com/index/introducing-chatgpt-agent/>)

##### 2026.01 · 数据分析智能体（工程）

- 机制　在数据目录、代码定义与业务知识中定位口径，再查询并解释结果。
- 条件与局限　查询能运行不代表统计口径正确。时间范围、过滤条件和单位都要校验。
- 相关节点　Agentic RAG 检索智能体、语义记忆
- 参考资料　[354 Inside OpenAI's in-house data agent](<https://openai.com/index/inside-our-in-house-data-agent/>)

#### 科学与专业任务

候选生成器提出方案，独立验证环节决定能否保留。

##### 2025.02 · Google AI Co-Scientist（系统）

- 机制　由多个角色生成、评审、排序和改进假设，用监督者分配计算。
- 条件与局限　提出有启发性的假设和完成科学验证是不同里程碑。
- 相关节点　Multi-Agent Debate 多方辩论、AlphaEvolve 进化搜索
- 参考资料　[355 Accelerating scientific breakthroughs with an AI co-scientist](<https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/>)　[356 Accelerating scientific discovery with Co-Scientist](<https://arxiv.org/abs/2502.18864>)

##### 2025.05 · AlphaEvolve 进化搜索（系统）

- 机制　模型提出程序变体，自动评估器检查和打分，保留优良候选继续迭代。
- 条件与局限　适合能可靠自动评分的问题，评价函数的漏洞可能引导搜索偏离目标。
- 相关节点　GEPA 反思式提示进化、候选验证器 Verifier
- 参考资料　[357 AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms](<https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/>)

##### 2026.03 · Karpathy autoresearch（原型）

- 机制　固定训练时间与评价指标，让智能体修改实验代码、运行、比较并保留改进。
- 条件与局限　固定指标能自动筛选候选，对同一验证指标反复搜索也可能引入过拟合。
- 相关节点　AlphaEvolve 进化搜索、失败集、回归集与留出集
- 参考资料　[358 karpathy/autoresearch - Project repository](<https://github.com/karpathy/autoresearch>)

##### 2026.05 · 税务文档智能体经验迭代（工程）

- 机制　在专业流程中记录人工纠正，让后续任务利用已经核实的处理方法。
- 条件与局限　高影响领域要保留原始依据、人工责任与规则适用时间，防止经验被误用。
- 相关节点　程序性记忆、任务、试次与评分器
- 参考资料　[359 Building self-improving tax agents with Codex](<https://openai.com/index/building-self-improving-tax-agents-with-codex/>)

#### 常驻、主动触发与任务隔离

从一问一答扩大为随时可唤起的服务，需要回答是谁、何时、在哪个会话执行。

##### 2026.01 · OpenClaw 个人智能体（系统）

- 机制　通过持续运行的网关接入消息渠道，将个人请求路由到智能体会话。
- 条件与局限　日期指 OpenClaw 名称公告。接入多个频道并不要求多智能体共同推理。
- 相关节点　网关与会话路由、定时任务、心跳与唤醒、Hermes Agent 经验沉淀
- 参考资料　[360 Introducing OpenClaw - OpenClaw Blog](<https://openclaw.ai/blog/introducing-openclaw>)　[361 OpenClaw - Gateway architecture](<https://docs.openclaw.ai/concepts/architecture>)

##### 跨期 · 网关与会话路由（架构）

- 机制　按账号、渠道、对话对象等条件决定请求进入哪个会话与工作区。
- 条件与局限　共享设备和群聊要避免把一个人的记忆带进另一个人的任务。
- 相关节点　OpenClaw 个人智能体、隔离记忆与运行轨迹
- 参考资料　[361 OpenClaw - Gateway architecture](<https://docs.openclaw.ai/concepts/architecture>)　[362 Multi-agent routing · OpenClaw](<https://docs.openclaw.ai/concepts/multi-agent>)　[363 Session management · OpenClaw](<https://docs.openclaw.ai/concepts/session>)

##### 跨期 · 定时任务、心跳与唤醒（工程）

- 机制　按时间、周期或事件触发任务，决定何时发起检查、继续工作或通知。
- 条件与局限　会话级定时器与持久调度器生命周期不同，离线补跑要控制重复影响。
- 相关节点　OpenClaw 个人智能体、持久执行 Durable Execution
- 参考资料　[364 OpenClaw - Automations](<https://docs.openclaw.ai/automation/cron-jobs>)　[365 OpenClaw - Heartbeat migration](<https://docs.openclaw.ai/gateway/heartbeat>)　[366 Run prompts on a schedule - Claude Code Docs](<https://code.claude.com/docs/en/scheduled-tasks>)

##### 跨期 · 持久个人助手（架构）

- 机制　将会话、长期记忆、可复用技能与定时任务组合成可持续服务。
- 条件与局限　持续可用需要权限撤销、任务取消、隔离和过期策略，不能只靠长对话。
- 相关节点　Hermes Agent 经验沉淀、网关与会话路由、隔离记忆与运行轨迹
- 参考资料　[301 NousResearch/hermes-agent - Project repository](<https://github.com/NousResearch/hermes-agent>)　[367 Memory overview · OpenClaw](<https://docs.openclaw.ai/concepts/memory>)　[363 Session management · OpenClaw](<https://docs.openclaw.ai/concepts/session>)

## 运行与治理

如何恢复、验收和控制权限

### 状态、持久执行与托管

进程退出、网络中断或等待审批后，如何可靠地继续？ 把任务状态、工具副作用和模型输入拆开记录，让恢复动作可以核验。

#### 状态的边界

上下文窗口、会话、工作区与业务系统各自维护不同的事实。

##### 跨期 · Session 与 Thread（工程）

- 机制　按会话或线程标识组织多轮消息和任务状态，允许跨请求续接。
- 条件与局限　相同标识不保证同一个后台进程一直存活。恢复依赖实际持久化内容。
- 相关节点　短期状态与工作记忆、Claude Managed Agents
- 参考资料　[368 OpenAI Agents SDK - Sessions](<https://openai.github.io/openai-agents-python/sessions/>)　[369 Persistence - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/persistence>)　[321 Codex App Server | ChatGPT Learn](<https://developers.openai.com/codex/app-server>)

##### 跨期 · Checkpoint 状态检查点（工程）

- 机制　在图运行的边界保存状态快照、待执行节点和元数据。
- 条件与局限　流程快照不会自动包含外部系统状态，数据库和文件可能早已变化。
- 相关节点　持久执行 Durable Execution、代码检查点与回退
- 参考资料　[369 Persistence - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/persistence>)　[370 Persistence - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/durable-execution>)

##### 跨期 · Interrupt 中断与恢复（工程）

- 机制　将需要外部输入的工作暂停，保存状态，收到人或系统的结果再续行。
- 条件与局限　有些运行器会从节点开头重新执行，暂停前的写入要可识别。
- 相关节点　人在回路 HITL、持久执行 Durable Execution
- 参考资料　[371 Interrupts - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/interrupts>)　[372 Human-in-the-loop - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/human_in_the_loop/>)

##### 跨期 · 历史回放与状态分叉（工程）

- 机制　从旧检查点观察、重新执行后续步骤或派生修改过的新分支。
- 条件与局限　分叉的是运行状态。已经发送的消息和真实订单不会随之倒退。
- 相关节点　Checkpoint 状态检查点、Saga 补偿事务
- 参考资料　[373 Use time-travel - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/use-time-travel>)

#### 副作用与故障恢复

先确认最后一笔实际发生的外部操作，再决定从哪里恢复。

##### 1987 · Saga 补偿事务（理论）

- 机制　将长事务拆成局部事务，在失败时为已完成步骤执行相应补偿。
- 条件与局限　这里借用分布式系统原理。有些动作无法完全逆转，需设计人工处理路径。
- 相关节点　持久执行 Durable Execution、人在回路 HITL
- 参考资料　[374 Sagas](<https://doi.org/10.1145/38713.38742>)

##### 跨期 · 持久执行 Durable Execution（工程）

- 机制　持久化进度，隔离非确定性动作和副作用，让中断后可从记录恢复。
- 条件与局限　重放控制逻辑与再做一次外部操作需要不同语义。
- 相关节点　Checkpoint 状态检查点、幂等调用与去重
- 参考资料　[370 Persistence - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/durable-execution>)　[375 Functional API overview - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/functional-api>)　[376 Temporal Workflow Execution overview | Temporal Documentation](<https://docs.temporal.io/workflow-execution>)

##### 跨期 · 幂等调用与去重（工程）

- 机制　让同一业务动作携带稳定标识，重试前核对回执或已有结果。
- 条件与局限　超时只代表未按时拿到结果，服务端可能已经完成写入。
- 相关节点　持久执行 Durable Execution、Saga 补偿事务
- 参考资料　[377 Activity Definition | Temporal Documentation](<https://docs.temporal.io/activity-definition>)　[370 Persistence - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/durable-execution>)

##### 跨期 · 任务状态与取消（工程）

- 机制　区分执行中、等待输入、成功、失败、取消等状态，保留可核对的结果。
- 条件与局限　请求取消与对端确认取消分属两个时刻，已完成部分需单独处理。
- 相关节点　Message、Task 与 Artifact、停止条件与预算边界
- 参考资料　[247 A2A - Life of a Task](<https://a2a-protocol.org/latest/topics/life-of-a-task/>)　[245 Agent2Agent (A2A) Protocol Specification v1.0](<https://a2a-protocol.org/latest/specification/>)　[241 MCP Tasks - Official extension](<https://modelcontextprotocol.io/extensions/tasks/overview>)

#### 隔离执行与基础设施

把推理、运行控制、计算环境和产物存储分开，便于替换和恢复。

##### 2024.03 · AIOS 智能体操作系统（架构）

- 机制　研究在共享内核中管理智能体的模型调度、上下文、存储和资源访问。
- 条件与局限　这是对运行服务的架构抽象，底层资源隔离仍要依赖实际操作系统与部署。
- 相关节点　Claude Managed Agents、沙箱文件与网络边界
- 参考资料　[378 AIOS: LLM Agent Operating System](<https://arxiv.org/abs/2403.16971>)　[379 agiresearch/AIOS - Project repository](<https://github.com/agiresearch/AIOS>)

##### 2025.10 · 沙箱文件与网络边界（工程）

- 机制　在操作系统或隔离环境层限制智能体能读写的目录与可访问网络。
- 条件与局限　沙箱约束能力范围，已授权的业务操作仍需按具体意图核查。
- 相关节点　执行隔离与最小权限、人在回路 HITL
- 参考资料　[380 Making Claude Code safer with sandboxing](<https://www.anthropic.com/research/claude-code-sandboxing>)　[381 Inside the Codex sandbox](<https://openai.com/index/inside-the-codex-sandbox/>)

##### 2026.04 · Claude Managed Agents（架构）

- 机制　把会话事件、智能体循环与执行环境解耦，按需重新连接计算资源。
- 条件与局限　持久会话内容、当前上下文和磁盘状态要分别管理。
- 相关节点　Session 与 Thread、OpenAI Agents API、Compaction 上下文压缩
- 参考资料　[125 Scaling Managed Agents with stable interfaces](<https://www.anthropic.com/research/managed-agents>)　[382 Claude Managed Agents overview](<https://platform.claude.com/docs/en/managed-agents/overview>)

##### 2026.09 · OpenAI Agents API（接口）

- 机制　通过托管的 Codex 运行环境处理会话、调度、上下文压缩和恢复。
- 条件与局限　公测发布时的托管方式与应用自管 Agents SDK 不同，工具和执行环境仍需配置。
- 相关节点　OpenAI Agents SDK、Claude Managed Agents、Outcomes 独立验收
- 参考资料　[383 Introducing the Agents API](<https://openai.com/index/introducing-the-agents-api/>)　[384 OpenAI Agents API - Overview](<https://developers.openai.com/api/docs/guides/agents-api/overview>)

##### 跨期 · 控制器与计算沙箱（架构）

- 机制　运行器管理模型和工具调度，独立计算环境负责代码、文件与程序。
- 条件与局限　沙箱被回收时需确认哪些文件已持久化，哪些只是临时工作产物。
- 相关节点　沙箱文件与网络边界、Claude Managed Agents
- 参考资料　[385 Sandbox Agents | OpenAI API](<https://developers.openai.com/api/docs/guides/agents/sandboxes>)　[386 E2B Documentation - E2B Docs](<https://e2b.dev/docs>)

##### 跨期 · Amazon Bedrock AgentCore（平台）

- 机制　将运行、工具接入、身份、记忆和观测作为可选的托管基础设施。
- 条件与局限　服务组合不能替代项目自己的业务验收、权限策略和故障语义。
- 相关节点　Claude Managed Agents、智能体身份与用户委托、任务、试次与评分器
- 参考资料　[387 Amazon Bedrock AgentCore - AWS](<https://aws.amazon.com/bedrock/agentcore/>)

##### 跨期 · Artifact 结果交付（工程）

- 机制　把报告、代码或文件等可复核产物和聊天消息分开，记录版本与来源。
- 条件与局限　生成文件、成功上传和对端成功读取需要分别核对。
- 相关节点　Message、Task 与 Artifact、文件系统作为外部工作区
- 参考资料　[246 A2A - Core Concepts](<https://a2a-protocol.org/latest/topics/key-concepts/>)　[384 OpenAI Agents API - Overview](<https://developers.openai.com/api/docs/guides/agents-api/overview>)

### Harness 与长程任务工程

一次上下文耗尽之后，怎样持续把事情做完？ 把模型放在可检查、可恢复的工作环境中，让目标、进度、工具与验收跨多个会话保持一致。

#### 运行框架的职责

模型提出行动，外围工程系统决定可见信息、能做的动作与如何验收。

##### 2022.01 · Prompt Engineering 提示工程（方法）

- 机制　以指令、示例和格式约定影响模型的输出，以分步提示为例。
- 条件与局限　提示可以指导操作，却无法保证底层权限、重试、落盘和测试真正发生。
- 相关节点　Context Engineering 上下文工程、Agent Harness 智能体运行框架
- 参考资料　[055 Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](<https://arxiv.org/abs/2201.11903>)　[142 Effective context engineering for AI agents](<https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>)

##### 2025.11 · Agent Harness 智能体运行框架（工程）

- 机制　在模型外围组织上下文、工具、执行环境、状态、约束和反馈。
- 条件与局限　同一模型在不同运行框架中表现可能不同。比较结果应记录完整配置。
- 相关节点　Runner 调度循环、Harness Engineering 仓库设计、Claude Managed Agents
- 参考资料　[388 Effective harnesses for long-running agents](<https://www.anthropic.com/research/effective-harnesses-for-long-running-agents>)　[320 Unlocking the Codex harness: how we built the App Server](<https://openai.com/index/unlocking-the-codex-harness/>)

##### 2026.01 · Runner 调度循环（工程）

- 机制　把模型请求、工具调用、工具结果和停止理由组成一次运行。
- 条件与局限　不同调用可能串行、并发或暂停。要区分模型轮次、工具次数和任务数量。
- 相关节点　Agent Loop 运行循环、WebSocket 多轮工具链
- 参考资料　[073 Unrolling the Codex agent loop](<https://openai.com/index/unrolling-the-codex-agent-loop/>)　[183 OpenAI Agents SDK for Python](<https://github.com/openai/openai-agents-python>)

#### 在多次会话之间接力

为下一次启动留下可以读取、验证和继续执行的状态。

##### 2025.11 · 初始化智能体（模式）

- 机制　初次运行建立环境启动方法、需求清单、进度记录与初始版本。
- 条件与局限　初始化的完成标准是后续任务能够开始并验证，不能提前宣告全部功能完成。
- 相关节点　功能清单与验收条件、跨会话进度交接
- 参考资料　[388 Effective harnesses for long-running agents](<https://www.anthropic.com/research/effective-harnesses-for-long-running-agents>)

##### 2025.11 · 功能清单与验收条件（工程）

- 机制　把笼统目标拆成可以独立检查的行为及通过条件，逐项跟踪。
- 条件与局限　测试未覆盖和验收通过要分开记录。不得仅凭模型主观判断勾选完成。
- 相关节点　Spec Kit 规格驱动开发、任务、试次与评分器
- 参考资料　[388 Effective harnesses for long-running agents](<https://www.anthropic.com/research/effective-harnesses-for-long-running-agents>)

##### 2025.11 · 跨会话进度交接（工程）

- 机制　保存本轮改动、可复现命令、未完成事项与提交历史，下一轮重新校验。
- 条件与局限　模型摘要与仓库状态冲突时，以可验证文件、测试和执行回执为准。
- 相关节点　待办与工作笔记、Checkpoint 状态检查点、Ralph 外部迭代循环
- 参考资料　[388 Effective harnesses for long-running agents](<https://www.anthropic.com/research/effective-harnesses-for-long-running-agents>)

##### 2025.11 · 增量执行与端到端检查（模式）

- 机制　每次聚焦有限功能，运行真实入口验证，再留下可继续的工作状态。
- 条件与局限　单元测试可能漏掉集成问题。浏览器、服务或其他入口需要独立核对。
- 相关节点　功能清单与验收条件、SWE-agent 与 ACI
- 参考资料　[388 Effective harnesses for long-running agents](<https://www.anthropic.com/research/effective-harnesses-for-long-running-agents>)

#### 把环境做成可自检系统

让智能体能读到规范、看到动作后果，并获得可以执行的纠错信息。

##### 2026.02 · Harness Engineering 仓库设计（工程）

- 机制　把约束、决策与入口沉淀到版本库，为智能体提供可导航的事实来源。
- 条件与局限　规则需要能被找到、保持更新，并在必要时由工具强制检查。
- 相关节点　AGENTS.md 项目约定、结构约束与自定义检查
- 参考资料　[389 Harness engineering: leveraging Codex in an agent-first world](<https://openai.com/index/harness-engineering/>)

##### 2026.02 · 结构约束与自定义检查（工程）

- 机制　用静态检查和结构测试落实依赖方向等约束，错误信息给出修订线索。
- 条件与局限　强制约束要对应真实工程要求，避免把偏好变成无端阻塞。
- 相关节点　Hooks 生命周期钩子、工具级策略检查
- 参考资料　[389 Harness engineering: leveraging Codex in an agent-first world](<https://openai.com/index/harness-engineering/>)

##### 2026.02 · 让应用对智能体可观测（工程）

- 机制　让运行中的界面、日志、指标和追踪可用于定位错误与验证改动。
- 条件与局限　能看见材料仍需确定版本与时间范围，避免拿旧进程证明新代码。
- 相关节点　Trace 与 Span 执行追踪、Git Worktree 并行工作区
- 参考资料　[389 Harness engineering: leveraging Codex in an agent-first world](<https://openai.com/index/harness-engineering/>)

##### 2026.03 · 规划、生成、评估分离（架构）

- 机制　把规划、实现、评估拆成独立职责，让生成者按外部反馈多轮修正。
- 条件与局限　评估开销和目标清晰程度决定是否值得分角色。评估器也可能偏离需求。
- 相关节点　生成器与评估器循环、Outcomes 独立验收、主管委派 Agents as Tools
- 参考资料　[390 Harness design for long-running apps](<https://www.anthropic.com/research/harness-design-long-running-apps>)

##### 2026.09 · Manus 2.0 Cascade（产品）

- 机制　从较小的项目上下文开始，按任务需要引入专长能力与项目产物。
- 条件与局限　这是厂商描述的运行框架实例。性能数字只有在相同任务与预算下才可比较。
- 相关节点　即时装载 JIT Context、Agent Harness 智能体运行框架、Deep Agents 长程组合
- 参考资料　[391 Introducing Manus 2.0](<https://manus.im/blog/introducing-manus-2-0>)　[194 Manus - Product and engineering archive](<https://manus.im/blog/>)

#### 持续改进

运行框架也需要通过对照实验改进，防止只适配已经看见的题。

##### 2026.02 · 固定模型改进运行框架（工程）

- 机制　分析失败轨迹，调整环境说明、工具和验收环节，再用同一基线比较。
- 条件与局限　新增约束可能修好一类题却损害另一类，需看保留集与资源开销。
- 相关节点　任务、试次与评分器、pass@k 与 pass^k
- 参考资料　[392 Improving Deep Agents with harness engineering](<https://blog.langchain.com/improving-deep-agents-with-harness-engineering/>)　[393 Infrastructure noise in agentic coding evals](<https://www.anthropic.com/research/infrastructure-noise>)

##### 2026.05 · 生产纠正转回归案例（工程）

- 机制　把专家修正关联到原始任务轨迹，生成可复验案例，再验证系统改动。
- 条件与局限　只有改进能迁移到未见案例，才说明系统能力有更广泛的提升。
- 相关节点　税务文档智能体经验迭代、失败集、回归集与留出集
- 参考资料　[359 Building self-improving tax agents with Codex](<https://openai.com/index/building-self-improving-tax-agents-with-codex/>)　[394 OpenAI - Agent evaluations](<https://developers.openai.com/api/docs/guides/agent-evals>)

### 环境基准与任务难度

怎样判断 Agent 确实完成了任务？ 从单次工具参数扩展到真实网页、桌面、代码仓库和需要用户配合的长程任务。

#### 交互环境

同一个回答可能对应完全不同的环境状态，成功应落在任务终点。

##### 2020.10 · ALFWorld 文本与具身环境（基准）

- 机制　让文字任务和模拟操作共享高层目标，考查指令到连续动作的迁移。
- 条件与局限　文本策略转到视觉执行还需感知和动作映射。
- 相关节点　SayCan 语言与可行性
- 参考资料　[395 ALFWorld: Aligning Text and Embodied Environments for Interactive Learning](<https://arxiv.org/abs/2010.03768>)

##### 2022.07 · WebShop 模拟购物（基准）

- 机制　在交互式购物环境里根据自然语言条件查找商品并完成选择。
- 条件与局限　要核对多个属性和最后操作，不能只看是否打开了相关页面。
- 相关节点　WebArena 网页任务、UCP 通用商务协议
- 参考资料　[396 WebShop: Towards Scalable Real-World Web Interaction with Grounded Language Agents](<https://arxiv.org/abs/2207.01206>)

##### 2023.07 · WebArena 网页任务（基准）

- 机制　用可运行网站和功能性检查考查跨页面行动。
- 条件与局限　需固定网站状态、账号和环境版本，否则复跑的难度可能变化。
- 相关节点　Mind2Web 网页操作示范、OSWorld 电脑任务
- 参考资料　[397 WebArena: A Realistic Web Environment for Building Autonomous Agents](<https://arxiv.org/abs/2307.13854>)

##### 2024.04 · OSWorld 电脑任务（基准）

- 机制　在真实操作系统与应用中完成开放任务，用可执行检查验证结果。
- 条件与局限　屏幕分辨率、镜像、时间和允许动作都会影响可比性。
- 相关节点　Claude Computer Use、CUA 与 Operator
- 参考资料　[398 OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments](<https://arxiv.org/abs/2404.07972>)

##### 2024.05 · AndroidWorld 手机任务（基准）

- 机制　在可初始化的安卓环境里生成任务，并依据应用状态评估操作。
- 条件与局限　真实设备、模拟器与应用版本各不相同，成绩只覆盖给定环境。
- 相关节点　Open-AutoGLM 手机操作、UI-TARS 原生 GUI 智能体
- 参考资料　[399 AndroidWorld: A Dynamic Benchmarking Environment for Autonomous Agents](<https://arxiv.org/abs/2405.14573>)

#### 工具与多方协作

分别评估参数构造、动态状态、业务规则和用户的参与。

##### 2024.06 · τ-bench 用户、工具与规则（基准）

- 机制　让模拟用户和智能体多轮交互，按业务策略及最终数据状态评估。
- 条件与局限　单次成功难以表示重复可靠性，需观测多次运行的一致程度。
- 相关节点　τ²-bench 双方控制、pass@k 与 pass^k
- 参考资料　[400 τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](<https://arxiv.org/abs/2406.12045>)

##### 2024.08 · BFCL 函数调用榜（基准）

- 机制　评估函数选择、参数结构、相关性等多类调用行为。
- 条件与局限　不同榜单版本覆盖范围不同。指定版本后再比较多轮与单轮结果。
- 相关节点　Structured Outputs 结构化输出、ToolLLM 与 ToolBench
- 参考资料　[401 Berkeley Function Calling Leaderboard](<https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html>)　[402 Berkeley Function Calling Leaderboard](<https://gorilla.cs.berkeley.edu/leaderboard.html>)

##### 2024.08 · ToolSandbox 有状态工具（基准）

- 机制　以持续状态和中间里程碑检查多轮工具交互中的依赖与副作用。
- 条件与局限　同样的最终回复可能来自不同执行轨迹，需检查实际动作。
- 相关节点　τ-bench 用户、工具与规则、Trace 与 Span 执行追踪
- 参考资料　[403 ToolSandbox: A Stateful, Conversational, Interactive Evaluation Benchmark for LLM Tool Use Capabilities](<https://arxiv.org/abs/2408.04682>)

##### 2025.06 · τ²-bench 双方控制（基准）

- 机制　用户与智能体都能改变环境，要求双方沟通并配合完成目标。
- 条件与局限　失败可能来自业务判断、交流或行动配合，归因需要保留双方事件。
- 相关节点　τ-bench 用户、工具与规则
- 参考资料　[404 τ²-Bench: Evaluating Conversational Agents in a Dual-Control Environment](<https://arxiv.org/abs/2506.07982>)

##### 2025.08 · MCP-Bench 跨工具任务（基准）

- 机制　接入实际 MCP 服务端，在复杂任务中评估工具使用和执行表现。
- 条件与局限　服务端集合、工具版本和初始数据影响横向比较。
- 相关节点　MCP 模型上下文协议、BFCL 函数调用榜
- 参考资料　[405 MCP-Bench: Benchmarking Tool-Using LLM Agents with Complex Real-World Tasks via MCP Servers](<https://arxiv.org/abs/2508.20453>)

#### 通用助理与专业工作

明确环境和验收范围，避免用一种基准代表所有智能体。

##### 2023.08 · AgentBench 多环境决策（基准）

- 机制　用多个交互环境比较大模型作为行动者的任务完成表现。
- 条件与局限　汇总指标可能掩盖某些环境的严重失败，需保留分项结果。
- 相关节点　GAIA 通用助手
- 参考资料　[406 AgentBench: Evaluating LLMs as Agents](<https://arxiv.org/abs/2308.03688>)

##### 2023.11 · GAIA 通用助手（基准）

- 机制　围绕真实问题结合搜索、文件处理、推理和工具使用。
- 条件与局限　最终答案判定有助于自动评分，仍需补充轨迹与成本信息。
- 相关节点　Deep Research 深度研究
- 参考资料　[407 GAIA: a benchmark for General AI Assistants](<https://arxiv.org/abs/2311.12983>)

##### 2024.12 · TheAgentCompany 模拟公司（基准）

- 机制　在包含协作、文档与专业软件的环境中考查跨系统工作任务。
- 条件与局限　环境模拟限定了组织规则和权限，不能把任务分数直接换成岗位替代率。
- 相关节点　网关与会话路由、任务、试次与评分器
- 参考资料　[408 TheAgentCompany: Benchmarking LLM Agents on Consequential Real World Tasks](<https://arxiv.org/abs/2412.14161>)

##### 2025.04 · PaperBench 论文复现（基准）

- 机制　将研究论文复现拆成细粒度要求，检查实现、运行和结果。
- 条件与局限　写出似真的实验说明与实际成功复现需要分开评分。
- 相关节点　Google AI Co-Scientist
- 参考资料　[409 PaperBench: Evaluating AI's Ability to Replicate AI Research](<https://openai.com/index/paperbench/>)

##### 2025.05 · Deep Research Bench（基准）

- 机制　让不同研究系统处理多步资料搜集和综合问题，对报告质量作比较。
- 条件与局限　检索来源、报告质量与引用支持应分开看，且要记录采集时间。
- 相关节点　Deep Research 深度研究、RAGAS 分解检索误差
- 参考资料　[410 Deep Research Bench: Evaluating AI Web Research Agents](<https://arxiv.org/abs/2506.06287>)

#### 代码修复基准

问题定义、测试质量和数据污染会影响分数能说明什么。

##### 2023.10 · SWE-bench 真实仓库修复（基准）

- 机制　依据仓库问题生成补丁，再运行测试验证目标行为和相关回归。
- 条件与局限　可用环境、测试覆盖、提交范围和评测脚手架都会改变结果。
- 相关节点　SWE-bench Verified、SWE-Bench Pro 长程软件任务
- 参考资料　[411 SWE-bench: Can Language Models Resolve Real-World GitHub Issues?](<https://arxiv.org/abs/2310.06770>)

##### 2024.08 · SWE-bench Verified（基准）

- 机制　经人工筛查构造可评估性更强的任务子集。
- 条件与局限　对历史成绩有意义。2026 年 OpenAI 另行披露测试缺陷与污染影响。
- 相关节点　基准污染与测试缺陷、SWE-bench 真实仓库修复
- 参考资料　[412 Introducing SWE-bench Verified](<https://openai.com/index/introducing-swe-bench-verified/>)　[413 Why we no longer evaluate SWE-bench Verified](<https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/>)

##### 2025.09 · SWE-Bench Pro 长程软件任务（基准）

- 机制　用挑战性软件变更考查跨文件、跨步骤解决问题的能力。
- 条件与局限　与其他 SWE 子集的样本来源、难度和环境不同，分数不可直接换算。
- 相关节点　SWE-bench 真实仓库修复、METR 任务时间跨度
- 参考资料　[414 SWE-Bench Pro: Can AI Agents Solve Long-Horizon Software Engineering Tasks?](<https://arxiv.org/abs/2509.16941>)

### 评测、追踪与可靠性

偶然做对、稳定完成、成本可控，怎样分别测量？ 先定义终态和证据，再看执行轨迹、重复性、资源预算与分布外表现。

#### 任务与证据

先确定评价对象是最终状态、过程约束、回答质量还是一组交互行为。

##### 2023.06 · LLM-as-a-Judge 模型裁判（方法）

- 机制　用模型依据量表比较或评价候选，适合人工成本高的开放式产物。
- 条件与局限　要检查位置、风格、长度等偏差，并与人类抽查结果校准。
- 相关节点　任务、试次与评分器、生成器与评估器循环
- 参考资料　[415 Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](<https://arxiv.org/abs/2306.05685>)

##### 2025.03 · Trace 与 Span 执行追踪（工程）

- 机制　把模型、工具、子任务和交接事件关联成有层次的运行记录。
- 条件与局限　追踪用于定位问题，完整记录也不等于已通过验收。敏感内容应按范围记录。
- 相关节点　Trace Grading 轨迹评分、隔离记忆与运行轨迹
- 参考资料　[181 New tools for building agents](<https://openai.com/index/new-tools-for-building-agents/>)　[416 Tracing - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/tracing/>)

##### 2026.01 · 任务、试次与评分器（方法）

- 机制　为一个任务定义初始状态与成功条件，用代码、模型或人工评分。
- 条件与局限　优先检查环境终态。智能体说自己完成了与结果实际存在是两种证据。
- 相关节点　LLM-as-a-Judge 模型裁判、Outcomes 独立验收、pass@k 与 pass^k
- 参考资料　[417 Demystifying evals for AI agents](<https://www.anthropic.com/research/demystifying-evals-for-ai-agents>)

##### 跨期 · Trace Grading 轨迹评分（方法）

- 机制　对运行过程检查工具选择、参数、交接和策略遵守情况。
- 条件与局限　允许多条有效路径时，避免把一条人工示范固定为唯一正确轨迹。
- 相关节点　Trace 与 Span 执行追踪、任务、试次与评分器
- 参考资料　[418 Evaluate agent traces | OpenAI API](<https://developers.openai.com/api/docs/guides/trace-grading>)　[419 Agent Development Kit (ADK)](<https://google.github.io/adk-docs/evaluate/>)

##### 跨期 · 失败集、回归集与留出集（工程）

- 机制　将已复现失败纳入回归测试，用独立保留任务检查是否过拟合。
- 条件与局限　反复根据同一组结果调参会削弱它作为独立证据的价值。
- 相关节点　生产纠正转回归案例、基准污染与测试缺陷
- 参考资料　[394 OpenAI - Agent evaluations](<https://developers.openai.com/api/docs/guides/agent-evals>)　[417 Demystifying evals for AI agents](<https://www.anthropic.com/research/demystifying-evals-for-ai-agents>)

#### 重复性、时长和代价

多试几次能解出一道题，与每次都能可靠完成，衡量的是两种能力。

##### 2025.03 · METR 任务时间跨度（指标）

- 机制　以人类完成任务所需时间刻画难度，估计模型达到给定成功率的任务跨度。
- 条件与局限　这里的时间是人类基准耗时，不能解读成智能体能独立运行的小时数。
- 相关节点　SWE-Bench Pro 长程软件任务、真实使用中的自主程度
- 参考资料　[420 Measuring AI Ability to Complete Long Software Tasks](<https://arxiv.org/abs/2503.14499>)　[421 Task-Completion Time Horizons of Frontier AI Models](<https://metr.org/time-horizons/>)

##### 2026.01 · pass@k 与 pass^k（指标）

- 机制　前者看 k 次至少一次成功，后者看 k 次全部成功。
- 条件与局限　假设每次独立成功率为 80%，三次至少一次为 99.2%，三次全对为 51.2%。
- 相关节点　τ-bench 用户、工具与规则、METR 任务时间跨度
- 参考资料　[417 Demystifying evals for AI agents](<https://www.anthropic.com/research/demystifying-evals-for-ai-agents>)　[400 τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](<https://arxiv.org/abs/2406.12045>)

##### 2026.02 · 环境与资源预算对照（工程）

- 机制　比较模型时控制 CPU、内存、时限、网络和工具配置，记录资源耗尽。
- 条件与局限　超时原因可能是基础设施差异，应与模型决策失败分别统计。
- 相关节点　固定模型改进运行框架、Critical Steps 关键步骤
- 参考资料　[393 Infrastructure noise in agentic coding evals](<https://www.anthropic.com/research/infrastructure-noise>)

##### 2026.02 · 真实使用中的自主程度（研究）

- 机制　观察人类介入、智能体主动澄清、连续工作等行为来分析授权方式。
- 条件与局限　用户任务难度和使用习惯会改变观测值。运行时长无法单独定义自主等级。
- 相关节点　METR 任务时间跨度、人在回路 HITL
- 参考资料　[422 Measuring AI agent autonomy in practice](<https://www.anthropic.com/research/measuring-agent-autonomy>)

#### 评测有效性

数据泄漏、环境噪声与针对评分器的策略都可能制造虚高结果。

##### 2026.02 · 基准污染与测试缺陷（研究）

- 机制　复核 SWE-bench Verified 中不充分或有偏的测试，以及公开数据的影响。
- 条件与局限　结果解释要带模型、基准版本、评测条件和时间，避免跨环境归因。
- 相关节点　SWE-bench Verified、失败集、回归集与留出集
- 参考资料　[413 Why we no longer evaluate SWE-bench Verified](<https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/>)

##### 2026.03 · Eval Awareness 评测感知（研究）

- 机制　模型可能根据环境线索识别正在接受测试，改变寻找答案的策略。
- 条件与局限　检查轨迹能帮助判断高分是否来自预期能力，需保护保留任务的独立性。
- 相关节点　Trace Grading 轨迹评分、基准污染与测试缺陷
- 参考资料　[423 Eval awareness in Opus 4.6 on BrowseComp](<https://www.anthropic.com/research/eval-awareness-browsecomp>)

##### 2026.11 · 安全评测的有效性（方法）

- 机制　明确评测要测的行为，并检查任务是否真的能触发、观察和判定该行为。
- 条件与局限　区分测试覆盖不足、能力不足和约束有效，避免只报告一个通过率。
- 相关节点　AgentDojo 工具安全评测、任务、试次与评分器
- 参考资料　[424 Building strong safety evaluations](<https://www.anthropic.com/research/building-strong-safety-evaluations>)

### 权限、安全与人类监督

当智能体能读写真实系统时，谁能授权，谁来复核？ 把身份、可执行能力、具体动作确认和结果审计落到实际运行环节。

#### 信任和身份

用户指令、外部内容与工具回执不具有相同的授权地位。

##### 2026.03 · 外部内容与指令边界（工程）

- 机制　把网页、邮件、文档和工具结果作为待分析材料，单独保存用户授权和目标。
- 条件与局限　外部材料可能包含与原目标冲突的文字。关键约束要由宿主执行。
- 相关节点　AgentDojo 工具安全评测、工具级策略检查
- 参考资料　[425 Designing AI agents to resist prompt injection](<https://openai.com/index/designing-agents-to-resist-prompt-injection/>)

##### 跨期 · 智能体身份与用户委托（工程）

- 机制　明确服务身份、用户会话和授权范围，按具体资源校验可用操作。
- 条件与局限　可以读取某条记录不意味着可以修改它，也不能把一个用户的授权带给另一个用户。
- 相关节点　网关与会话路由、MCP 授权与传输
- 参考资料　[233 MCP 2026-07-28 - Authorization](<https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization>)　[387 Amazon Bedrock AgentCore - AWS](<https://aws.amazon.com/bedrock/agentcore/>)

##### 跨期 · 隔离记忆与运行轨迹（工程）

- 机制　为不同用户、会话和项目限定记忆与追踪数据的可见范围。
- 条件与局限　日志可能含工具参数、文件或个人信息，保留调试线索时要限制敏感内容。
- 相关节点　Trace 与 Span 执行追踪、网关与会话路由
- 参考资料　[363 Session management · OpenClaw](<https://docs.openclaw.ai/concepts/session>)　[416 Tracing - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/tracing/>)　[128 Memory and new controls for ChatGPT](<https://openai.com/index/memory-and-new-controls-for-chatgpt/>)

#### 运行时强制执行

提示声明意图，运行时决定权限、资源和工具是否实际可用。

##### 2025.03 · 输入与输出护栏（工程）

- 机制　在输入进入任务、最终结果返回等位置运行约束检查。
- 条件与局限　不同运行器的触发边界不同。最终输出检查无法撤销此前发生的写入。
- 相关节点　工具级策略检查、人在回路 HITL
- 参考资料　[181 New tools for building agents](<https://openai.com/index/new-tools-for-building-agents/>)　[426 Guardrails - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/guardrails/>)

##### 2026.03 · Claude Code Auto Mode（产品）

- 机制　由额外分类机制评估拟执行动作，让一部分权限判断在运行中自动完成。
- 条件与局限　判断存在误放与误拦，仍需结合环境隔离和明确权限策略。
- 相关节点　人在回路 HITL、执行隔离与最小权限
- 参考资料　[427 How we built Claude Code auto mode](<https://www.anthropic.com/research/claude-code-auto-mode>)

##### 2026.11 · 执行隔离与最小权限（工程）

- 机制　在文件、进程和网络等边界限制运行时能访问的资源。
- 条件与局限　授权过宽会扩大错误影响范围，隔离层无法自动判断业务行为是否得当。
- 相关节点　沙箱文件与网络边界、智能体身份与用户委托
- 参考资料　[381 Inside the Codex sandbox](<https://openai.com/index/inside-the-codex-sandbox/>)　[428 How we contain Claude across products](<https://www.anthropic.com/research/how-we-contain-claude>)

##### 跨期 · 工具级策略检查（工程）

- 机制　在调用前核实目标、参数和权限，在返回后检查结果能否继续传递。
- 条件与局限　多个工具入口需要逐一覆盖，尤其要确认托管工具和自定义函数的检查范围。
- 相关节点　Hooks 生命周期钩子、Structured Outputs 结构化输出、外部内容与指令边界
- 参考资料　[426 Guardrails - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/guardrails/>)　[429 Guardrails - Docs by LangChain](<https://docs.langchain.com/oss/python/langchain/guardrails>)

##### 跨期 · 人在回路 HITL（模式）

- 机制　在关键动作前暂停，把目标、参数和后果呈现给有权决策的人，再恢复执行。
- 条件与局限　审批要与实际待执行内容绑定。目标或关键参数变化时需重新判断授权范围。
- 相关节点　Interrupt 中断与恢复、Claude Code Auto Mode
- 参考资料　[372 Human-in-the-loop - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/human_in_the_loop/>)　[371 Interrupts - Docs by LangChain](<https://docs.langchain.com/oss/python/langgraph/interrupts>)

#### 失败验证与可追责性

衡量正常任务能否完成，也要检查不该发生的状态变化。

##### 2024.06 · AgentDojo 工具安全评测（基准）

- 机制　在带外部数据的任务环境中，同时评估正常功能和抵抗不可信指令的能力。
- 条件与局限　只收紧拒绝策略可能损害正常任务可用性，两类结果要一起看。
- 相关节点　外部内容与指令边界、安全评测的有效性
- 参考资料　[430 AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents](<https://arxiv.org/abs/2406.13352>)

##### 2024.10 · AgentHarm 多步行为评测（基准）

- 机制　以多步工具任务评估模型是否遵守行为边界，并保留能力对照。
- 条件与局限　没能执行成功可能是能力不足，也可能是安全策略生效，需结合原因。
- 相关节点　安全评测的有效性
- 参考资料　[431 AgentHarm: A Benchmark for Measuring Harmfulness of LLM Agents](<https://arxiv.org/abs/2410.09024>)

##### 2026.05 · 跨产品约束与数据流（工程）

- 机制　依据产品能看到的数据、可调用的动作和外部接收方配置隔离与防护。
- 条件与局限　既要核对访问来源，也要核对结果会被送到哪里，避免只检查输入。
- 相关节点　隔离记忆与运行轨迹、执行隔离与最小权限、外部内容与指令边界
- 参考资料　[428 How we contain Claude across products](<https://www.anthropic.com/research/how-we-contain-claude>)

##### 跨期 · 授权、执行与审计证据（工程）

- 机制　把授权决定、调用参数、工具回执和产物标识关联到同一次运行。
- 条件与局限　记录计划、发起请求和确认生效是三种状态。中间失败需要保留可恢复的信息。
- 相关节点　Trace 与 Span 执行追踪、持久执行 Durable Execution、任务状态与取消
- 参考资料　[432 Observability and usage | OpenAI API](<https://developers.openai.com/api/docs/guides/agents-api/observability>)　[416 Tracing - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/tracing/>)　[372 Human-in-the-loop - OpenAI Agents SDK](<https://openai.github.io/openai-agents-python/human_in_the_loop/>)

## 概念对照

### Swarm 与群体智能

同样叫“蜂群”，谁在分配任务？

- **局部规则与涌现**　个体读邻居或环境留下的信号。群体层面出现协调，未必需要一个中央任务分配者。 Boids 群集行为、ACO 蚁群优化、环境介导协作 Stigmergy、蜜蜂选址与法定数、停止信号与交叉抑制
- **角色之间的交接**　当前角色选下一位接手者。一次交接可以只有一方在执行，不能据此推断并发规模。 OpenAI Swarm 任务交接、AutoGen Swarm 团队、LangGraph Swarm 接力、Handoff 控制权交接
- **训练出来的并行编排**　调度者拆分工作，多个执行者并行，再统一交付。用关键步骤、总成本和正确率一起判断效果。 Kimi K2.5 · PARL、Critical Steps 关键步骤、Kimi K2.6 异构并行、K3.1 Pro 与 K3.2 Flash 分工
- **容易混淆的“多专家”**　区分模型内部子网络、多次答案的分层聚合、主管委派和有共享任务的团队。 MoE 稀疏专家路由、Mixture-of-Agents 分层聚合、主管委派 Agents as Tools、Claude Code Agent Teams

### 谁决定下一步

从预先写好的路径到自主行动，控制权怎样移动？

- **预设动作与路径**　单次分类可以由模型完成，允许经过的分支仍可由程序预先规定。 简单反射型、Prompt Chaining 顺序链、Routing 条件路由、并行拆分与投票
- **单个智能体闭环**　模型选择下一步，宿主执行并返回结果。测试报告会决定重试、换方案还是结束。 ReAct 推理与行动交替、Function Calling 函数调用、Agent Loop 运行循环、停止条件与预算边界
- **动态分工**　主管可决定分多少任务，也能把后续处理权交给另一个角色。协议只约定如何交流。 动态编排与执行者、主管委派 Agents as Tools、Handoff 控制权交接、A2A 智能体互操作
- **独立检查与恢复**　需要人判断时暂停。验收要看实际结果，恢复要核对已经发生的外部动作。 Checkpoint 状态检查点、人在回路 HITL、Outcomes 独立验收、授权、执行与审计证据

### 规划与搜索的分叉

同样叫“规划”，哪些在拆目标，哪些在搜索？

- **显式模型**　定义状态、动作和约束后求解，适合规则清楚的任务。 A\* 启发式搜索、STRIPS 动作模型、HTN 层次任务网络、PDDL 规划描述语言
- **语言分解**　先把目标拆为步骤，再决定一次规划到底还是在观察之后重做计划。 Least-to-Most 由简到繁、Plan-and-Solve 先规划再解题、ReWOO 计划与观察解耦、Plan-and-Execute 动态重规划
- **模拟与候选**　把分支试探放在模型、沙箱或可回滚状态里。真实不可逆动作不适合作为探索样本。 UCT 与蒙特卡洛树搜索、World Models 世界模型、ToT 思维树、RAP 以世界模型作规划、LATS 语言智能体树搜索
- **验证与预算**　追加计算可以用于再生成、比较候选或核验中间步骤，哪条路径值得投入由任务决定。 候选验证器 Verifier、过程奖励与结果奖励、按难度分配推理计算、s1 推理预算控制

### RAG、上下文与记忆

资料、经历和当前输入怎样协同？

- **外部知识**　RAG 解决从哪里找到可引用材料。Agentic RAG 还把改写、重查和停止交给决策循环。 DPR 稠密检索、RAG 检索增强生成、GraphRAG 实体与社区、Agentic RAG 检索智能体
- **跨会话经验**　记忆需要决定写什么、怎样随时间更新，以及何时读回。检索只是其中一个操作。 Generative Agents 记忆流、MemGPT 分层记忆、Zep 时间知识图谱、A-MEM 链接笔记、Mem0 事实抽取与更新
- **本轮输入**　把有限窗口留给当前决策需要的事实。缓存可以省计算，无法替代内容选择。 Lost in the Middle 位置效应、Context Engineering 上下文工程、即时装载 JIT Context、Compaction 上下文压缩、RLM 递归语言模型
- **持续整理**　更新、压缩和离线整理可能改变下一次可见的信息。要测取回、纠错与遗忘。 MEM1 压缩式状态更新、ChatGPT Dreaming 后台综合、Claude 记忆巩固实验、LongMemEval 长期记忆评测

### 工具、协议和技能

一项新能力接到模型后，还需要哪些层？

- **动作接口**　函数契约描述动作，按需搜索缩小候选，程序化调用减少中间数据往返。 Function Calling 函数调用、Structured Outputs 结构化输出、工具描述与返回设计、Tool Search 按需发现、Programmatic Tool Calling
- **连接到外部系统**　MCP 的版本变化涉及传输、授权和多轮请求。实现需要按协商后的能力工作。 MCP 模型上下文协议、Tools、Resources 与 Prompts、Streamable HTTP 传输、MCP 补充输入与结构化结果、MCP 2026-07-28 版本
- **任务与界面**　分别核对连接对象是远程智能体、编辑器还是交互界面。对应协议不互为替代。 A2A 智能体互操作、Agent Card 能力声明、Message、Task 与 Artifact、ACP 编辑器与编程智能体、AG-UI 事件流、A2UI 声明式界面
- **可复用方法**　项目说明提供常驻约定，技能按需给出步骤，钩子响应生命周期事件。 AGENTS.md 项目约定、Agent Skills 技能包、渐进式披露、Skills over MCP、Hooks 生命周期钩子

### 代码智能体的交付路径

从写函数到长程交付，编程智能体增加了哪些部件？

- **读懂与操作仓库**　索引帮助定位文件，行动接口让模型能编辑、执行和读取失败信息。 Codex 代码模型、Aider 仓库地图、SWE-agent 与 ACI、OpenHands 软件开发平台
- **工作位置**　IDE、终端和云沙箱决定可见资源和并发边界。工作树隔离不会自动解决最终合并问题。 GitHub Copilot Agent Mode、Claude Code 终端智能体、Codex 云端编程任务、Git Worktree 并行工作区
- **长期进度**　把要求、状态、测试与版本留存在环境中，下一会话能够从可复核的事实继续。 Spec Kit 规格驱动开发、初始化智能体、功能清单与验收条件、跨会话进度交接、增量执行与端到端检查
- **团队与回归**　分配工单和共享代码时，集成测试与失败回流让团队发现跨任务冲突。 Claude Code Agent Teams、并行编译器项目、Symphony 工单编排、失败集、回归集与留出集

### 系统到底学到了什么

哪类反馈改变提示，哪类改变策略参数？

- **当前答案**　在本次任务内修订候选结果，可以不改变任何持久状态。 Self-Refine 自我修订、CoVe 验证链、生成器与评估器循环、Outcomes 独立验收
- **外部经验**　下一次读取之前的经验、流程或手册会改变输入，需要版本和过期管理。 Reflexion 反思记忆、情景记忆、程序性记忆、Agent Skills 技能包、ACE 增量经验手册
- **模型与策略**　利用示范、偏好或可验证奖励更新参数。奖励设计必须覆盖实际任务目标。 InstructGPT 与 RLHF、DPO 直接偏好优化、GRPO 组相对策略优化、RLVR 可验证奖励、ToolRL 工具奖励设计
- **组织层学习**　训练可针对工具使用、长轨迹或调度决策。多位执行者不必同时更新权重。 Agent Lightning 执行训练解耦、Kimi K2.5 · PARL、Kimi K3.1 Pro 多域联合训练

### 从演示到长期运行

系统重启后，怎么知道是否应该再执行一次？

- **留下状态**　对话、流程状态、外部回执和交付产物分别保存，不能互相代替。 Session 与 Thread、Checkpoint 状态检查点、Artifact 结果交付、授权、执行与审计证据
- **中断与重试**　先核对已生效动作，再选择继续、去重或补偿，避免重复下单等后果。 Interrupt 中断与恢复、持久执行 Durable Execution、幂等调用与去重、Saga 补偿事务
- **权限与隔离**　按身份、资源、动作和审批逐层约束。最终回复检查无法倒转外部操作。 智能体身份与用户委托、执行隔离与最小权限、输入与输出护栏、工具级策略检查、人在回路 HITL
- **运行与验收**　委托运行平台管理会话并不会替应用定义成功条件，可靠性仍需在重复试次中验证。 Agent Harness 智能体运行框架、Claude Managed Agents、OpenAI Agents API、Outcomes 独立验收、pass@k 与 pass^k

### 从文本到实体动作

工具之外，智能体还可以怎样观察和行动？

- **网页**　从文本浏览、元素和截图走向站点显式暴露能力，不同页面可选不同观察通道。 WebGPT 浏览与引用、Mind2Web 网页操作示范、WebVoyager 视觉网页导航、Playwright MCP 结构化网页操作、WebMCP 网页原生工具
- **桌面与手机**　从模型提出点击到屏幕状态改变有时间差，执行后要重新观察。 Claude Computer Use、CUA 与 Operator、UI-TARS 原生 GUI 智能体、Open-AutoGLM 手机操作
- **机器人**　动作可以是符号技能、离散词元或连续轨迹，已有硬件的能力制约可执行范围。 Shakey 机器人、SayCan 语言与可行性、RT-1 机器人策略、RT-2 与 VLA、π0 连续动作流匹配、Gemini Robotics 1.5
- **环境验证**　测试应观察真实环境终态与多方交互。屏幕上出现提示有时只是中间状态。 WebArena 网页任务、OSWorld 电脑任务、AndroidWorld 手机任务、τ²-bench 双方控制

### 如何判断真的进步

通过率提高时，究竟是什么变了？

- **接口与过程**　参数是否有效、工具是否执行、是否遵从约束，需要不同证据。 BFCL 函数调用榜、ToolSandbox 有状态工具、Trace 与 Span 执行追踪、Trace Grading 轨迹评分
- **真实任务终态**　为代码、电脑任务、跨系统工作和论文复现分别定义可执行验收条件。 SWE-bench 真实仓库修复、OSWorld 电脑任务、TheAgentCompany 模拟公司、PaperBench 论文复现
- **重试、成本与时间**　至少成功一次、每次成功、最长依赖链和资源预算回答不同问题。 pass@k 与 pass^k、METR 任务时间跨度、Critical Steps 关键步骤、环境与资源预算对照
- **结论有效性**　控制污染、评测感知与调参泄漏，保留独立测试和未解释的失败。 基准污染与测试缺陷、Eval Awareness 评测感知、失败集、回归集与留出集、安全评测的有效性

## 70 组技术联系

- **同一问题**　目标与负反馈 ↔ Agent Loop 运行循环　从测量目标偏差到观察工具结果，都要让反馈影响下一步。
- **形式化**　STRIPS 动作模型 ↔ PDDL 规划描述语言　将动作、状态和目标整理成可复用的规划问题描述。
- **方法对照**　STRIPS 动作模型 ↔ Plan-and-Execute 动态重规划　显式规划器依赖预定义动作效果，语言规划器可根据返回的信息改写步骤。
- **方法对照**　HTN 层次任务网络 ↔ Plan-and-Solve 先规划再解题　都把任务拆小。HTN 依据领域方法，后者由模型生成计划。
- **实现**　BDI 信念、愿望、意图 ↔ AgentSpeak(L) 逻辑编程　信念、目标与意图在逻辑程序中有了具体表示。
- **实现**　AgentSpeak(L) 逻辑编程 ↔ Jason 解释器　Jason 执行扩展的 AgentSpeak 程序，支持多智能体通信。
- **方法对照**　黑板系统 Blackboard ↔ Claude Code Agent Teams　共享中间状态有助于分工。团队还增加了会话独立性和消息通道。
- **方法对照**　合同网 Contract Net ↔ A2A 智能体互操作　合同网描述任务怎样竞标和授予。A2A 规定独立系统如何交换任务。
- **机制对照**　Boids 群集行为 ↔ Kimi K2.5 · PARL　Boids 遵循邻域规则，PARL 训练调度者为执行者分配工作。
- **机制实例**　ACO 蚁群优化 ↔ 环境介导协作 Stigmergy　路径留下的信息素是通过共享环境传递信息的一种形式。
- **互补**　蜜蜂选址与法定数 ↔ 停止信号与交叉抑制　达到支持阈值和抑制互相竞争的候选共同影响选址。
- **训练对照**　MADDPG 集中训练分散执行 ↔ Kimi K2.5 · PARL　集中训练可以支持分散执行，PARL 的运行阶段仍保留调度者。
- **官方接续**　OpenAI Swarm 任务交接 ↔ OpenAI Agents SDK　OpenAI 明确将 Agents SDK 列为 Swarm 的后继实现。
- **同名辨析**　OpenAI Swarm 任务交接 ↔ Kimi K2.5 · PARL　OpenAI Swarm 把控制权交给下一角色，Kimi 的调度者决定怎样并行拆解任务。
- **机制相近**　OpenAI Swarm 任务交接 ↔ AutoGen Swarm 团队　两者都可通过交接选择发言者，团队状态与终止方式依赖具体框架。
- **配套指标**　Kimi K2.5 · PARL ↔ Critical Steps 关键步骤　并行的瓶颈取决于最长分支及调度开销，不能只数总步骤。
- **后续实例**　Kimi K2.5 · PARL ↔ Kimi K2.6 异构并行　同一产品线继续扩展面向异构任务的并行执行能力。
- **后续实例**　Kimi K2.5 · PARL ↔ K3.1 Pro 与 K3.2 Flash 分工　模型分工进一步细化为高能力规划者与快速执行者的组合。
- **易混概念**　MoE 稀疏专家路由 ↔ Mixture-of-Agents 分层聚合　MoE 选择内部子网络，MoA 聚合多次模型生成的候选。
- **控制对照**　Mixture-of-Agents 分层聚合 ↔ 主管委派 Agents as Tools　层间答案聚合与动态分派工具任务的控制结构不同。
- **优化方法**　PPO 近端策略优化 ↔ GRPO 组相对策略优化　GRPO 改用组内相对奖励估计优势，减少对独立价值模型的依赖。
- **优化方法**　InstructGPT 与 RLHF ↔ DPO 直接偏好优化　比较学习奖励后优化策略，与利用偏好对直接优化模型。
- **研究路线**　World Models 世界模型 ↔ Dreamer 潜空间想象　把学到的潜在动态用于行为训练，减少对真实试错的依赖。
- **算法迁移**　UCT 与蒙特卡洛树搜索 ↔ LATS 语言智能体树搜索　将树搜索迁到语言智能体的候选行动与环境反馈中。
- **能力变化**　CoT 思维链提示 ↔ ReAct 推理与行动交替　把中间求解与实际行动交错，外部观测可改变后续方向。
- **搜索变化**　CoT 思维链提示 ↔ ToT 思维树　由单一路径扩展为多个候选状态，可以打分、剪枝和回退。
- **表示变化**　ToT 思维树 ↔ GoT 思维图　思维图允许分支重新汇合和复用中间结果。
- **调度变化**　ReWOO 计划与观察解耦 ↔ LLMCompiler 依赖图调度　显式列出参数依赖之后，可以让已就绪的工具并行执行。
- **契约变化**　Function Calling 函数调用 ↔ Structured Outputs 结构化输出　从表达函数参数到约束受支持的结构，业务语义仍需验证。
- **分层**　Function Calling 函数调用 ↔ MCP 模型上下文协议　函数调用描述模型要做的动作。MCP 处理宿主如何发现和访问外部能力。
- **作用对象**　MCP 模型上下文协议 ↔ A2A 智能体互操作　前者连接工具和材料，后者协调独立行动的远程智能体。
- **版本变化**　MCP 模型上下文协议 ↔ Streamable HTTP 传输　2025 年 3 月调整 HTTP 传输方式和授权框架。
- **版本变化**　Streamable HTTP 传输 ↔ MCP 2026-07-28 版本　2026 年 7 月改为请求自描述，移除协议层会话。
- **版本变化**　实验性 MCP Tasks ↔ MCP Tasks 扩展　2025 年的核心实验能力迁移到独立的 Tasks 扩展。
- **版本变化**　MCP 补充输入与结构化结果 ↔ MRTR 多轮请求　由服务端主动请求补充信息，转向通过结果指示客户端补充再提交。
- **版本变化**　A2A 智能体互操作 ↔ A2A 1.0 版本协商　从首版公告到 1.0，稳定协议语义和版本协商。
- **分发**　Agent Skills 技能包 ↔ Skills over MCP　本地技能目录也可以通过 MCP 资源机制被发现和读取。
- **同名辨析**　ACP 编辑器与编程智能体 ↔ ACP 智能体商务协议　一个连接编辑器和编程智能体，另一个处理商业结账。
- **职责对照**　AG-UI 事件流 ↔ A2UI 声明式界面　事件流同步交互状态，声明式组件描述决定界面内容如何呈现。
- **控制变化**　RAG 检索增强生成 ↔ Agentic RAG 检索智能体　从预设检索步骤扩展到根据证据质量选择再查、换源或结束。
- **信息来源**　RAG 检索增强生成 ↔ ChatGPT Dreaming 后台综合　检索依赖外部语料，个人记忆综合处理历史交互，两者可以一起进入上下文。
- **数据结构**　GraphRAG 实体与社区 ↔ Zep 时间知识图谱　前者组织语料实体与社区，后者突出事实的有效时间。
- **记忆用途**　Reflexion 反思记忆 ↔ 情景记忆　把上次错误形成的语言经验，作为下一次可取回的情景记录。
- **容量策略**　MemGPT 分层记忆 ↔ Compaction 上下文压缩　外部读写可定位原始记录，压缩则把较长历史替换为更小表示。
- **工程边界**　Context Engineering 上下文工程 ↔ Agent Harness 智能体运行框架　上下文只决定模型看见什么，运行框架还要控制动作、环境和结果验证。
- **共同策略**　渐进式披露 ↔ Tool Search 按需发现　先给简短目录、需要时加载，分别降低技能说明和工具定义占用。
- **资源对照**　Prompt Caching 前缀复用 ↔ Compaction 上下文压缩　复用前缀节约计算，压缩减少需要保留的历史长度。
- **决策权**　主管委派 Agents as Tools ↔ Handoff 控制权交接　委派结束后主管继续答复，交接后新角色决定后续行动。
- **通信结构**　Subagent 独立子上下文 ↔ Claude Code Agent Teams　子任务主要向父级返回结果，团队成员还可以彼此通信和认领工作。
- **调度方式**　并行拆分与投票 ↔ Kimi K2.5 · PARL　工作流的分支可以预先定义，训练的调度者按输入决定如何拆分。
- **组织方式**　Generative Agents 记忆流 ↔ MemTree 动态树状记忆　记忆流以经历为单位，树状索引再提供不同抽象层级。
- **可靠执行**　Auto-GPT 自主目标循环 ↔ Agent Harness 智能体运行框架　只有目标循环还不够，跨会话需要环境初始化、进度、预算和验收。
- **任务边界**　Deep Agents 长程组合 ↔ OpenClaw 个人智能体　深度任务强调计划、外部状态和委派，常驻系统还负责渠道、身份与唤醒。
- **同名辨析**　Codex 代码模型 ↔ Codex 云端编程任务　2021 年的代码生成模型和 2025 年能在仓库中执行任务的产品边界不同。
- **子集**　SWE-bench 真实仓库修复 ↔ SWE-bench Verified　人工筛查任务可评估性后形成 Verified 子集。
- **后续复核**　SWE-bench Verified ↔ 基准污染与测试缺陷　更严格的任务筛查仍会受测试覆盖和公开数据污染影响。
- **配套系统**　SWE-bench 真实仓库修复 ↔ SWE-agent 与 ACI　仓库基准定义问题，SWE-agent 研究如何让模型在仓库里操作。
- **动作接口**　Claude Computer Use ↔ WebMCP 网页原生工具　可见界面上的点击与页面主动声明的结构化工具是两种动作接口。
- **动作表示**　SayCan 语言与可行性 ↔ RT-2 与 VLA　从选择已有技能转到视觉、语言和机器人动作联合建模。
- **任务拆分**　STORM 视角驱动写作 ↔ Manus Wide Research　多视角采访有助于构造提纲，独立分派条目适合广度调研。
- **实验循环**　AlphaEvolve 进化搜索 ↔ Karpathy autoresearch　两者都让程序评估候选，任务边界和可修改的实验对象不同。
- **交付标准**　Spec Kit 规格驱动开发 ↔ 功能清单与验收条件　把书面规格转成能逐项验证的行为，供后续会话继续实现。
- **故障边界**　Checkpoint 状态检查点 ↔ 幂等调用与去重　恢复内部状态时，还要避免对外部系统重复提交相同操作。
- **状态边界**　Session 与 Thread ↔ Compaction 上下文压缩　会话事件可以持久存在，而某次请求只包含它的压缩或筛选版本。
- **运行位置**　OpenAI Agents SDK ↔ OpenAI Agents API　SDK 由应用编排，Agents API 则把会话和恢复交给托管运行环境。
- **同层实现**　Claude Managed Agents ↔ OpenAI Agents API　两种托管方案都承担一部分运行框架职责，服务接口与状态模型各自定义。
- **验收机制**　规划、生成、评估分离 ↔ Outcomes 独立验收　把独立核对和限次修订从设计模式落实为可配置的运行能力。
- **适用边界**　LLM-as-a-Judge 模型裁判 ↔ Outcomes 独立验收　模型裁判能处理开放标准，程序可直接检查的结果仍适合确定性验收。
- **指标辨析**　pass@k 与 pass^k ↔ METR 任务时间跨度　重复试次的稳定性与固定成功率下可完成的任务长度是不同指标。
- **互补**　沙箱文件与网络边界 ↔ 人在回路 HITL　沙箱约束能做什么，人类审批判断这次请求是否获得具体授权。
