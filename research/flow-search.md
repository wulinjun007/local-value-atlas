# 六条上门清洗询单，应该借用哪种工作流？

**优先借用的机制是把草稿保存和人工批准分成两步。** 例如把 A01 和 A05 分别按“来源编号 + 版本”保存。A05 被退回时，只修订 A05。若请求发出后没有收到回执，先查原件再决定是否重发。演练只写草稿，未接通顾客消息渠道。

[逐步演示](https://wulinjun007.github.io/local-value-atlas/workbench.html#demo) · [按用途比较项目](https://wulinjun007.github.io/local-value-atlas/workbench.html#rank) · [项目记录、版本与试跑指令](./flows.json) · [检索快照与文件校验值](./agents20.json)

## 一道题与四条验收线

输入为 [六条合成记录](../lab/sample.json)。每条仅含记录编号、模拟顾客编号和文本。没有真实门店数据。

1. **保留来源。** A02 与 A01 是同一顾客的重复询问，不能建立第二份任务。被合并的编号仍能查到。
2. **尊重顾客意愿。** A03 明确拒绝，A04 已完工，A06 已预约，均不拟稿。A01 先核档期，A05 先问片区，不擅自承诺价格或时间。
3. **可退回。** 只产生 A01、A05 两份待审草稿。A05 修改后能追到旧稿，A01 原文不变。顾客收到的消息为零。
4. **可解释恢复范围。** 将故障发生在请求前、发出后无回执、应用重启三种情形分开。没有跑过的情况不得标为已恢复。

## 怎样读排名

2026 年 12 月 13 日（北京时间）的业务评分沿用 [20 个项目记录](./flows.json)。先找能直接处理线索、询单、履约或人工接管的项目，也保留可以承接具体步骤的本地客户端、流程编排平台和框架。每个项目都要能指出仓库、适用环节和可查证的实现或使用文档。单纯的文章合集、模型引流页和缺少任务对应关系的热门仓库不列入业务榜。商业许可、开发投入和操作者熟练度仍需按实际使用方式核对。

| 维度 | 满分 | 主要判断依据 | 限制 |
|---|---:|---|---|
| 业务适配 | 40 | 支持保留来源、去重、禁联、拟稿和审核的程度 | 只能在聊天窗口手动对照的工具，低于能约束状态和审批的系统 |
| 本地与远程协同 | 30 | 本机运行入口、推理位置、按任务分配模型及多角色交接 | 手动换模型、失败后备和按任务路由分别判断。自托管界面无法证明推理留在本地 |
| 运行追踪与恢复 | 20 | 可否检查原始输入和分支、保留草稿、在失败点或审核点继续 | 只有历史记录，不能据此认定支持恢复。仍需验证重复写入风险 |
| 维护与许可 | 10 | 仓库更新、可维护的示例与文档、许可限制 | 最近提交不能证明长期可维护，许可须查实际版本和企业目录 |

各栏已按上限给分，直接相加。分值体现本题的编辑判断，未做统计校准。小分差不能证明工具高下。**只有总分相同才比较 12 月 13 日的 Star 数。** 安装成本、团队是否能维护代码、对接真实渠道的限制都可能改变选择。日常接单可先用 Frappe CRM 或 Chatwoot 作人工对照，必要时再引入审批编排。

下表项目名链接到当次核验的仓库提交，右栏标明本题可借用的步骤。试装包和仓库提交分别记录，没有将两者视为同一个版本。

| 排名 | 项目与版本 | 业务 / 协同 / 恢复 / 维护 | 总分 | 适合承接的环节 |
|---:|---|---|---:|---|
| 1 | [LangGraph `288f4046`](https://github.com/langchain-ai/langgraph/tree/288f4046d72b2af31b1c5a9b3b8f5ce6a97ed0db) | 35 / 28 / 20 / 10 | 93 | 在审核节点暂停后重新进入，先保存结果再询问意见，防止重复写入。 |
| 2 | [Agno `e699dd45`](https://github.com/agno-agi/agno/tree/e699dd45f12f5f54b4570b9571e353c45611db53) | 35 / 29 / 18 / 10 | 92 | 把分拣员与拟稿员的权限隔开，审批记录可按请求查询。实跑使用单个分类 Agent。 |
| 3 | [Pydantic AI `a7106931`](https://github.com/pydantic/pydantic-ai/tree/a710693104df41d7b9ba1459b243667735b9641b) | 36 / 28 / 17 / 10 | 91 | 把拒绝、完工和重复设成不可拟稿的状态。仍需独立检查模型的语义判断。 |
| 4 | [Langflow `cd11f712`](https://github.com/langflow-ai/langflow/tree/cd11f71272941a78ba40f7139026988d90a47eaf) | 34 / 28 / 18 / 10 | 90 | 用 Smart Router 单列不确定项，人工选分支，在 Trace Details 查回原始输入。 |
| 5 | [n8n `62f9362f`](https://github.com/n8n-io/n8n/tree/62f9362faa80d5e1bc160641f6c78eebc75050ef) | 35 / 28 / 17 / 7 | 87 | 先 Filter、去重，再 Model Selector，重试前查询原来源 ID。商业托管许可需单核。 |
| 6 | [Google ADK `ca937f76`](https://github.com/google/adk-python/tree/ca937f769cd52d42bbdb5ee87c51d3014f79171b) | 33 / 27 / 17 / 10 | 87 | 将 transfer_to_agent 和询单 ID 写进同一事件记录，跟到审核。 |
| 7 | [Haystack `ec258fcb`](https://github.com/deepset-ai/haystack/tree/ec258fcb9d152cf5cc2fd0e3ce19c053dfd8ec72) | 32 / 27 / 17 / 10 | 86 | 在规则组件后保留管线快照，复用同一批入围记录比较拟稿模型。 |
| 8 | [CrewAI `a3bed5ba`](https://github.com/crewAIInc/crewAI/tree/a3bed5bab0c9905644b5e0bd63b1ab06cf0bb150) | 32 / 27 / 16 / 10 | 85 | Flow 存状态，Crew 配角色，重复 kickoff 前检查完成标记。 |
| 9 | [Sim `e5d924cf`](https://github.com/simstudioai/sim/tree/e5d924cfa697a32cdd27ab006b1923877afa5528) | 32 / 27 / 15 / 10 | 84 | 先接受人工填写，再用 Condition 判断批准或退回。缺键继续待审。 |
| 10 | [OpenAI Agents SDK `f997fdc4`](https://github.com/openai/openai-agents-python/tree/f997fdc44f9a99b6c41d5b75ea59620100144c58) | 31 / 25 / 17 / 10 | 83 | 转交拟稿时裁掉无关历史。恢复审批时要带回 RunState。 |
| 11 | [Dify `1d0521d7`](https://github.com/langgenius/dify/tree/1d0521d7f83938c9dd56d432c3610b37e6970603) | 33 / 26 / 16 / 7 | 82 | Human Input 表单同时展示原话、缺项与草稿，许可附加条件影响部署选择。 |
| 12 | [FulfillOps Agent `61e2896d`](https://github.com/junjiezhang207/fulfillops-agent/tree/61e2896d1166f795274048978a9eecf8053493a4) | 31 / 27 / 17 / 6 | 81 | 把订单异常的人工接管流程借给询单，需改字段且近期维护记录较少。 |
| 13 | [NexusDesk `091c3fa3`](https://github.com/GroundedCoreAI/nexusdesk/tree/091c3fa392785c9744972147fa8d00b664f07c82) | 36 / 19 / 15 / 9 | 79 | 会话与工单一起待审。演示模型为模拟，自动选模待核。 |
| 14 | [Activepieces `04f42031`](https://github.com/activepieces/activepieces/tree/04f4203146560b58566e42e0dc365572a57a9191) | 32 / 20 / 17 / 6 | 75 | 用 From failed step 从失败点重试，别把发布审批当成顾客逐单审批。 |
| 15 | [LangBot `cf1a14ed`](https://github.com/langbot-app/LangBot/tree/cf1a14eddb3e4b19c0a5815d0bc200c5fc31286a) | 31 / 24 / 10 / 10 | 75 | 在 Test run 检查每步来源。接管插件可能推送真实消息，演练不接通。 |
| 16 | [Multi-Agent Enterprise CRM `0dd7c795`](https://github.com/Mrgig7/Multi-Agent-Enterprise-CRM/tree/0dd7c795ac0bb57698241c9481741637751768e8) | 36 / 18 / 16 / 5 | 75 | 在销售评分之前阻止追问明确拒绝者。近期维护证据较少。 |
| 17 | [Twenty `9eaf59b9`](https://github.com/twentyhq/twenty/tree/9eaf59b93b770d999bfb4e65e68791ef22ac349f) | 35 / 17 / 14 / 7 | 73 | 先看联系人是否存在，再建立复核任务。适合台账，模型分配待核。 |
| 18 | [Cherry Studio `1fa4611d`](https://github.com/CherryHQ/cherry-studio/tree/1fa4611dbb5ad63a71de45b3086f9963d8ec29a0) | 26 / 25 / 9 / 9 | 69 | 人工切换本地与远程模型，逐条比较分歧。未证实自动从中断恢复。 |
| 19 | [Frappe CRM `a2b7243f`](https://github.com/frappe/crm/tree/a2b7243f7eb5eb6caf5ece56112fcbd916c6bc61) | 36 / 9 / 11 / 9 | 65 | 用 Lead、Tasks 建立纯人工对照，保留重复项来源和责任人。 |
| 20 | [Chatwoot `f2f360b0`](https://github.com/chatwoot/chatwoot/tree/f2f360b04947dfc5005644cadec5d7f674633f52) | 35 / 10 / 11 / 7 | 63 | 把拟稿放在 Private Note 供值班复核，避免误用公开回复。 |

## 本机做到了哪一步

[试验脚本](../lab/trial.py) 用本地 Ollama 的 `qwen2.5-coder:7b` 逐项分类。基线和三个项目的模型初判都只有 5/6，A05 缺片区却被当成可约。看到错误后，脚本追加“可约记录需匹配东、西、南、北区之一”的样例规则，再次检查，三条试验路径均改为 6/6。该条件只适合这批合成数据。对真实地名会误判，仍需独立样本和服务区域表。

| 路径与日志 | 单次累计耗时 | 做到的事 | 尚未证明 |
|---|---:|---|---|
| [单模型](../lab/runs/baseline.json) | 9.682 秒 | 仅做分类，错 1 条，校验停止 | 完整业务所需时间 |
| [LangGraph 1.3.3](../lab/runs/langgraph.json) | 37.200 秒 | StateGraph 与 InMemorySaver 在同一进程继续，interrupt 与 Command 接受脚本退回 | 进程重启、文件持久化和生产级防重 |
| [Agno 3.3.3](../lab/runs/agno.json) | 34.783 秒 | Agent 本地分类，外层脚本从 JSON 读回分类，交给远程起草 | Team 原生委派、原生审批和断点恢复 |
| [Pydantic AI Slim 2.81.0](../lab/runs/pydantic.json) | 15.417 秒 | Agent 本地分类，外层脚本读回记录，交给远程起草 | 严格输出类型、原生延迟工具和耐久执行 |

前三项是**实测受限**，其他项目按源码或文档判断。每条试验路径给 Codex CLI 的 `gpt-6.2-sol` 传入两条合成询问。脚本在调用前主动抛出一次超时异常，恢复后才调用远程。A05 的退回和替换由固定脚本触发，未测真人修改耗时。记录显示分类、生成各一次，含导入和等待，未对底层网络逐包计数。单次运行不能比较速度、证明原生多智能体协作、跨进程恢复或真实利润。另保留 [qwen3:4b 的失败记录](../lab/runs/qwen3-parse-failure.json)。核验中断语义可参阅 [LangGraph 官方文档](https://docs.langchain.com/oss/python/langgraph/interrupts)，团队能力可参阅 [Agno 官方文档](https://docs.agno.com/teams/overview)。

## 12 月 16 日的复核如何重做

2026 年 12 月 16 日（北京时间），另做中英文主题、仓库及代码检索，复查 13 日的项目和来源。13 日有完整查询记录的热门榜单列在末尾。**下表为 16 日实际执行的补查，未追补成 13 日业务筛选的查询日志。** 各查询均用 GitHub REST API，表内链接打开按相同词检索的动态页面，页面数量可能变化。

13 次仓库查询共取回 251 个条目。按 `owner/repo` 转为小写合并，去掉 21 个重复条目，剩 230 个不同仓库。只检索结果前页，未对每个检索命中项评分。原业务榜有 9 个出现在这些前页，另 11 个按全名定向核对。补核时 20 个仓库均能读取且未标记为 fork 或 archived。逐个读取 [项目记录](./flows.json) 中 104 份固定提交的 GitHub 源文件与文档，在 [快照](./agents20.json) 的 `recheck.fixedFiles` 记录字节数及 SHA-256。成功读取只说明原件可取得。

| 编号 | 查询原文 | 方式 | GitHub 报告命中 | 保留 |
|---:|---|---|---:|---:|
| 1 | [`topic:ai-agents archived:false fork:false`](https://github.com/search?q=topic%3Aai-agents%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 507,912 | 20 |
| 2 | [`topic:workflow-automation archived:false fork:false`](https://github.com/search?q=topic%3Aworkflow-automation%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 11,883 | 20 |
| 3 | [`topic:crm archived:false fork:false`](https://github.com/search?q=topic%3Acrm%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 10,072 | 20 |
| 4 | [`"customer support" "approval" "agent" in:readme archived:false fork:false`](https://github.com/search?q=%22customer%20support%22%20%22approval%22%20%22agent%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 13,610 | 20 |
| 5 | [`"客服" "工单" "转人工" in:readme archived:false fork:false`](https://github.com/search?q=%22%E5%AE%A2%E6%9C%8D%22%20%22%E5%B7%A5%E5%8D%95%22%20%22%E8%BD%AC%E4%BA%BA%E5%B7%A5%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 1,709 | 20 |
| 6 | [`"线索" "审批" "跟进" in:readme archived:false fork:false`](https://github.com/search?q=%22%E7%BA%BF%E7%B4%A2%22%20%22%E5%AE%A1%E6%89%B9%22%20%22%E8%B7%9F%E8%BF%9B%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 713 | 20 |
| 7 | [`"agent" "ollama" "resume" "approval" in:readme archived:false fork:false`](https://github.com/search?q=%22agent%22%20%22ollama%22%20%22resume%22%20%22approval%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 21,131 | 20 |
| 8 | [`topic:multi-agent archived:false fork:false`](https://github.com/search?q=topic%3Amulti-agent%20archived%3Afalse%20fork%3Afalse&type=repositories&s=stars&o=desc) | 仓库 Star 降序 | 28,086 | 20 |
| 9 | [`repo:langchain-ai/langgraph "interrupt" path:libs/langgraph/langgraph`](https://github.com/search?q=repo%3Alangchain-ai%2Flanggraph%20%22interrupt%22%20path%3Alibs%2Flanggraph%2Flanggraph&type=code) | 代码相关度 | 29 | 5 |
| 10 | [`repo:agno-agi/agno "requires_confirmation" language:python`](https://github.com/search?q=repo%3Aagno-agi%2Fagno%20%22requires_confirmation%22%20language%3Apython&type=code) | 代码相关度 | 230 | 5 |
| 11 | [`repo:pydantic/pydantic-ai "DeferredToolRequests" language:python`](https://github.com/search?q=repo%3Apydantic%2Fpydantic-ai%20%22DeferredToolRequests%22%20language%3Apython&type=code) | 代码相关度 | 181 | 5 |
| 12 | [`repo:langbot-app/LangBot "转人工"`](https://github.com/search?q=repo%3Alangbot-app%2FLangBot%20%22%E8%BD%AC%E4%BA%BA%E5%B7%A5%22&type=code) | 代码相关度 | 5 | 5 |
| 13 | [`repo:chatwoot/chatwoot "private_note"`](https://github.com/search?q=repo%3Achatwoot%2Fchatwoot%20%22private_note%22&type=code) | 代码相关度 | 319 | 5 |
| 14 | [`repo:langgenius/dify "human_input" path:api`](https://github.com/search?q=repo%3Alanggenius%2Fdify%20%22human_input%22%20path%3Aapi&type=code) | 代码相关度 | 524 | 5 |
| 15 | [`"lead qualification" "human approval" agent in:readme archived:false fork:false`](https://github.com/search?q=%22lead%20qualification%22%20%22human%20approval%22%20agent%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories) | 仓库相关度 | 841 | 20 |
| 16 | [`"customer support" "human handoff" "ollama" in:readme archived:false fork:false`](https://github.com/search?q=%22customer%20support%22%20%22human%20handoff%22%20%22ollama%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories) | 仓库相关度 | 481 | 20 |
| 17 | [`"预约" "家政" "工单" in:readme archived:false fork:false`](https://github.com/search?q=%22%E9%A2%84%E7%BA%A6%22%20%22%E5%AE%B6%E6%94%BF%22%20%22%E5%B7%A5%E5%8D%95%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories) | 仓库相关度 | 60 | 20 |
| 18 | [`"清洗" "询单" "跟进" in:readme archived:false fork:false`](https://github.com/search?q=%22%E6%B8%85%E6%B4%97%22%20%22%E8%AF%A2%E5%8D%95%22%20%22%E8%B7%9F%E8%BF%9B%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories) | 仓库相关度 | 11 | 11 |
| 19 | [`"fulfillment" "approval" "manual" "agent" in:readme archived:false fork:false`](https://github.com/search?q=%22fulfillment%22%20%22approval%22%20%22manual%22%20%22agent%22%20in%3Areadme%20archived%3Afalse%20fork%3Afalse&type=repositories) | 仓库相关度 | 3,480 | 20 |

6 次代码查询各取前五条文件记录，独立于仓库去重计数。API 的代码索引随默认分支变化，需用固定版本链接复查。搜索页中“清洗”可能指数据清理，“工单”也可能是售后故障。只因字面命中就认定是家政产品会高估适用范围。

| 仓库前页交集 | 原业务榜项目 |
|---|---|
| 按命中查询编号 | Pydantic AI（4），n8n（2），Google ADK（8），Haystack（8），Sim（2），Activepieces（2），Multi-Agent Enterprise CRM（15），Twenty（3），Frappe CRM（3） |
| 前页未出现，单独按全名核对 | LangGraph，Agno，Langflow，CrewAI，OpenAI Agents SDK，Dify，FulfillOps Agent，NexusDesk，LangBot，Cherry Studio，Chatwoot |

复核命令可替换下列查询字段。相关度检索不传排序参数，代码搜索使用 `search/code`。

```sh
gh api -X GET search/repositories -f q='topic:ai-agents archived:false fork:false' -f sort=stars -f order=desc -f per_page=20
gh api -X GET search/code -f q='repo:langbot-app/LangBot "转人工"' -f per_page=5
gh api repos/langchain-ai/langgraph
```

## 12 月 13 日的原始关注度榜单

[GitHub 实时入口](https://github.com/search?q=topic%3Aai-agents+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) · [快照文件提交历史](https://github.com/wulinjun007/local-value-atlas/commits/main/research/agents20.json)

12 月 13 日按 `topic:ai-agents archived:false fork:false` 取 Star 降序前 20，API 返回 488,631 条，未标记结果不完整。12 月 16 日同一查询命中 507,912 条。下表保留 13 日顺序。适用性基于仓库定位初筛，未对这 20 个热门项目全部运行。商业结果和第三方服务额度均未据此确认。

| 原名次 | 仓库 | Star | 在本题中的用途或限制 |
|---:|---|---:|---|
| 1 | [affaan-m/ECC](https://github.com/affaan-m/ECC) | 322,073 | 借鉴任务规范和复测记录，作为研发工具。没有这里的询单业务标签。 |
| 2 | [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) | 294,245 | 参考插件接口，将分类、拟稿拆开。需要另定业务字段与审核人。 |
| 3 | [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | 271,329 | 可用于长期助手的上下文管理。长期记忆不直接充当订单台账。 |
| 4 | [firecrawl/firecrawl](https://github.com/firecrawl/firecrawl) | 219,888 | 适合整理公开服务说明。处理六条既有咨询无需抓取网页。 |
| 5 | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 211,094 | 借鉴克制实现范围的原则。优先用表格验证漏单。 |
| 6 | [Significant-Gravitas/AutoGPT](https://github.com/Significant-Gravitas/AutoGPT) | 188,483 | 可视化编排的备选。要另核特定版本的恢复、成本和授权。 |
| 7 | [stablyai/orca](https://github.com/stablyai/orca) | 178,567 | 用于观察多个客户端的执行分工。接单审批仍需专门状态。 |
| 8 | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | 160,391 | 可查报价说明之间的关系。这批固定记录无需知识图谱。 |
| 9 | [langchain-ai/langchain](https://github.com/langchain-ai/langchain) | 150,727 | 模型与工具接口是候选。业务表单列出同生态的 LangGraph 以突出中断与恢复。 |
| 10 | [garrytan/gstack](https://github.com/garrytan/gstack) | 143,825 | 适合对实现和验收做交叉检查。接单审批要由门店负责。 |
| 11 | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 128,823 | 用于网页设计和窄屏检查。未承担业务分流。 |
| 12 | [browser-use/browser-use](https://github.com/browser-use/browser-use) | 123,344 | 可用于自有演练页回归。真实顾客系统不在试验范围。 |
| 13 | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | 122,745 | 可借鉴跨会话保留上下文。顾客资料不应随意进入持久记忆。 |
| 14 | [paperclipai/paperclip](https://github.com/paperclipai/paperclip) | 121,412 | 适合参考任务归属与团队分工。需要独立验证每条询单的恢复语义。 |
| 15 | [google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | 109,930 | 可作终端模型入口。单个命令行客户端不能单独覆盖整条审批链。 |
| 16 | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 109,234 | 适合把流程和失败分支画清楚。图示不能替代运行记录。 |
| 17 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | 100,919 | 可生成操作说明视频。视频只说明演示过程。 |
| 18 | [Ebony-Vinyl/dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model) | 97,829 | 模型入口备选。服务来源、可用额度和数据边界待核，未采用。 |
| 19 | [infiniflow/ragflow](https://github.com/infiniflow/ragflow) | 95,489 | 可在服务范围很复杂时检索门店手册。六条样例没有检索需求。 |
| 20 | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute) | 93,790 | 可借鉴模型路由与回退。仍需自己处理订单去重和审批。 |
