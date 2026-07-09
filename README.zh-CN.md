<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.1-7C3AED?style=for-the-badge" alt="Version 1.0.1"/>
  <img src="https://img.shields.io/badge/node-%3E%3D18-3C873A?style=for-the-badge&logo=node.js&logoColor=white" alt="Node >= 18"/>
  <img src="https://img.shields.io/badge/tests-71_passing-10B981?style=for-the-badge" alt="71 tests passing"/>
  <img src="https://img.shields.io/badge/dependencies-zero-6B7280?style=for-the-badge" alt="Zero dependencies"/>
  <img src="https://img.shields.io/badge/license-MIT-6B7280?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">🎞️ presentation-harness</h1>

<p align="center">
  <strong>在 <a href="https://sli.dev">Slidev</a> 之上构建的、资产感知（asset-aware）、设计感知（design-aware）的生产层</strong>
  <br/>
  <code>brief + source + assets → 结构 → 幻灯片 → 美学 → pptx/pdf</code>
  <br/><br/>
  确定性的 Node.js 脚本负责检查；写作交给你（或你的 AI agent）。
  脚本本身从不调用 LLM。
</p>

<p align="center">
  <a href="README.md">English</a> | <strong>简体中文</strong>
</p>

---

## ✨ 为什么需要它

Slidev 是一个很好的渲染器，但它对以下问题没有任何判断：你的演示文稿
*结构*是否合理，图片是否按你说的方式使用，某张幻灯片是否已经悄悄变成
了一堵项目符号墙。`presentation-harness` 补上的正是这一层：

- **分阶段门禁流程** —— 不能从素材直接跳到幻灯片。先锁定结构
  （`outline.json`），再起草，再检查资产和美学，最后才导出。
- **确定性的门禁，不是"感觉"** —— `check-structure`、`check-assets`、
  `check-aesthetics` 都是带单元测试的普通函数，不是让另一个 LLM 给自己
  的作业打分。
- **自然语言的素材指导** —— 用普通 Markdown 描述一张图应该（或不应该）
  用在哪里，harness 会解析并强制执行这些规则。
- **真实的布局矩阵** —— 14 个 harness 层的布局类型，映射到
  `slidev-theme-academic` 和 `slidev-theme-scholarly` 实际提供的布局，
  并对照发布到 npm 的真实包做过校验（见
  [`docs/layout-matrix.md`](docs/layout-matrix.md)）。
- **四套作为"视觉合同"的风格指南** —— 配色、字体方向、避免清单，以及
  标题风格规则（`conclusion-style` vs. `neutral`），而不是一句含糊的
  "做得好看点"。中日韩（CJK）标题也能被正确处理，而不是简单按空格分词。
- **零运行时依赖** —— harness 脚本本身只使用 Node.js 内置模块
  （`fs`、`path`、`child_process`、`node:test`）。Slidev 及其主题只存在
  于每个 deck 自己的 `package.json` 里。

---

## 📦 快速开始

```bash
git clone https://github.com/Geek96/presentation-harness.git
cd presentation-harness
npm test                                              # 71 个测试，无需任何依赖
```

```bash
# 1. 新建一个 deck
node scripts/create-deck.mjs presentation/decks/my-talk

# 2. 填写 brief.md、source.md、asset-guide.md；把素材放进 assets/

# 3. 生成（或校验）outline.json
node scripts/plan-deck.mjs presentation/decks/my-talk

# 4. 补全 outline.json 的其余部分，再据此手写 slides.md

# 5–7. 跑三个确定性门禁
node scripts/check-structure.mjs   presentation/decks/my-talk
node scripts/check-assets.mjs      presentation/decks/my-talk
node scripts/check-aesthetics.mjs  presentation/decks/my-talk

# 8. 只为这个 deck 安装 Slidev + 主题 + Playwright
cd presentation/decks/my-talk && npm install && cd -

# 9-10. 导出 pptx/pdf 并整理输出
node scripts/export-deck.mjs      presentation/decks/my-talk
node scripts/organize-output.mjs  presentation/decks/my-talk
```

也可以把第 5–10 步合并成一条命令：

```bash
node scripts/run-harness.mjs presentation/decks/my-talk
```

---

## 🧩 工作流

```
┌──────────────────────────────────────────────────────────────────┐
│  S1  素材收集       brief.md + source.md + asset-guide.md         │
│                                    │                               │
│                                    ▼                               │
│  S2  结构规划       outline.json               ── 结构门禁         │
│                                    │                               │
│                                    ▼                               │
│  S3  幻灯片起草     slides.md                ── 结构 + 素材门禁    │
│                                    │                               │
│                                    ▼                               │
│  S4  美学检查       优化后的 slides.md          ── 美学门禁         │
│                                    │                               │
│                                    ▼                               │
│  S5  导出           pptx / pdf / web           ── 导出门禁         │
└──────────────────────────────────────────────────────────────────┘
```

不管是模型还是人，都不能从素材直接跳到最终幻灯片——结构必须先锁定
才能起草，起草完必须先检查才能导出。

---

## 🔧 脚本一览

