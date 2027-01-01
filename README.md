[![SL UI Library · 529 components and 133 animations](docs/media/sl-ui-en.png)](https://sltowl.com/)

[Documentation](https://sltowl.com/docs/) · [Articles](https://sltowl.com/docs/articles/) · [Русский](README.ru.md)

SL UI Library 1.4.0 includes 529 interactive components and 133 Motion animations. Use the plugin with Claude Code or Codex, or copy the source without installing a plugin.

[**Components**](https://sltowl.com/catalog/) · Browse Glass, Matte and Product. Copy the HTML, CSS and JavaScript or pick a version for React or Next.js.

[**Motion**](https://sltowl.com/motion/) · Tune the timing and easing in a live preview, then apply the animation to your own elements.

<p align="center">
<a href="docs/media/components.mp4" title="Play video · 1920 × 1200 · 60 fps"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/components-still.webp"><img alt="Generate, Record with a live waveform, and Share from the Glass collection. Open the Components video" src="docs/media/components.webp" width="49%"></picture></a>
<a href="docs/media/motion.mp4" title="Play video · 1920 × 1200 · 60 fps"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/motion-still.webp"><img alt="Radial Layout, Lens Layout and Letter Fan spelling SL UI. Open the Motion video" src="docs/media/motion.webp" width="49%"></picture></a>
</p>

Try [15 UI animation examples](https://sltowl.com/docs/articles/ui-animation-examples/) or [make a button ripple](https://sltowl.com/docs/articles/button-ripple-effect/). Press near an edge, then use the keyboard and compare where the wave starts.

## Use with your AI agent

The plugin gives your agent the source for each component. Install Node.js 22 or later, then run the commands for your agent.

**Codex**

```sh
codex plugin marketplace add SLtowl/sl-ui-library
codex plugin add sl-ui-library@sl-ui-library
```

**Claude Code**

```sh
claude plugin marketplace add SLtowl/sl-ui-library
claude plugin install sl-ui-library@sl-ui-library
```

Then start a new chat and try this prompt.

> Add the Glass Copy button from SL UI Library next to the invite link. Show “Copied” only after the clipboard write succeeds.

[Setup guide](https://sltowl.com/docs/#agent) · [License](https://github.com/SLtowl/sl-ui-library/blob/main/LICENSE)
