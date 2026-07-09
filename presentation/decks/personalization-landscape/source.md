# Source

Condensed from `personalization-landscape-2025-2026.md` (LLM 个性化研究全景：
方法、记忆与评测, 2025-2026), a synthesis covering 7 method papers and 22
benchmarks.

## Method Landscape (4 routes)

- **参数适应 (parameter adaptation):** FST slow weights, OneMall — durable but slow/expensive
- **上下文适应 (context adaptation):** FST fast weights, LLMGreenRec, RLM — fast but window-limited
- **解码时适应 (decode-time adaptation):** PAD — zero-shot generalization, 2-3x decode latency + 17GB memory, assumes linear preferences
- **画像驱动 (profile-driven):** PersonalAgent — interpretable, capped by a ~300-schema ceiling

FST is the only method that runs both parameter and context adaptation
together (fast-slow co-evolution).

## Cross-Paper Findings

- **F1 — Memory saturation is a systemic bottleneck.** MedMemoryBench
  formalizes it; WorldMemArena shows all systems update only 55-59% of
  stale entries (mostly append-only); Mem-Gallery shows high recall does
  not guarantee precision (MuRAG K=10: recall 0.86, precision 0.22).
- **F2 — Implicit preference extraction is unsolved.** AlpsBench's best
  model gets only 51.67% F1 on implicit signals; KnowU-Bench finds 93.8%
  of personalization failures come from preference *acquisition*, not
  execution.
- **F3 — Long context is not long memory.** RealPref: accuracy drops
  monotonically from 2K to 247K tokens, no exceptions. MemLens: same
  monotonic drop from 32K to 256K. EverMemBench: 97.65% single-hop vs.
  26.51% multi-hop accuracy. Oracle-evidence experiments show reasoning is
  fine — the bottleneck is retrieval.

## Tensions

- **T1 — Does memory even help?** PERMA: memory reaches 90%+ performance
  using 1% of the tokens (709 vs. 34,079). WorldMemArena: DeepSeek V4 used
  standalone beats every memory system tested. Reconciliation: RealPref's
  ~142K-token crossover point — below it, long context wins; above it,
  memory systems become worthwhile, but saturation (F1) then caps their
  ceiling.
- **T3 — Is noise the enemy?** Conventional wisdom says noise hurts. PERMA
  found the opposite: within-session noise improved performance
  (0.811 → 0.853) because contrast sharpens the preference signal.

## Implications for Our Work

1. Never cite another paper's LoCoMo-style numbers directly in a comparison
   table — protocol differences (backbone, chunk size, aggregation) make
   them incomparable; rerun every baseline under one fixed protocol.
2. State the adversarial-category handling explicitly in the methods
   section — high scores there can be a "retrieval failure → safe refusal"
   artifact, not real memory capability.
3. Graph structure is not a default add-on — only introduce it when the
   task genuinely needs multi-hop relational integration.
