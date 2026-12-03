# Low-Altitude Paper Reader v2 · 低空论文阅读助手

面向低空航空、无人机物流、空域运行、城市风场和规划优化研究的中文 Agent Skill，源自 ChatGPT 项目「低空文章reader」的论文阅读指令。上传新论文时，先判断类型、提取基本信息并完整中译 Abstract，再按「研究什么 → 问题从哪来 → 难点是什么 → 怎么解决 → 新在哪里」精读，最后评价结论的可信度与适用范围。

这套 Skill 以低空研究为默认场景，也可用于其他领域的文献阅读。可以沿用摘要中译、五问精读和批判性评价的框架，并按学科特点和阅读目的调整方法解读、证据标准和评价重点。读者可在提问时说明自己的需求，也可修改 [SKILL.md](skills/low-altitude-paper-reader/SKILL.md) 中的领域描述和分析要点，形成适合自己的长期阅读流程。

读到一张看不懂的图表，可以直接追问分组逻辑、数据来源、文件格式或软件要求。读完可以要一句可粘贴到文献管理器的创新备注。复现评估和研究延伸按需启用，日常阅读直接在聊天中完成。

## 安装和使用

### Codex

1. 下载或克隆本仓库，将 [`skills/low-altitude-paper-reader/`](skills/low-altitude-paper-reader) 整个目录复制到目标项目的 `.agents/skills/` 下。安装后的入口应位于 `.agents/skills/low-altitude-paper-reader/SKILL.md`。
2. 如需跨项目使用，将同一个目录放在用户目录的 `.agents/skills/` 下，Windows 上对应 `%USERPROFILE%\.agents\skills\`。从 v1 升级时，在原安装位置用 v2 目录替换同名 Skill，再打开目标项目。技能列表未刷新时，可重启 Codex。
3. 附上论文 PDF，或提供 Codex 可读取的本地路径、论文链接或 DOI。输入下面的提示词，也可以在技能选择器中选「低空论文阅读助手」。

```text
$low-altitude-paper-reader 请精读这篇论文。先完整翻译 Abstract，再用中文分析研究问题、背景、难点、方法和创新，最后做批判性评价。
```

Skill 本身是文档，无需安装依赖。读取 PDF、截图和网页取决于当前客户端可用的工具。 [Codex Skill 文档](https://learn.chatgpt.com/docs/build-skills)

### ChatGPT 项目

如果沿用 ChatGPT 项目自定义指令的工作方式，把 [`SKILL.md`](skills/low-altitude-paper-reader/SKILL.md) 的正文（第二条 `---` 以下）粘贴到项目指令。经常评估复现或研究延伸时，可以把清单也添加为项目资料。上传论文后用自然语言提问即可，例如「请精读这篇论文，先完整中译摘要」。

## 使用示例 · GeoWind2Plan

示例取自「低空文章reader」项目中的「GeoWind2Plan」阅读过程。首轮精读根据公开论文补写为节选，后续提问取自真实对话，有少量文字整理，示范回答已按论文和数据卡重新核对。示例使用的是 2026 年 11 月 7 日的 arXiv v2。 [论文版本记录](https://arxiv.org/abs/2609.36056v2)

### 首轮精读

> 请用 `$low-altitude-paper-reader` 精读 GeoWind2Plan，并指出节能结果是在什么条件下得到的。

**类型与基本信息。** Shaoxiang Qin 等人，2026，arXiv 预印本 *GeoWind2Plan: Mission-Time 3D Urban Wind Prediction for Energy-Efficient UAV Planning*。属于以方法为主的研究型论文，因为作者提出预测与规划框架，并用留出区域的 CFD 仿真实验比较多种规划风场。提炼关键词为城市三维风场、傅里叶神经算子（FNO）、无人机轨迹规划、能耗。 [论文首页与 §3.1](https://arxiv.org/html/2609.36056v2)

**Abstract 摘译。** 「在城市低空飞行中，建筑物会改变背景风，使其形成随空间变化的三维气流。」README 仅展示摘要开头，完整精读会在结构梳理前给出摘要全文的中译。 [原文 Abstract](https://arxiv.org/html/2609.36056v2)

**结构。** §1 提出问题，§2 依次介绍局部风场预测、无人机能耗模型与轨迹优化，§3 汇报实验，§4 总结。附录 A 讨论局限，附录 C 回顾相关工作，附录 E 交代 CFD 数据与模型训练。 [论文目录与附录](https://arxiv.org/html/2609.36056v2)

| 精读问题 | 输出节选 |
| --- | --- |
| 研究什么？ | 能否仅凭建筑几何、背景风和起终点，在任务准备时间内估计局部三维风场，并据此降低无人机飞行能耗？ |
| 问题从哪来？ | 建筑扰流会改变沿途的相对风速，最短航线也可能耗能较高。高保真计算流体力学（CFD）仿真耗时，临近任务时难以为每次来流求解。见 §1。 |
| 难点是什么？ | 要同时处理未见建筑布局与不同来流条件，在有限时间内获取对规划有用的风场，并满足飞行与避障约束。见 §2.2–2.4。 |
| 怎么解决？ | 把建筑几何旋转到参考风向，借助 FNO 推断并拼接航廊附近的风场块，再按背景风速缩放、旋回城市坐标。将预测风场带入能耗模型，联合优化三维路径和速度。见图 1、§2。 |
| 新在哪里？ | 把适应来流条件的局部三维预测接入任务级规划，并在统一 CFD 评价环境下检验下游能耗。以表 1 的 A 区、来流 4 m/s、逆风任务为例，平均单位距离能耗从不考虑风的 15.4 降至 14.0 Wh/km，CFD 风场规划参考为 13.7 Wh/km。见 §3.1–3.2、表 1。 |

**批判性评价。** 值得借鉴的是，各方案采用相同的任务、能耗模型和优化器，只改变规划时使用的风场，并统一在 CFD 风场下评估。表 1 支持所测仿真工况下的相对节能判断。作者使用时均风场，并假设任务期间背景风恒定，因此阵风、随时间变化的来流及真实飞行的能耗收益仍待检验。可以加做时变风场对照，并用实飞功率和风速记录检验结论。 [原文 §3.1–3.2、附录 A](https://arxiv.org/html/2609.36056v2)

### 追问表格分组

> 这个具体为什么这么分，不同区域的意义是什么？

这里按城市街区划分。23 个训练街区提供建筑几何和对应 CFD 风场，3 个验证街区只用于早停，7 个街区未参与训练，论文的主要轨迹评估选用了其中 A–E 五个。这样可以检查模型能否处理新的建筑布局。表 7 中香港既有训练街区也有未见街区，因此这里检验的是街区级泛化，按整座城市留出的泛化需要另外设计实验。附录 E 给出了各组用途，具体比例的选择理由仍未交代。 [原文 §3.1、附录 E 表 7](https://arxiv.org/html/2609.36056v2)

### 追问样本从哪来

> 这些城市区域的 block 数量是不是根据开源仿真数据范围来的？

这项实验使用 CityFFD-UrbanMicroclimate 已收录的 33 个街区，来自 11 个城市。前序工作介绍了这批数值仿真数据，GeoWind2Plan 在已有街区基础上划分训练、早停和留出评估。若要追究某座城市为什么恰好有这么多块，需要回查前序研究的选样说明。复现本论文的区域划分时，以附录 E 的表 7 为准。 [作者数据卡](https://huggingface.co/datasets/UMBE-LAB/CityFFD-UrbanMicroclimate) · [前序研究](https://arxiv.org/abs/2503.19708) · [原文附录 E](https://arxiv.org/html/2609.36056v2)

### 追问文件格式与工具

> `.nc` 是什么格式，如果我要用它来训练的话需要安装什么软件吗？

数据集给每个街区提供一个 NetCDF-4 文件。`u`、`v`、`w` 是三分量风速，单位为 m/s，`building` 表示建筑占用，字段使用 `(z, y, x)` 网格。先用 Python 的 `xarray` 配合 `netCDF4` 打开一个文件，检查变量、坐标和轴顺序。训练还需准备所用模型的框架与依赖。数据集另附可供论文代码直接使用的 `.npy` 输入，轴顺序有差异，做轨迹实验时应核对数据版本和读取方式。 [作者数据卡](https://huggingface.co/datasets/UMBE-LAB/CityFFD-UrbanMicroclimate) · [xarray 读取文档](https://docs.xarray.dev/en/stable/generated/xarray.open_dataset.html)

> ParaView 是免费的吗？

是。ParaView 采用 BSD 3-Clause 开源许可证，可用于查看建筑周围的风速切片、流线或风矢量。Python 训练流程需要的是数据读取与模型环境，ParaView 可按可视化需要使用。 [ParaView 官方许可](https://www.paraview.org/license/)

### 压缩成一句文献备注

> 一句话概括这篇文章的研究创新，我打算给这个文章加一个备注，方便我以后回顾。

GeoWind2Plan 利用风向旋转协变与风速缩放，让傅里叶神经算子按飞行走廊快速预测受建筑影响的三维风场，再将预测结果带入无人机能耗模型，联合优化路径与速度以降低飞行能耗。

## 仓库结构

```text
low-altitude-paper-reader-skill-v2/
├── README.md
└── skills/
    └── low-altitude-paper-reader/
        ├── SKILL.md
        ├── agents/
        │   └── openai.yaml
        └── references/
            └── reproduction-and-extension.md
```

- [SKILL.md](skills/low-altitude-paper-reader/SKILL.md) 定义触发条件、精读顺序、追问方式和证据要求。
- [agents/openai.yaml](skills/low-altitude-paper-reader/agents/openai.yaml) 提供 Codex 的显示名称与默认提示词。
- [复现与研究延伸清单](skills/low-altitude-paper-reader/references/reproduction-and-extension.md) 提供核对论文、代码、数据和比较条件的步骤。

目录结构参考了 GitHub 上公开的 Skill 示例与规范。 [OpenAI Plugins 示例](https://github.com/openai/plugins/tree/main/plugins/openai-developers/skills) · [Anthropic Skills 示例](https://github.com/anthropics/skills) · [Agent Skills 规范](https://agentskills.io/specification)
