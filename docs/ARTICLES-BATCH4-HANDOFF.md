# Fourth article batch — local review

LOCAL ONLY. No push, PR, deploy, Search Console mutation or analytics change. Base local release f6e89ed; branch codex/articles-batch4-local in .local/articles-batch2-release. Existing site-local experiments and unrelated worktrees are preserved.

## New bilingual topics

- typography-sliders — actual text size and unitless line-height previews; glass-slider-fontsize and glass-slider-lineheight.
- removable-filter-chips — editable/removable conditions versus checkbox predicates; glass-input-filters and glass-checkbox-filters.
- command-palette-search — local command matching, active results and supporting hints; glass-overlay-commands and glass-overlay-tooltip.
- pagination-controls — bounded file pages versus local navigation history; glass-navigation-pages and glass-navigation-history.
- archive-confirmation-undo — choosing confirmation and recovery for reversible actions; glass-overlay-confirm and glass-feedback-undo-snackbar.

Each has /docs/articles/<slug>/ and /ru/docs/articles/<slug>/ routes. The prior15 topics are retained. Existing styles, header, language motion, authorship and Docs Copy are reused. Package sources are not edited. New article relatedSlugs point at relevant other guides; prior related links retain their original generation.

## Files

Editorial: tools/articles/batch4-content.mjs, imported/appended by content.mjs. Build maps new original package pairs and validates related references; library-components.mjs adds only new demo heights. serve.mjs adds explicit routes. Full build generates40 language pages, article/Docs indexes and required sitemap/receipts. Browser harness scripts/check-articles-batch4.mjs; original regression adjusts receipt count.

## Evidence and limits

Private source-read receipts, pre-change hashes, browser evidence and logs remain ignored under .local/article-batch4-qa/. Owner-provided dated search signals inform topic choice; they do not establish demand volume or promise future rankings. No new analytics collection is installed. The live examples remain local simulations unless their original source explicitly implements an operation.

## Review preview and validation

Preview is running hidden at http://127.0.0.1:4332/docs/articles/ (Russian index /ru/docs/articles/). All12 new article/index routes return200. The owner can switch language on each article. Existing browser tabs and unrelated preview processes were preserved.

- npm run build passed:529 site components,531 exports,40 total article language pages.
- Original journey regression passed: Docs -> article -> catalog, genuine controls and128 matching source receipts, shared header and Docs Copy style equality.
- New browser suite passed840 checks in Chrome/Firefox at1440/768/390/320 widths, both languages, actual clipboard, language motion, source control behavior, empty/error/edge states, reset/scenes, inner control bounds and computed reduced motion. Ten serialized component roots passed library source audit. Private screenshots record desktop and six narrow open/max-value states.
-7363 protected files match pre-change SHA-256 bytes (old30 article pages, home/catalog, shared shell and all source packages); only article indexes were deliberately excluded.
- Independent editorial review approved all ten texts;14 distinct MDN/WAI reference destinations opened successfully. Integration and whole-change reviews approved. A visual review caught and corrected the filter-preview match-count explanation in both languages; the actual six-task preview wrapper is now described explicitly.

The complete npm run check passed outside sandbox restrictions:403 tests,299 passed,104 opt-in checks skipped,0 failed. The initial sandbox attempt could not create the Windows symlink fixture; Firefox similarly required normal host permissions. No tests or source behavior were weakened to bypass those limits.


After the filter-preview prose correction, a focused run passed300 additional checks across both locales/browsers/four widths/reduced motion, including exact3/6,6/6 and1/6 match counts. Full840-check results are preserved separately.
