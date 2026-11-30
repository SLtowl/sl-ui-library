# Public / Private

Self-contained local Glass Toggle source. Open index.html through a static server. The controller owns a scoped ShadowRoot and installs local font faces; buttons.css is the exact scoped material included inside buttons.js.

Use mountPreview for the explicit offline demo, or mount for local application values/callbacks. These controllers change local state only. Device, network, sharing and persistence operations must be implemented by the host application. Focus is a local timer, Auto-save stores an in-memory sample, and Subtitles shows sample text. Demo feedback is not backend success.

React: import Component.jsx with the adjacent files. Next.js: import NextClient.jsx from your page. Both default to the same demo; set demo={false} and provide options for application use. The wrappers use effects with repeat-safe cleanup. Serve the adjacent local font files or retain the bundler's new URL asset handling. No remote dependency except the host application's React runtime.

This package is available from the SL UI Library website.
