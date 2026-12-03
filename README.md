# Low-Altitude Paper Reader v2 · 低空论文阅读助手

面向低空航空、无人机物流、空域运行、城市风场和规划优化研究的中文 Agent Skill。上传新论文时，先判断类型、提取基本信息并完整中译 Abstract，再按「研究什么 → 问题从哪来 → 难点是什么 → 怎么解决 → 新在哪里」精读，最后评价结论的可信度与适用范围。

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

下载仓库后，用浏览器打开 [GeoWind2Plan 在线演示](https://harrych0o.github.io/low-altitude-paper-reader-skill-v2/examples/geowind2plan/)，可阅读两轮完整对话、放大截图并操作图表。

## 仓库结构

```text
low-altitude-paper-reader-skill-v2/
├── README.md
├── examples/
│   └── geowind2plan/
│       ├── index.html
│       ├── styles.css
│       ├── script.js
│       ├── block-split-prompt.png
│       └── interactive.html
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