| 脚本 | 作用 |
|------|------|
| `create-deck.mjs` | 从 `templates/deck/` 生成新 deck 骨架，创建 `public -> assets` 软链接 |
| `plan-deck.mjs` | 生成一个 cover+agenda 的 `outline.json` 骨架，或对已有的进行 schema 校验 |
| `check-structure.mjs` | **结构门禁** —— 是否有封面/结尾、每张内容页是否有 claim、页数是否符合 brief、标题风格 |
| `check-assets.mjs` | **素材门禁** —— 每个 `asset_ref` 是否存在、是否遵守 `asset-guide.md` 的放置规则、视频是否只用在支持视频的布局、路径是否是 Slidev 兼容格式 |
| `check-aesthetics.mjs` | **美学门禁** —— 项目符号/表格密度上限、不允许连续 3 张以上密集页、风格指南的避免清单、图注是否齐全、"装饰性"素材不能当证据用 |
| `export-deck.mjs` | 用显式 `--output` 文件名运行 `slidev export --format pptx` / `pdf` |
| `organize-output.mjs` | 把导出结果移动到 `presentation/pptx/` 和 `presentation/pdf/`，源材料留在 deck 目录里 |
| `run-harness.mjs` | 按顺序跑以上全部步骤，遇到第一个失败的门禁就停止 |

每个门禁都会在 `presentation/decks/<name>/reports/*.json` 写一份可机读
的报告。

---

## 🎨 风格指南

| 风格 | 适合场景 | 标题风格 |
|------|---------|---------|
| [`academic-minimal`](style-guides/academic-minimal.md) | 组会、短篇研究简报，一页一个 claim | conclusion-style |
| [`scholarly-beamer`](style-guides/scholarly-beamer.md) | 会议报告、需要引用、带评测协议说明的 benchmark 表 | neutral |
| [`editorial-research`](style-guides/editorial-research.md) | 公众演讲、视觉叙事、以图驱动的故事线 | conclusion-style |
| [`consulting-clean`](style-guides/consulting-clean.md) | 高管汇报、行动句式标题、以建议为导向 | conclusion-style |

每套风格指南都定义了配色、字体方向、布局语法、图片处理规则、图表规则、
避免清单、示例幻灯片模式和质量检查表——14 种 harness 布局类型在不同
后端下如何映射到真实 Slidev 布局，见
[`docs/layout-matrix.md`](docs/layout-matrix.md)。

---

## 👀 演示

> [`presentation/decks/personalization-landscape/`](presentation/decks/personalization-landscape/)
> 是一个**真实的 deck**，不是模板演示——基于一份真实的研究综述
> （7 篇方法论文、22 个 benchmark）构建，并跑过了每一个门禁。

- `brief.md` / `source.md` / `outline.json` / `slides.md` —— 16 页，中文，
  节选自一份真实的 LLM 个性化研究文献综述
- 三个确定性门禁全部 **0 error、0 warning** 通过：
  `reports/structure-report.json`、`reports/asset-report.json`、
  `reports/aesthetics-report.json`
- 用真实的 `slidev export` 端到端导出：
  [`presentation/pptx/personalization-landscape.pptx`](presentation/pptx/personalization-landscape.pptx)、
  [`presentation/pdf/personalization-landscape.pdf`](presentation/pdf/personalization-landscape.pdf)
  —— 已用文本提取验证渲染正确，不是只看"导出命令返回了 0"

---

## 📁 项目结构

```
presentation-harness/
├── scripts/
│   ├── lib/                       # 纯函数，全部带单元测试
│   │   ├── fs-utils.mjs
│   │   ├── deck-paths.mjs
│   │   ├── outline-schema.mjs
│   │   ├── brief-parser.mjs
│   │   ├── asset-guide.mjs
│   │   ├── slides-parser.mjs
│   │   └── style-guide-loader.mjs
│   ├── create-deck.mjs
│   ├── plan-deck.mjs
│   ├── check-structure.mjs
│   ├── check-assets.mjs
│   ├── check-aesthetics.mjs
│   ├── export-deck.mjs
│   ├── organize-output.mjs
│   └── run-harness.mjs
├── tests/                         # node:test，71 个测试，零依赖
├── templates/deck/                # brief.md / source.md / asset-guide.md / slides.md / package.json
├── style-guides/                  # 4 套作为视觉合同的风格指南
├── docs/
│   └── layout-matrix.md           # 对照真实 npm 包校验过
└── presentation/
    ├── decks/
    │   └── personalization-landscape/   # 真实示例 deck（见"演示"）
    ├── pptx/                      # 导出的 .pptx
    ├── pdf/                       # 导出的 .pdf
    ├── sources/
    └── temp/
```

---

## 🧪 测试

```bash
npm test
```

71 个测试，`node:test` + `node:assert/strict`，零依赖。每个
`scripts/lib/*.mjs` 模块都有单元测试；`check-*.mjs` 门禁则针对其纯函数
`run*Checks()` 进行测试。

---

## 🔀 版本与发布

沿用了 [`paper-research-skill`](https://github.com/Geek96/paper-research-skill)
的约定。版本号格式 `MAJOR.MINOR.PATCH`，存放在 `package.json` 的
`"version"` 字段——唯一事实来源。

| 组成部分 | 规则 |
|---------|------|
| **PATCH** | 每次改动脚本、风格指南、文档或示例 deck 的 commit，都 +1 |
| **MINOR** | PATCH 达到 **10** 时自动进位（PATCH 归零） |
| **MAJOR** | 只在明确的破坏性变更决策时才提升 |

以下情况跳过 bump：`.gitignore`、`LICENSE`，以及不改变行为的纯注释/
空白改动。

`CHANGELOG.md` 遵循 [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
格式，按 `Added` / `Changed` / `Fixed` / `Removed` 分组。每次 MINOR 进位
时打一个 `git tag` 并发布 GitHub Release，而不是每次 patch 都发布。

---

## 📄 License

MIT © [Geek96](https://github.com/Geek96)
