# 哪些设计做法适合实益

读者只要能从一条询单里看出下一步，知道谁决定、花多少钱、失败后还能拿回什么，这页就有用。先读设计取舍，复核项目时再看后面的仓库清单。

## 五轮评审问题

下表是改版的评审依据。是否落实以实际页面及项目验收记录为准。没有邀请目标读者盲测，无法把「看起来像人工设计」写成已证实的用户评价。

|轮次|从旧版发现的具体问题|本轮应检查什么|原始参照|
|---|---|---|---|
|1 文案与主线|旧标题「让好生意，有据可循」看不出能解决哪件事。|遮住站名，仅凭标题、主图和按钮，能否说出谁有问题、要做什么、第一步点哪儿？样例必须标明是合成记录。|[Taste Skill 的门店案例与设计步骤](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/README.md)、[Impeccable 的 clarify、distill、critique 和 audit](https://github.com/pbakaus/impeccable/blob/6a5c946804d4429fbc04662917b5f1d1cd276be9/README.md)|
|2 图片与证据|旧版微缩城市能说明场景，看不出漏单怎么发生。|让图片交代行业和工作环境，流程图解释来源编号、等待、退回与复核。视频停在第一帧或未加载时，正文仍能讲清结果。|[Scroll Craft 的 Glaido、Herkules Advisory 等案例说明](https://github.com/nateherkai/scroll-craft/blob/75d81f74e83692add18cd7a8a8e078b8a887a579/plugins/nateherk-design/skills/scroll-craft/references/approved-collection.md)、[Oil UI 的不同首屏方案与复审流程](https://github.com/oil-oil/oil-ui/blob/6abfc516d622e4f81ffb1a894cd004e70fc1f2ec/README.zh-CN.md)|
|3 阅读与比较|机会、工具、研究原件都逐条铺开，新增榜单后读者容易迷路。|比较区先给可比字段，长证据按需打开。单项能追到原件，区分实测、作者说明和推测。窄屏不让整页被表格撑宽。|[IBM Carbon 表格变体和示例](https://carbondesignsystem.com/components/data-table/usage/)、[DataTable 源码](https://github.com/carbon-design-system/carbon/blob/12aca42f07552e103fb8923144773aeadcf937bd/packages/react/src/components/DataTable/DataTable.tsx)|
|4 状态与动效|旧版已有减少动效样式，新增视频和演示的定时逻辑需要单独检查。|演示平时静止，用户能主动逐步核对。切换超时或退回后不能残留旧路径的高亮。取消动效仍能读到当前步骤、保留内容和下一步。|[Apple 动效规范](https://developer.apple.com/design/human-interface-guidelines/motion)、[Motion 减少动效示例](https://motion.dev/docs/react-use-reduced-motion)、[Motion 项目](https://github.com/motiondivision/motion/tree/e8b778f696cc243e930c4030bce1367a9849ed44)|
|5 读回与复测|从榜单跳入详情再返回，容易找不到原先的位置。旧版卡片还存在蓝色小字对比度不足。|用键盘进入、退出详情，检查焦点回到原入口或明确的下一步。核对正文颜色、手机换行、数字与单位、空结果和恢复操作。|[Base UI 弹窗源码](https://github.com/mui/base-ui/blob/19b7d18e0f9c7eade1a13db9e14c1a0ac218af6d/packages/react/src/dialog/popup/DialogPopup.tsx)、[W3C 弹窗键盘交互](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[WCAG 2.2 文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)|

## 具体取舍

- **首屏要能认出服务。** Taste Skill 先辨别场所、服务和软件，再选画面。它的咖啡店案例用店面插画建立场景。我们可以让家政清洗、报价单或工作台成为辨识线索。若把文案换成任何一家咨询公司还能成立，就回到订单里找具体动作。只借选题方法，不采用随机配色和外部字体。
- **内容区应当安静。** [Apple Design Skill 的网页指引](https://github.com/dickwu/apple-design-skill/blob/244c4464ceac61de5aedbf5e406fe4734bade999/references/web-build.md)及其[示例界面源码](https://github.com/dickwu/apple-design-skill/blob/244c4464ceac61de5aedbf5e406fe4734bade999/assets/exemplo.html)把导航材质、正文和分段选择区分开来。建议保留系统中文字体，轻透材质限于导航，亏损和退回明确写出原因。该仓库属于社区项目，Apple 官方动效原文单列在上表。
- **媒体要有独立用途。** Scroll Craft 逐个检查开场、中段和收尾，Glaido 通过切换目标改变示例，Herkules Advisory 让服务内容落到下载文件。实益的分支可以围绕同一批记录切换，结尾交还一份有来源编号的待审清单。手机只需显示能说明该步的核心画面，省去沉浸滚动、视差和自动循环。
- **列表和详情分工。** Carbon 的展开行适合补充说明，独立页面更适合长流程。榜单需要同列比较分值，详情再放模型运行位置、数据位置和证据。Base UI 的 `initialFocus` 和 `finalFocus` 分开控制进出焦点。[多入口弹窗示例](https://base-ui.com/react/components/dialog)对应这里的多条机会共用一处详情。保留浏览器原生对话框即可，逐个检验入口。
- **设计审阅与程序检查独立。** Oil UI 的多方向方案和桌面、手机复查有助于发现重复构图，Impeccable 的 `critique` 与 `audit` 适合区分阅读取舍与技术错误。[shadcn lint 的按钮示例](https://github.com/shadcn-ui/lint/blob/529de36e185297a46ed5ef7049eb2965272d102e/README.md)在报错时给出可用替代项。比如将「小字对比不足」细化为下一段的可核对色值。未安装这些项目，也没有运行其自动审美评分。

### 可直接复算的一处差异

[旧版样式](https://github.com/wulinjun007/local-value-atlas/blob/d6025214fedc7b29abfa4ae7bd5c32ffa5a170a0/styles.css)中，机会卡片用 `#f5f5f7`，普通 16px 链接用 `#0071e3`。按 WCAG 相对亮度，亮色亮度加 0.05，再除以暗色亮度加 0.05，得到 **4.313∶1**。普通正文参考下限为 **4.5∶1**。改用已有的 `#0061c3` 可得 **5.514∶1**。原蓝底配白字为 **4.697∶1**，按钮可以保留原色。这是指定不透明色对的计算，不能据此断定整站通过无障碍审核。

## GitHub 检索快照

2026 年 12 月 13 日，按北京时间记录。使用 GitHub 的 [公开搜索 API](https://api.github.com/search/repositories?q=topic%3Adesign-system+archived%3Afalse+fork%3Afalse&sort=stars&order=desc&per_page=50) 检索 `topic:design-system archived:false fork:false`，按 Star 从高到低取第一页 50 个。返回 10,597 个候选，`incomplete_results=false`。[打开动态原榜](https://github.com/search?q=topic%3Adesign-system+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) · [下载字段快照](./design50.json)

保留搜索原序和误命中项。第 1、49 项研究系统架构，与界面设计关系较远。Star 只记录公开关注量。表中版本链接对应同次调研中随后读取的默认分支提交，未按稳定版筛选。适用性来自项目描述及文档初筛，重点项目的源码、文档或案例见上文。两项额外参照 Impeccable、Motion 单列在 JSON 的 `supplementary` 中，不参与排序。许可证字段来自 API，不能据此直接决定素材再发布或商业使用权限。

|序号|仓库|Star|文档快照|可借鉴的部分|本项目取舍|
|---:|---|---:|---|---|---|
|1|[donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer)|380,239|[ae9bbd7](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md)|大型系统架构面试资料|排除。无法支持视觉或组件选择|
|2|[VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)|139,871|[f263c87](https://github.com/VoltAgent/awesome-design-md/blob/f263c872e7ca1d41581cfee762df0017ce9018cc/README.md)|品牌设计描述的组织方式|只用来梳理本项目的色彩与排版规则，不套用他人品牌|
|3|[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)|128,823|[952435f](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/README.md)|按行业选择首屏构图，浏览器复查|重点参考门店案例，避免与经营无关的炫技|
|4|[mui/material-ui](https://github.com/mui/material-ui)|99,484|[80a244c](https://github.com/mui/material-ui/blob/80a244c2b8961d996240b64d9c846ac48b2a3839/README.md)|Material 组件的表单状态|参考错误态和反馈，不整套移植 Material 视觉|
|5|[saadeghi/daisyui](https://github.com/saadeghi/daisyui)|43,192|[6b54204](https://github.com/saadeghi/daisyui/blob/6b542047b900ec4c5a864c8397afc7486883b8be/README.md)|Tailwind 组件主题|借按钮与输入框的语义分层，跳过框架|
|6|[chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui)|40,796|[293136e](https://github.com/chakra-ui/chakra-ui/blob/293136e2a890547e88bb65cf7b3edac71842dd07/README.md)|React 组件的可访问性|对照禁用、焦点和辅助说明，沿用原生控件|
|7|[onlook-dev/onlook](https://github.com/onlook-dev/onlook)|28,301|[c747f1f](https://github.com/onlook-dev/onlook/blob/c747f1fd328316871fbf673b58f7ff3989c87869/README.md)|面向设计师的本地编辑|后续协作可选，静态站无需引入编辑器|
|8|[gztchan/awesome-design](https://github.com/gztchan/awesome-design)|17,899|[89f8111](https://github.com/gztchan/awesome-design/blob/89f81119a482c9c49c399c481a78ff6d82fd974c/README.md)|界面设计资源目录|仅作线索，结论回到作者原件|
|9|[stenciljs/core](https://github.com/stenciljs/core)|13,168|[35281ca](https://github.com/stenciljs/core/blob/35281ca4c9fe6aa5341cfe2f6792d0f4e8d00d8a/readme.md)|跨框架 Web Components 编译器|复用规模有限，暂缓引入编译步骤|
|10|[primer/css](https://github.com/primer/css)|13,068|[267137c](https://github.com/primer/css/blob/267137cfb1b574abeab0b3d151ca70588640c0b5/README.md)|Primer 的 CSS 布局与状态|仅参考间距和反馈，README 标注维护模式|
|11|[markmead/hyperui](https://github.com/markmead/hyperui)|12,294|[01d8d6d](https://github.com/markmead/hyperui/blob/01d8d6d95a86c2a854d1cec2818bdfd5890b2380/README.md)|营销与电商组件示例|比较搜索与列表的排列，舍弃整套落地页|
|12|[jdan/98.css](https://github.com/jdan/98.css)|11,670|[b1d7a90](https://github.com/jdan/98.css/blob/b1d7a907371bbe523d6f64e3af97f714fdbd6d6a/README.md)|复古 Windows 交互外观|排除。风格会分散对询单的注意力|
|13|[mui/base-ui](https://github.com/mui/base-ui)|11,629|[19b7d18](https://github.com/mui/base-ui/blob/19b7d18e0f9c7eade1a13db9e14c1a0ac218af6d/README.md)|无样式弹窗的初始及退出焦点|重点参考。用原生 dialog 复测不同入口|
|14|[material-components/material-web](https://github.com/material-components/material-web)|11,537|[cb209f3](https://github.com/material-components/material-web/blob/cb209f390b93fbcdcf00935d061255b6796ad1a7/README.md)|Material Web 原生组件|比较开关语义，保留系统表单|
|15|[DouyinFE/semi-design](https://github.com/DouyinFE/semi-design)|10,714|[7db3052](https://github.com/DouyinFE/semi-design/blob/7db305200a2b0fd2b20f0559819f2fa55631e2ba/README.md)|中文场景的组件与设计变量|提炼中文表单和提示层级，不引入 React|
|16|[akveo/react-native-ui-kitten](https://github.com/akveo/react-native-ui-kitten)|10,670|[e73dce6](https://github.com/akveo/react-native-ui-kitten/blob/e73dce62f946e39c946ba4006dbd6c082d393161/README.md)|跨端主题和原生控件|仅参考字号适配，运行环境不同|
|17|[carbon-design-system/carbon](https://github.com/carbon-design-system/carbon)|9,691|[12aca42](https://github.com/carbon-design-system/carbon/blob/12aca42f07552e103fb8923144773aeadcf937bd/README.md)|表格展开、选择、筛选|重点参考。把四项分数与长证据分层|
|18|[themesberg/flowbite](https://github.com/themesberg/flowbite)|9,415|[86ac513](https://github.com/themesberg/flowbite/blob/86ac513fc4a7d11926692f13cad82dc68d4b90b9/README.md)|Tailwind 的下拉与导航|参考手机菜单收合，避开叠层过多|
|19|[nuejs/nue](https://github.com/nuejs/nue)|8,799|[eb1dead](https://github.com/nuejs/nue/blob/eb1dead5322734c7bd5514ffb564a168af0645a8/README.md)|现代网站框架|已有静态部署，保持轻量构建|
|20|[grommet/grommet](https://github.com/grommet/grommet)|8,350|[7d3e2c9](https://github.com/grommet/grommet/blob/7d3e2c990fdb24eaaa0b6400e55bde8591a2d343/README.md)|响应式基础控件|检查控件换行与阅读顺序，舍弃整套主题|
|21|[dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)|8,032|[244c446](https://github.com/dickwu/apple-design-skill/blob/244c4464ceac61de5aedbf5e406fe4734bade999/README.md)|基于 Apple HIG 的社区审查|对照网页示例，关键规则回到 Apple 原文|
|22|[rebassjs/rebass](https://github.com/rebassjs/rebass)|7,896|[31726a0](https://github.com/rebassjs/rebass/blob/31726a00fc81371b5cde9eb35fd01cabc5a21a58/README.md)|可组合的 React 样式原语|只复用有限的间距与字号层级|
|23|[react95-io/React95](https://github.com/react95-io/React95)|7,310|[871d533](https://github.com/react95-io/React95/blob/871d5335daebdda1469f66f81266523f4191a595/README.md)|Windows 95 复古控件|排除。与现代移动阅读目标不符|
|24|[unovue/reka-ui](https://github.com/unovue/reka-ui)|7,005|[cd80fa2](https://github.com/unovue/reka-ui/blob/cd80fa2cce08164deaabf4779f9be163dce2397f/README.md)|无样式 Vue 交互控件|借键盘切换检查项，跳过运行时|
|25|[elastic/eui](https://github.com/elastic/eui)|6,389|[9524f19](https://github.com/elastic/eui/blob/9524f197fb1cf1def1bbe6ddb4bfa66d136a8f18/README.md)|数据密集型工具界面|参考检索无结果和批量操作反馈，避免工作台铺满首页|
|26|[nateherkai/scroll-craft](https://github.com/nateherkai/scroll-craft)|6,324|[75d81f7](https://github.com/nateherkai/scroll-craft/blob/75d81f74e83692add18cd7a8a8e078b8a887a579/README.md)|滚动场景的首尾状态和回退|重点参考。路径有中间帧，手机可跳过动效|
|27|[chakra-ui/panda](https://github.com/chakra-ui/panda)|6,273|[2774400](https://github.com/chakra-ui/panda/blob/2774400aad1713ffd961870b5b6f3a2377df9ecf/README.md)|类型化样式工具|借语义变量，跳过生成器|
|28|[Appllama/appllama-skills](https://github.com/Appllama/appllama-skills)|6,105|[7682d2c](https://github.com/Appllama/appllama-skills/blob/7682d2c38224e35366029dfac57e22d64d17f9f8/README.md)|移动产品页面模式|仅比较首屏任务入口，无需订阅引导|
|29|[skeletonlabs/skeleton](https://github.com/skeletonlabs/skeleton)|6,100|[61e36f2](https://github.com/skeletonlabs/skeleton/blob/61e36f2a9d05f948fd8a1b3b708d7734d5440336/README.md)|自适应主题|参考断点层级，限制装饰色|
|30|[basscss/basscss](https://github.com/basscss/basscss)|5,895|[8104041](https://github.com/basscss/basscss/blob/81040418e53918d6c95f9ee69df70b0636b93814/README.md)|低层 CSS 工具|压缩近似间距，维持原 CSS 组织|
|31|[arco-design/arco-design](https://github.com/arco-design/arco-design)|5,789|[ad263bd](https://github.com/arco-design/arco-design/blob/ad263bd20b441e09a13e8221a45c29d86a194d75/README.md)|中文表单和数据组件|对照数字、单位、错误说明的位置|
|32|[chakra-ui/ark](https://github.com/chakra-ui/ark)|5,510|[8ba3f39](https://github.com/chakra-ui/ark/blob/8ba3f39d38cc5dfcd9b0b7c0f0135911d0e8e215/README.md)|无样式跨框架交互|借状态与外观分离，限制演示非法跳步|
|33|[system-ui/theme-ui](https://github.com/system-ui/theme-ui)|5,411|[bc87592](https://github.com/system-ui/theme-ui/blob/bc87592449bdd43312b363753c077dcd8cb05b30/README.md)|约束式主题配置|按角色归并字号，减少临时特例|
|34|[gluestack/gluestack-ui](https://github.com/gluestack/gluestack-ui)|5,388|[aac957f](https://github.com/gluestack/gluestack-ui/blob/aac957f8891e06388a1c7a73ae56041870e1a297/README.md)|跨端组件与样式片段|手机触控区可参考，跳过依赖链|
|35|[Manavarya09/design-extract](https://github.com/Manavarya09/design-extract)|5,318|[a6e4414](https://github.com/Manavarya09/design-extract/blob/a6e441460743aa0db478f01363b2c6876bbd761e/README.md)|设计变量提取与样式检查|可检查自有 CSS 重复项，不提取他人资产|
|36|[VoltAgent/awesome-claude-design](https://github.com/VoltAgent/awesome-claude-design)|4,849|[8f746b5](https://github.com/VoltAgent/awesome-claude-design/blob/8f746b5bbb69cc7544fa850c126a71f754091951/README.md)|预制设计说明集|只比较描述维度，防止整页模板套用|
|37|[alibaba-fusion/next](https://github.com/alibaba-fusion/next)|4,680|[d5582ba](https://github.com/alibaba-fusion/next/blob/d5582ba6e5a70978bd5b90cb77d9420a333df788/README.md)|企业后台组件|对照字段分组，首页保留业务叙事|
|38|[oil-oil/oil-ui](https://github.com/oil-oil/oil-ui)|4,575|[6abfc51](https://github.com/oil-oil/oil-ui/blob/6abfc516d622e4f81ffb1a894cd004e70fc1f2ec/README.md)|同题多方案与真实浏览器复查|重点参考。分开看桌面与窄屏，不引用作者自评分|
|39|[pinterest/gestalt](https://github.com/pinterest/gestalt)|4,388|[7c1f32c](https://github.com/pinterest/gestalt/blob/7c1f32cb621ac75edfad1d549c0306348bcc64ec/README.md)|Pinterest 的界面语言|原仓库 README 已标弃用，排除新依赖|
|40|[dembrandt/dembrandt](https://github.com/dembrandt/dembrandt)|4,186|[b289df3](https://github.com/dembrandt/dembrandt/blob/b289df372c0192ea20b72aed9c2b2033c1603089/README.md)|网站样式提取与一致性|仅借检查思路，不抓取品牌素材|
|41|[bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills)|4,035|[f631a09](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/README.md)|设计技能索引|去重后回到相应原项目取证|
|42|[sakofchit/system.css](https://github.com/sakofchit/system.css)|3,955|[c95b954](https://github.com/sakofchit/system.css/blob/c95b95428021361eaa411ccb08fa3b1050cc606d/README.md)|早期 Apple 系统的复古外观|排除。与当前 Apple 动效和阅读体验不符|
|43|[primer/react](https://github.com/primer/react)|3,954|[345948f](https://github.com/primer/react/blob/345948f1e56c2292e15a545b778a1e7cc8337083/README.md)|GitHub 的 React 组件|参考源码入口、键盘与次级操作布局|
|44|[youneslaaroussi/ui-buttons](https://github.com/youneslaaroussi/ui-buttons)|3,879|[0d0f18f](https://github.com/youneslaaroussi/ui-buttons/blob/0d0f18ff90cc1e5ea4cbca16ca024bd538cddd6b/README.md)|按钮视觉样式集合|只保留可辨的主次操作，避免样式堆积|
|45|[shadcn-ui/lint](https://github.com/shadcn-ui/lint)|3,853|[529de36](https://github.com/shadcn-ui/lint/blob/529de36e185297a46ed5ef7049eb2965272d102e/README.md)|组件规则和可执行修正建议|将间距、对比度问题写成能复核的具体规则|
|46|[React95/React95](https://github.com/React95/React95)|3,851|[3463324](https://github.com/React95/React95/blob/34633249cba8f7c5597371686dabc81e3d02fff3/README.md)|另一套 Win95 组件|排除。保留搜索命中以免混淆同名仓库|
|47|[heroui-inc/heroui-native](https://github.com/heroui-inc/heroui-native)|3,735|[13a4530](https://github.com/heroui-inc/heroui-native/blob/13a45304e1996711ab0dc15f700d24d2027a5b6a/README.md)|移动原生控件|只检查触控便利性和大字号下可读性|
|48|[Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills)|3,690|[42241ae](https://github.com/Owl-Listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/README.md)|设计研究与交付清单|用阶段检查保证证据可追溯，避免导入整套技能|
|49|[puncsky/system-design-and-architecture](https://github.com/puncsky/system-design-and-architecture)|3,660|[64affe2](https://github.com/puncsky/system-design-and-architecture/blob/64affe26e180be392df24acd56d10bc0805778ea/README.md)|系统架构学习材料|排除。仅在独立性能研究中可能有帮助|
|50|[plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills)|3,307|[d0ee2fa](https://github.com/plugin87/ux-ui-agent-skills/blob/d0ee2fa38edea5eba0b3d3a4a43f6b7e9ab923a6/README.md)|界面规范与自动检查|参考可重复测试的写法，作者声明不等于本网站测评|
