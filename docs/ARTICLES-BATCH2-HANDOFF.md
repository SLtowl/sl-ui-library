# Five additional bilingual articles — local review, 5 December 2026

Canonical checkout: `.local/product-release-prep`, based on c128765. Owner review server: http://127.0.0.1:4321/docs/articles/ . Local only; no push, deploy, Search Console change, package change or shared site design change.

## Topics and routes

Each path has an English version and its matching `/ru` prefix version.

- Password inputs, visibility, requirements and field-specific validation: `/docs/articles/password-inputs/`.
- File selection, upload progress and cancellation: `/docs/articles/file-upload-feedback/`.
- Sliders, numeric precision and two-handle ranges: `/docs/articles/sliders-and-number-inputs/`.
- Dropdown menus, commands, sorting and keyboard navigation: `/docs/articles/dropdown-menu-keyboard/`.
- Tabs, inner-document section navigation and page links: `/docs/articles/tabs-and-page-navigation/`.

The existing published five articles are retained. New articles have five matched sections, two paragraphs per section, 519–586 words per language version, actual catalog previews and original package example code. Editorial source: tools/articles/batch2-content.mjs. The content array imports this module; no separate design template.

## Exact live examples

- Password: glass-input-password + glass-feedback-inline-validation. The second control checks project-name length, independently of the password.
- Files: glass-input-attachments + glass-feedback-upload-progress. Preview attaches sample descriptors and runs local progress timers; it reads no personal files and sends no request.
- Sliders: glass-slider-volume + glass-slider-price. No audio playback, product filtering or extra numeric input is implied.
- Menus: glass-menu-actions + glass-menu-sort. Local draft/task state only.
- Navigation: glass-navigation-tabs + glass-navigation-sections. Section scrolling belongs to the sample document.

All mount through their original compiled controllers in isolated shadow roots. Glass Inputs use their own actual registry. The menu preview keeps its source height (540 px) so the original popup and sample result fit. Original package markup/SVG/CSS/controllers and shared site styles are unchanged. Source receipts now contain 56 exact SHA-256 entries for 14 included variants, checked against compiled receipts at generation.

## Validation

- npm run build: passed; 439 library components/441 exports, 529 website components; 20 bilingual article pages.
- npm run check, canonical D path: 402 tests, 298 passed, 104 opt-in skipped, zero failed.
- scripts/check-articles-batch2.mjs: 401 checks passed in Chrome and Firefox, EN/RU, 1440/768/390/320 widths, original password/file/progress/slider/menu/tab controls, scene/reset, language animation, actual clipboard output and reduced motion. No browser errors or failed resources.
- Existing scripts/check-articles-browser.mjs: passed; old article journey, shared header, Docs Copy styling and clipboard failure, original Glass controls, responsive/reduced motion and source hashes. Expectations updated only for ten total articles/56 receipts.
- Final owner-server check: all ten new URLs and every internal link returned HTTP 200 on port 4321. Open menu/result/status bounds remain inside the original preview at 1440/390/320. Mobile and desktop screenshots inspected.
- All fifteen external MDN/WAI references opened through web tooling. The older autocomplete URL redirected; content now links directly to the current reference URL. Direct Python TLS requests timed out, so those initial requests were not counted as successful checks.
- Evidence is in ignored `.local/article-batch2-qa/`: browser.log/results.json, regression.log, build.log/full-check.log, owner-site-check.json, final-visual.log and screenshots.

Physical phones and screen readers were not tested. Search ranking and indexing are not measured for these unpublished drafts. Owner review precedes any publication.

## Owner-authorized publication preparation, 5 December 2026

The owner approved publication in this chat. The approved article commit f78c9e3 was cherry-picked into a separate codex/publish-articles-batch2 branch based on current public main 1d92d38 (SL UI Library 1.3.1). This preserves the main chat's released plugin/build/deploy/favicon/sitemap changes. This branch does not merge the older product-release-prep history.

A current-main build regenerated the Docs head link order; both generated English Docs files are committed with that deterministic output. All other production differences are the approved article additions and their required links, sitemap, original-component adapter and receipts. Current main home/catalog/shared shell/component packages/plugin/build/deploy/robots and previous ten article pages were checked unchanged. Publication uses the existing GitHub Pages workflow and only its public/ artifact.
