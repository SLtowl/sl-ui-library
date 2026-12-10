# Third article batch — local review handoff

The owner requested all work LOCAL ONLY. No push, deploy, Search Console mutation or analytics change was performed. Base: current published main da0e6e5; local branch codex/articles-batch3-local in .local/articles-batch2-release. Preview: http://127.0.0.1:4331/docs/articles/ . Existing preview servers were preserved.

## New articles

Each route has matching EN and RU versions (prefix /ru).

- /docs/articles/numeric-input-validation/ — exact draft/accepted amount, currency formatting and linked dimensions. Original glass-input-amount and glass-input-dimensions.
- /docs/articles/input-labels-placeholders/ — visible label, placeholder, accessible name and field feedback. Original glass-input-link and glass-feedback-inline-validation.
- /docs/articles/dialog-popover-focus/ — local modal/nonmodal scope, initial focus, Tab and dismissal. Original glass-overlay-modal and glass-overlay-popover.
- /docs/articles/skeleton-empty-states/ — pending, known empty and application error distinctions. Original glass-feedback-skeleton-loading and glass-feedback-empty-state.
- /docs/articles/undo-status-feedback/ — reversible action vs revisitable notice. Original glass-feedback-undo-snackbar and glass-feedback-status-banner.

The editorial module is tools/articles/batch3-content.mjs. It is appended after the existing ten topics. All existing twenty language pages remain unchanged. Existing shared shell, article styles, component code, plugin and build/deploy workflow are preserved. Only mappings, explicitly allowlisted new routes and required article lists/sitemap/receipts are extended. Shared packages used twice have deduplicated receipts (23 unique variants / 92 files).

The site-wide analytics audit/report and original private observations are stored in ignored .local/article-batch3-qa/ARTICLE-RESULTS-AND-PLAN.md, article-audit-data.json and article-metrics.csv. Do not copy these into public/ or a public release commit. That report contains the full live article inventory, deployment-date evidence, exact windows, age and language analysis, query limitations and topic rationale. No new measurement code was added.

## Validation

- Build passed: website529 components, offline plugin529 components/531 exports; 30 total bilingual article pages.
- Full repository check:403 tests,299 passed,104 opt-in skipped,0 failed.
- scripts/check-articles-batch3.mjs:570 checks in Chrome/Firefox;10 new language pages, actual controls, source audits, scenes/reset, real clipboard output, language changes, widths320/390/768/1440, reduced motion and literal Unicode. No failed assets or browser errors.
- Ten mounted new demo roots passed library source audit; all92 source hashes match exact package files and pinned compiled controllers.
- Existing scripts/check-articles-browser.mjs passed old journey, original Glass controls, Docs Copy styling/failure, responsive and reduced-motion checks. Count expectations extended for15 topics/92 receipts; batch2 check accepts additional retained topics.
- Owner preview4331: all10 new routes and23 internal destinations returned200. Expanded numeric/Link/modal and Feedback states checked inside their original stage boundaries; mobile/desktop captures inspected.
- Protected-path check confirms old20 article pages, home/catalog/shared shell/styles/component packages/plugin/workflow/Google verification file unchanged.
- Independent editorial review found a popover focus wording mismatch; corrected both languages to the Close button. Static check found an anchor collision with announcement; the section is now feedback-announcement in both languages. Final independent integration/report review approved.

Evidence is in ignored .local/article-batch3-qa/, including build.log, check.log, browser.log/results.json, regression.log, owner-server-check.json, final-visual.log, source reads/audits and screenshots. Physical-device and screen-reader testing was not performed.

Review locally first. Publishing is a separate owner decision; fetch current main and integrate only this batch when authorized, preserving later main-chat changes. Do not publish private analytics evidence.
