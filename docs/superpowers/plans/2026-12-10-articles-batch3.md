# Article results audit and third bilingual batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. The owner already approved the current article template and explicitly requests five complete new materials in that same format.

**Goal:** Analyse current published article performance with honest data limitations and prepare five EN/RU article pairs for local review only.
**Architecture:** Keep the existing Docs shell/template/language/Copy/scene adapter. Add one editorial module, five demo pair mappings and explicitly allowlisted routes. Use actual compiled catalog controllers and package code without package edits.
**Tech Stack:** Existing Node static generator, vanilla JS/shadow-root components, Chrome/Firefox QA.

## Global Constraints

- LOCAL ONLY. No push, deploy, Search Console mutations or new telemetry.
- Preserve current main da0e6e5, site header/styles/home/catalog/plugin and all existing twenty article language pages.
- Read and audit real package source; no reconstructed controls or invented backend operations.
- English and Russian articles: matching IDs/structure, five sections with two practical paragraphs each, about 500–650 words per locale; same voice as current articles.
- Keep private analytics observations and original evidence in ignored .local/article-batch3-qa. Owner-facing report can be local Markdown, must be excluded from eventual publishing handoff.
- Save local checkpoint only after focused browser checks, build and required repository checks. Do not change unrelated worktrees or stop unrelated servers.

## Tasks

- [x] Read current contexts and inspect real published articles/main. Search Console comparisons and per-URL queries read, with complete-day and preliminary-day windows distinguished. Verify live URLs/deploy dates and telemetry limits.
- [x] Finish local audit report: all20 live EN/RU URLs and publication dates, 28d/28d per-URL metrics, separate locales, age, visible/anonymous queries, small-sample limitations and theme rationale.
- [x] Write tools/articles/batch3-content.mjs only: numeric-input-validation (amount+dimensions), input-labels-placeholders (link+inline-validation), dialog-popover-focus (modal+popover), skeleton-empty-states (skeleton+empty), undo-status-feedback (undo+status-banner). Independent content implementer owns only this module.
- [x] Coordinator integrates content, real package pair mappings, pinned source receipts and five local route allowlist entries. Existing article bodies must remain byte-for-byte unchanged.
- [x] Independent reviewer checks all ten texts against source facts, topic novelty, bilingual structure and scope; coordinator fixes important findings.
- [x] Browser checks both locales/all new demos: keyboard, rapid reversal, scene/reset/Copy/language, source audits, narrow widths/reduced motion and asset routes. Run npm run build/check and confirm no protected path diff.
- [x] Local checkpoint and final owner handoff: concise factual results, full local report, five topic rationales and EN/RU draft URLs. Publication requires a separate later instruction.
