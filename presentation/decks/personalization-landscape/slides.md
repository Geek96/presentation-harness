---
theme: academic
title: "Long Context Is Not Long Memory"
info: "LLM personalization landscape, condensed from a 7-method / 22-benchmark synthesis"
class: text-left
drawings:
  persist: false
transition: slide-left
mdc: true
themeConfig:
  paginationX: r
  paginationY: b
---

# Long Context Is Not Long Memory

::div
The LLM Personalization Landscape
Group Meeting Talk · 2026
::

---
layout: table-of-contents
---

# Agenda

1. Method landscape: four routes
2. Cross-paper findings
3. Implications for our work

---
layout: section
---

# Method Landscape: Four Routes

---

# Personalization methods split into four routes — only FST runs two at once

```mermaid
graph LR
  subgraph Parameter["Parameter adaptation"]
    FST_S["FST slow weights"]
    OM["OneMall"]
  end
  subgraph Context["Context adaptation"]
    FST_F["FST fast weights"]
    GR["LLMGreenRec"]
    RLM["RLM"]
  end
  subgraph Decode["Decode-time adaptation"]
    PAD["PAD"]
  end
  subgraph Profile["Profile-driven"]
    PA["PersonalAgent"]
  end
  FST_S <-.->|co-evolve| FST_F
```

Parameter adaptation is durable but slow and expensive; context adaptation
is fast but limited by the context window; decode-time adaptation
generalizes zero-shot at a steep latency cost; profile-driven adaptation is
interpretable but capped by its schema.

---

# Each route trades adaptation speed against cost and expressiveness

| Route | Representative | Core limitation |
| --- | --- | --- |
| Decode-time | PAD | 2-3x decode latency, 17GB memory, assumes linear preferences |
| Profile-driven | PersonalAgent | ~300-schema ceiling on what it can represent |
| Context | LLMGreenRec | Multiple agents x multiple LLM calls per turn |

Decode-time adaptation buys generalization; profile-driven adaptation buys
interpretability. Neither is free.

---
layout: section
---

# Cross-Paper Findings

---
layout: two-cols
---

# Long context does not behave like long memory

Longer context windows consistently degrade retrieval quality rather than
solve the memory problem.

- RealPref: accuracy drops monotonically, 2K → 247K tokens
- MemLens: same monotonic drop, 32K → 256K tokens

::right::

- EverMemBench: 97.65% single-hop vs. 26.51% multi-hop
- Oracle-evidence experiments show reasoning is fine — the bottleneck is
  retrieval, not comprehension

---

# Memory saturation caps every system's ceiling once entries pile up

Retrieval precision and reasoning robustness both decline once a memory
store grows past a threshold, and most systems only append.

- WorldMemArena: all systems update only 55–59% of stale entries
- Mem-Gallery: high recall does not mean high precision (MuRAG K=10:
  recall 0.86, precision 0.22)

This is a CRUD-completeness problem: Create and Read work; Update and
Delete are the missing pieces.

---

# Extracting preferences a user never stated out loud is still unsolved

The bottleneck in personalization is acquiring implicit preferences, not
applying preferences once they are known.

- AlpsBench: best model reaches only 51.67% F1 on implicit signals
- KnowU-Bench: 93.8% of personalization failures come from preference
  *acquisition*, not execution

---
layout: quote
---

# A counterintuitive result

Session-internal noise improved PERMA's memory performance from 0.811 to
0.853 — contrast made the true preference signal easier to isolate.

---
layout: two-cols
---

# Whether memory systems help depends on how much context you already have

**For:** PERMA reaches 90%+ performance using 1% of the tokens
(709 vs. 34,079).

::right::

**Against:** WorldMemArena found a standalone DeepSeek V4 beats every
memory system tested.

Reconciliation: RealPref's ~142K-token crossover — below it, long context
wins; above it, memory systems become worthwhile, but F1 (saturation) caps
how far they can go.

---
layout: section
---

# Implications for Our Work

---

# Cross-paper benchmark numbers are not directly comparable

Backbone, chunk size, and aggregation choices vary enough across papers
(10–15 point swings on the same method, e.g. MemOS reproduced under
different backbones) that citing published numbers side by side is
misleading.

We rerun every baseline we compare against under one fixed protocol before
it goes in the ICLR 2027 paper.

---
layout: statement
class: takeaway
---

# Three things we do differently in the writeup

1. Rerun every baseline under a fixed protocol — never quote another
   paper's number directly
2. State adversarial-category handling explicitly in the methods section
3. Treat graph structure as an experimental variable, not a default choice

---

# Key Papers Referenced (1/2)

- RealPref — implicit preference inference, long-context following
- MemLens — long-context memory degradation
- EverMemBench — fine-grained recall / memory awareness in workplace agents
- PERMA — preference tracking efficiency, noise-as-signal

*Local PDFs only; no verified external links included.*

---

# Key Papers Referenced (2/2)

- WorldMemArena — multimodal memory across 6 professional domains
- MedMemoryBench — memory saturation in longitudinal medical dialogue
- AlpsBench — extract/update/retrieve/apply memory lifecycle
- KnowU-Bench — mobile GUI personalization failure attribution

*Local PDFs only; no verified external links included.*

---
layout: section
---

# Backup

---

# Backup: Benchmark Coverage Matrix

`●` primary coverage · `○` partial · `-` not covered

| Benchmark | Extract | Store | Update | Retrieve | Apply | Forget |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| AlpsBench | ● | ○ | ● | ● | ● | - |
| EverMemBench | ● | - | - | ● | ● | - |
| MedMemoryBench | ● | ● | ○ | ● | ● | - |
| WorldMemArena | ● | ● | ○ | ● | ● | - |

Forgetting and selective application are covered by almost no benchmark —
this gap tracks directly onto findings F1 (saturation) and F4 (selectivity)
from the source synthesis.
