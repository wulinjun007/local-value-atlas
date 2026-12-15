# 实益 · Local Value Atlas

面向中国二三线城市的商业机会研究网站。围绕本地门店、小微企业与个人，连接具体服务、GitHub工具、全球一手原件、收益核算与试单准备。

[打开已部署的网站](https://wulinjun007.github.io/local-value-atlas/)

## 从哪里开始

- [工作流实测](https://wulinjun007.github.io/local-value-atlas/workbench.html)可以逐步播放正常、超时、退回三种情况，并查看 20 个项目的版本、证据、界面出处和试跑任务。
- [走访手册](https://wulinjun007.github.io/local-value-atlas/guide.html)包含重写后的需求、四种决策角色、七个取舍问题和可选的风险与思考检查表。
- [本机工作台](lab/README.md)可查看示例日志、退回编辑和复现实验。GitHub Pages 不会调用模型。先看 [基线](lab/runs/baseline.json) 为什么把缺片区的 A05 错判为可以预约。
- [检索与四项评分](research/flow-search.md) · [设计系统 50 个样本](research/design50.md) · [新版验证](qa/release.md)

## 使用

公开站点使用静态 HTML、CSS 与 JavaScript。请通过 HTTP 预览，页面会读取同目录的研究数据。试验脚本与本机客户端独立运行。

```sh
python3 -m http.server 8784 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8784/`。GitHub Pages 设置为 `main` 分支、根目录部署即可。所有资源均用相对路径，适用于项目子路径。

## 内容与功能

- 13个机会：门店4类、企业4类、个人5类；可筛选、搜索、比较最多3项并查看完整交付与证据条件。
- 2026-12-13重新检索GitHub CRM领域Star降序前20，并深读4项、补充4项；8项精选均注明许可和适用边界。
- 10项全球一手原件：方法、研究、厂商功能与公共商务网络分别标记，保留可迁移做法和外推限制。
- 经营服务测算：客户增量经营收益、服务方扣劳动成本后收益和盈亏平衡。
- 个人接单测算：净收入、实际时薪、相对目标劳动计价的余量。
- 试单清单：当前浏览器本机保存、恢复、清除，Markdown下载；测算CSV与研究JSON下载。
- 桌面、平板与手机布局、原生对话框、键盘焦点与减少动效偏好。

## 证据边界

场景和排序是分析建议；没有本地商家访谈、付费试单或利润验证。经营工具没有接入商户。三款工作流的受限实测仅使用合成记录，不能证明增利。计算器默认值是假设示例，税费与未填成本另计，不是收入预测或法定会计净利润。

GitHub Star只是关注度，许可证按原始文件与使用方式另核。n8n为Sustainable Use License；Dify包含额外许可条件；部分项目含商业许可的企业功能。本站不复制第三方项目代码。

原始资料见 `research/`。第三方README/许可证全文快照仅作本地审阅，不提交发布。全球研究并非中国二三线城市的效果证明。

## 数据与隐私

无账号、无分析统计、无第三方脚本或字体。计划只使用当前站点的 `localStorage`，不发送到服务器。测算与下载在浏览器本地生成；网站不读取商家账户或真实交易数据。用户主动打开外部来源后适用该来源网站的数据处理方式。

## 检查

```sh
node --check app.js
node --test qa/math.test.cjs
python3 scripts/sync-data.py --check
```

更新research中的机会、项目或全球原件JSON后，运行 `python3 scripts/sync-data.py` 同步页面数据和可直接下载的research-index.json。运行网站本身无需此步骤或Python环境。

其他内容、浏览器交互及部署验收见 `qa/验收记录.md`。封面为 AI 生成的场景配图，界面与 SVG 插画原创，设计语言参考Apple公开官网，不使用Apple商标，亦无隶属关系。
