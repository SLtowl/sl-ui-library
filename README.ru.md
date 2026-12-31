[![SL UI Library · 529 компонентов и 133 анимации](docs/media/sl-ui-ru.png)](https://sltowl.com/)

[Документация](https://sltowl.com/ru/docs/) · [Статьи](https://sltowl.com/ru/docs/articles/) · [English](README.md)

[**Компоненты**](https://sltowl.com/catalog/) · Выберите элемент из коллекции Glass, Matte или Product. Доступны исходники на HTML, CSS и JavaScript, а также версии для React и Next.js.

[**Анимации**](https://sltowl.com/motion/) · Настройте длительность и плавность в превью, затем примените анимацию к своему элементу.

<p align="center">
<a href="docs/media/components.mp4" title="Смотреть видео · 1920 × 1200 · 60 fps"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/components-still.webp"><img alt="Кнопки Glass — Generate, Record с живой волной и Share. Открыть видео с компонентами" src="docs/media/components.webp" width="49%"></picture></a>
<a href="docs/media/motion.mp4" title="Смотреть видео · 1920 × 1200 · 60 fps"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/motion-still.webp"><img alt="Radial Layout, Lens Layout и Letter Fan с буквами SL UI. Открыть видео с анимациями" src="docs/media/motion.webp" width="49%"></picture></a>
</p>

## Плагин для ИИ-агента

Плагин даёт агенту доступ к исходникам компонентов. Установите Node.js 22 или новее и выполните в терминале команды для своего агента.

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

Откройте новый чат и дайте агенту задачу.

> Добавь рядом со ссылкой-приглашением кнопку Copy из коллекции Glass в SL UI Library. Показывай «Скопировано» только после успешной записи в буфер обмена.

[Инструкция по установке](https://sltowl.com/ru/docs/#agent) · [Лицензия](https://github.com/SLtowl/sl-ui-library/blob/main/LICENSE)
