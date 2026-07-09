---
theme: academic
title: "长上下文不等于长记忆"
info: "LLM 个性化研究全景，节选自 7 方法 / 22 benchmark 综述"
class: text-left
drawings:
  persist: false
transition: slide-left
mdc: true
themeConfig:
  paginationX: r
  paginationY: b
---

# 长上下文不等于长记忆

::div
LLM 个性化研究全景
组会汇报 · 2026
::

---
layout: table-of-contents
---

# 议程

1. 方法路线全景：四条路线
2. 跨论文发现
3. 对我们工作的启示

---
layout: section
---

# 方法路线全景：四条路线

---

# 个性化方法分裂成四条路线，只有 FST 同时走了两条

```mermaid
graph LR
  subgraph Parameter["参数适应"]
    FST_S["FST slow weights"]
    OM["OneMall"]
  end
  subgraph Context["上下文适应"]
    FST_F["FST fast weights"]
    GR["LLMGreenRec"]
    RLM["RLM"]
  end
  subgraph Decode["解码时适应"]
    PAD["PAD"]
  end
  subgraph Profile["画像驱动"]
    PA["PersonalAgent"]
  end
  FST_S <-.->|共同演化| FST_F
```

参数适应持久但慢、成本高；上下文适应快但受上下文窗口限制；解码时适应
能零样本泛化，但延迟代价高；画像驱动可解释，但受限于 schema。

---

# 每条路线都在适应速度与成本、表达力之间做取舍

| 路线 | 代表方法 | 核心局限 |
| --- | --- | --- |
| 解码时 | PAD | 2-3 倍解码延迟，17GB 内存，假设线性偏好 |
| 画像驱动 | PersonalAgent | 约 300 个 schema 的表达天花板 |
| 上下文 | LLMGreenRec | 多 agent × 多轮 LLM 调用 |

解码时适应换来泛化能力；画像驱动换来可解释性。两者都不是免费的。

---
layout: section
---

# 跨论文发现

---
layout: two-cols
---

# 长上下文不等于长记忆

更长的上下文窗口会持续降低检索质量，而不是解决记忆问题。

- RealPref：准确率从 2K 到 247K token 单调下降
- MemLens：32K 到 256K 同样单调下降

::right::

- EverMemBench：单跳 97.65% vs. 多跳 26.51%
- Oracle 证据实验表明推理能力没问题——瓶颈在检索，不在理解

---

# 记忆条目一旦累积，饱和现象就会限制每个系统的上限

记忆存储超过阈值后，检索精度和推理鲁棒性都会下降，而大多数系统只做追加。

- WorldMemArena：所有系统的过时条目更新率仅 55–59%
- Mem-Gallery：高召回不代表高精度（MuRAG K=10：recall 0.86，precision 0.22）

这本质是记忆的 CRUD 不完整问题：Create 和 Read 可用，Update 和 Delete
几乎缺失。

---

# 用户没有明说的偏好，提取起来依然是未解决的问题

个性化的瓶颈在于获取隐式偏好，而不是在偏好已知后如何应用它。

- AlpsBench：最强模型隐式信号 F1 仅 51.67%
- KnowU-Bench：93.8% 的个性化失败来自偏好*获取*，而不是执行

---
layout: quote
---

# 一个反直觉的结果

会话内噪声让 PERMA 的记忆性能从 0.811 提升到 0.853——对比使真实偏好
信号更容易被分离出来。

---
layout: two-cols
---

# 记忆系统是否有用，取决于你已经有多少上下文可用

**正方：** PERMA 用 1% 的 token（709 vs. 34,079）达到 90%+ 的性能。

::right::

**反方：** WorldMemArena 发现独立使用的 DeepSeek V4 超过了所有被测试的
记忆系统。

调和：RealPref 的约 14.2 万 token 交叉点——低于它长上下文更优；高于它
记忆系统才值得，但饱和现象（F1）又限制了它的上限。

---
layout: section
---

# 对我们工作的启示

---

# 跨论文的 benchmark 数字不能直接比较

backbone、chunk size 和聚合方式的差异足以让同一方法的数字在不同论文间
波动 10–15 个百分点（例如 MemOS 在不同 backbone 下的复现结果），直接
引用会产生误导。

我们在把任何对比数字放进 ICLR 2027 论文之前，都会在统一协议下重新跑
每一个基线。

---
layout: statement
class: takeaway
---

# 我们在写作中会做的三件不同的事

1. 在统一协议下重新跑每一个基线——从不直接引用其他论文的数字
2. 在方法论章节里显式说明 adversarial 类别的处理方式
3. 把图结构当作实验变量，而不是默认选项

---

# 参考文献（1/2）

- RealPref —— 隐式偏好推断、长上下文跟随
- MemLens —— 长上下文记忆衰减
- EverMemBench —— 职场 agent 的细粒度回忆 / 记忆意识
- PERMA —— 偏好追踪效率、噪声即信号

*仅为本地 PDF，未附带可验证的外部链接。*

---

# 参考文献（2/2）

- WorldMemArena —— 跨 6 个职业域的多模态记忆
- MedMemoryBench —— 长程医疗对话中的记忆饱和
- AlpsBench —— 提取/更新/检索/应用记忆生命周期
- KnowU-Bench —— 移动端 GUI 个性化失败归因

*仅为本地 PDF，未附带可验证的外部链接。*

---
layout: section
---

# 备份

---

# 备份：Benchmark 覆盖矩阵

`●` 主要覆盖 · `○` 部分涉及 · `-` 未覆盖

| Benchmark | 提取 | 存储 | 更新 | 检索 | 应用 | 遗忘 |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| AlpsBench | ● | ○ | ● | ● | ● | - |
| EverMemBench | ● | - | - | ● | ● | - |
| MedMemoryBench | ● | ● | ○ | ● | ● | - |
| WorldMemArena | ● | ● | ○ | ● | ● | - |

遗忘和选择性应用两个维度几乎没有 benchmark 覆盖——这个空白直接对应
原综述中的发现 F1（饱和）和 F4（选择性）。
