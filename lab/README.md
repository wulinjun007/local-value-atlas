# 六条咨询的本机工作台

在仓库根目录运行以下命令，用浏览器打开 [本机工作台](http://127.0.0.1:8768/)。按 Control+C 关闭页面服务。已启动的任务可能仍在执行，先查看结果再决定是否重试。

```sh
python3 lab/desk.py
```

**仅浏览示例**使用 Python 标准库。可以读六条[合成咨询](sample.json)、查看分类、切换 5 份记录、对照 A05 初稿、退回编辑并保存审核副本。刷新后用相同浏览器和网址读回副本。“还原记录”删除当前浏览器内的副本。原始日志保持不变。不要粘贴真实客户资料。GitHub Pages 只能展示静态演练和录屏，不能调用你的本机模型。

## 运行新的试验

实际试验使用 Python 3.12、已在本机运行的 Ollama 及已下载的 `qwen2.5-coder:7b`。若要启用远程起草，另需已登录的 Codex CLI。安装依赖会访问软件源。关闭之前的工作台，再从仓库根目录运行以下命令。

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r lab/requirements.txt
ollama list
.venv/bin/python lab/desk.py
```

1. 先选 LangGraph、Agno 或 Pydantic AI。默认分类和起草都送至本机 Ollama。服务只接受原样本的固定摘要，禁止自定义提示词、输入文件和命令参数。
2. 若切换为“本机分类，远程起草”，需逐次确认。通过检查后，脚本会把 A01、A05 两条合成记录交给当前账户的 Codex CLI 起草，可能消耗账户额度。请勿把该选项用于真实客户。模型名以本次日志为准。
3. 点击“开始试跑”。工作台逐秒读回已写入的步骤，限制一次发起一项任务。启动请求使用一次性票据，刷新只查看结果。超时或失败先检查已有日志，不会自动重新提交整个任务。
4. 看到两条待审草稿后，核对是否仍需确认档期、是否只询问服务片区。退回、编辑和保存仅影响浏览器副本，没有客户发送接口。

本机工作台绑定 `127.0.0.1:8768`，不可代理到公网。新运行的日志在 `~/.local/share/local-value-atlas/trials/`，重启后可读回。工作台只读取已写入的运行结果，不能从任意中断处恢复进程。

也可绕过界面从仓库根目录按需运行单条命令。每次指定空输出目录。基线若与预设标签不符会以错误退出，检查对应 JSON。只有主动添加 `--remote` 才会把两条记录交给远程起草。

```sh
.venv/bin/python lab/trial.py baseline --out "$(mktemp -d)"
.venv/bin/python lab/trial.py langgraph --out "$(mktemp -d)"
.venv/bin/python lab/trial.py agno --out "$(mktemp -d)"
.venv/bin/python lab/trial.py pydantic --out "$(mktemp -d)"
```

## 怎么解读已有记录

[基线](runs/baseline.json)只做分类，错把 A05 判作可约。[LangGraph](runs/langgraph.json)、[Agno](runs/agno.json) 和 [Pydantic AI](runs/pydantic.json) 的原始模型都错了同一条。事后加入检查“东西南北区”的样例规则才纠正过来。另保留了 [Qwen3 解析失败记录](runs/qwen3-parse-failure.json)。

- 三次框架试跑均采用本机分类、远程起草的固定分工。各一次运行的时长包含导入、排队和调用，不能当作速度排名。没有进行真实客户实验、真人编辑计时或利润验证。
- 按脚本注入的超时发生在提交起草请求前。LangGraph 通过进程内检查点和审核中断继续，Agno 与 Pydantic AI 由外层脚本重读文件。真实网络请求发出后响应丢失、跨进程恢复、框架原生多智能体自治都未验证。
- 运行记录中的退回是脚本预设的 A05 修订。页面上的人工编辑独立保存，不会触发模型。试验不包含顾客外发、生产接入或用户隐私验证。
