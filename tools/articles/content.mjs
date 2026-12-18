import {batch2Articles} from './batch2-content.mjs';
import {batch3Articles} from './batch3-content.mjs';
import {batch4Articles} from './batch4-content.mjs';
// Editorial source. Educational demos illustrate behavior; they do not perform server operations.
// Both languages use matching section IDs so a translated page can retain its current section.
export const articles = [
  {
    slug: 'button-states', demo: 'states',
    en: {
      title: 'Button states: hover, focus, loading, success, and error',
      description: 'Design clear button states with an interactive example, keyboard focus, loading feedback, and practical HTML, CSS, and JavaScript guidance.',
      lead: 'A save button needs to explain more than where to click. It should show that a request started, whether it finished, and what to do when it failed. Try the example, then use the same sequence to review a button in your own interface.',
      sections: [
        { id: 'interaction', title: 'Start with the complete interaction', paragraphs: [
          'Write down the action before choosing its animation. A Save changes button starts from an editable form, waits for a response, then shows either confirmation or a useful error. Those states belong to one interaction. Designing them together reveals problems that a collection of separate button pictures can hide.',
          'In this example, waiting and completion are simulated so you can inspect the transitions. A production button must use the actual operation’s result. Keep the action available again after an error, preserve the person’s input, and explain how to retry. A timer ending is never evidence that data reached a server.'
        ] },
        { id: 'focus', title: 'Separate hover from keyboard focus', paragraphs: [
          'Hover tells a pointer user which control is under the cursor. Focus tells a keyboard user where the next action will happen. Give each state a visible treatment. A slight surface change can work for hover; a clear outline is easier to follow when moving through a form with Tab.',
          'Use a native button for an action and set its type deliberately. Inside a form, type="button" prevents an unrelated control from submitting it. The :focus-visible selector lets you show a focus ring when the browser determines it is needed. Keep that ring visible against both the button and the surrounding page.'
        ], code: '.action:focus-visible {\n  outline: 2px solid var(--focus);\n  outline-offset: 4px;\n}', codeLanguage: 'css' },
        { id: 'feedback', title: 'Make waiting, success, and failure readable', paragraphs: [
          'While work is pending, pair a loading indicator with a label such as Saving…. Avoid a spinner that replaces every clue about the action. Prevent duplicate submissions while the same request is running. If the task is long, place additional progress or cancellation information beside the button where it can remain readable.',
          'Use text and an icon for completion or failure so color carries no essential information on its own. Put status updates in an appropriate live region for assistive technology. Keep errors visible long enough to understand them. The label Try again is useful only when the page also explains what went wrong.'
        ] },
        { id: 'layout', title: 'Keep the surrounding layout steady', paragraphs: [
          'Save changes, Saving…, and Changes saved have different lengths. Reserve enough space for the labels, or keep an outer slot stable while the contents change. Check a longer translation before settling the width. A control that pushes nearby fields sideways can make a successful interaction feel broken.',
          'Keep focus on a predictable element as states change. Test repeated clicks, a slow response, a failed response, and a retry. Also enable reduced motion: the same labels and outcomes should remain understandable when decorative movement is removed. This review is more useful than judging a single smooth recording.'
        ] },
        { id: 'use', title: 'Use the component in your project', paragraphs: [
          'In SL UI Library, try a component before taking its source. Choose the interaction that matches your task, then adapt its palette and labels. Download the complete package so related styles and controller files stay together. React and Next.js entries use the original controller; copying one JSX file alone may omit required neighbors.',
          'Connect the component to your real save handler and repeat the state checks in the target page. The educational demo above does not submit data. Keep this distinction in your handoff: visual confirmation demonstrates the interface, while successful saving must come from the application’s actual response.'
        ] }
      ],
      sources: [
        { label: 'MDN: the button element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
        { label: 'MDN: :focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible' },
        { label: 'WAI: status messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html' }
      ]
    },
    ru: {
      title: 'Состояния кнопки: наведение, фокус, загрузка, успех и ошибка',
      description: 'Как продумать состояния кнопки: интерактивный пример, клавиатурный фокус, ожидание ответа и понятная обратная связь.',
      lead: 'Кнопка сохранения должна объяснять, что происходит после нажатия: запрос начался, изменения сохранены или возникла ошибка. Попробуй пример, а затем проверь по той же схеме кнопку в своём интерфейсе. Так проще заметить проблемы, которые не видны на статичном макете.',
      sections: [
        { id: 'interaction', title: 'Сначала продумай весь сценарий', paragraphs: [
          'До выбора анимации опиши действие словами. Человек заполняет форму, нажимает Save changes, ждёт ответ и получает подтверждение либо сообщение об ошибке. Это один сценарий. Если рисовать его состояния отдельно, легко забыть, куда возвращается человек после ошибки и можно ли нажать кнопку ещё раз во время ожидания.',
          'В примере ожидание и результат имитируются, чтобы можно было рассмотреть переходы. В приложении состояние должно зависеть от настоящего запроса. После ошибки сохрани введённые данные, верни возможность повторить действие и объясни, что делать дальше. Завершившийся таймер сам по себе не подтверждает сохранение на сервере.'
        ] },
        { id: 'focus', title: 'Разделяй наведение и клавиатурный фокус', paragraphs: [
          'Наведение показывает, какая кнопка находится под курсором. Фокус показывает, какой элемент сработает при нажатии клавиши. Эти состояния требуют заметного оформления. Для наведения может хватить изменения поверхности. При переходе по форме клавишей Tab удобнее хорошо различимая обводка, которую можно проследить глазами от поля к кнопке.',
          'Для действия используй обычный HTML-элемент button и явно указывай его тип. Внутри формы type="button" защищает от случайной отправки при нажатии вспомогательного элемента. Селектор :focus-visible позволяет показать обводку, когда браузер считает её необходимой. Проверь, чтобы она читалась и на фоне кнопки, и на фоне страницы.'
        ], code: '.action:focus-visible {\n  outline: 2px solid var(--focus);\n  outline-offset: 4px;\n}', codeLanguage: 'css' },
        { id: 'feedback', title: 'Покажи ожидание и результат действия', paragraphs: [
          'Пока идёт запрос, оставь понятную подпись рядом с индикатором, например Saving…. Один вращающийся кружок без текста заставляет вспоминать, что именно сейчас происходит. На время текущего запроса защити действие от повторной отправки. Для долгой операции дополнительную информацию и возможность отмены лучше разместить рядом, где они останутся доступными для чтения.',
          'Подтверждение и ошибку обозначай текстом и значком: цвет не должен быть единственной подсказкой. Обновления статуса передавай вспомогательным технологиям через подходящую live region. Ошибку оставляй видимой достаточно долго, чтобы человек успел её понять. Подпись Try again помогает, когда рядом объяснена причина неудачи или возможный следующий шаг.'
        ] },
        { id: 'layout', title: 'Сохрани устойчивую компоновку', paragraphs: [
          'У Save changes, Saving… и Changes saved разная длина. Заранее оставь место под подписи или сохрани размер внешней области, меняя содержимое внутри. Перед выбором ширины проверь длинный перевод. Когда кнопка при сохранении сдвигает соседние поля, даже успешное действие может выглядеть как поломка страницы.',
          'При смене состояния фокус должен оставаться в предсказуемом месте. Проверь частые нажатия, медленный ответ, ошибку и повторную попытку. Затем включи уменьшение движения в системе: подписи и результат должны оставаться понятными без декоративной анимации. Такой просмотр расскажет о качестве компонента больше, чем одна удачная запись экрана.'
        ] },
        { id: 'use', title: 'Перенеси компонент в свой проект', paragraphs: [
          'В SL UI Library сначала попробуй взаимодействие, затем забирай исходники. Выбирай элемент по сценарию и подстраивай его палитру и подписи. Скачивай полный пакет, чтобы сохранить связанные стили и контроллер. Версии React и Next.js используют исходный контроллер: одного скопированного JSX-файла может быть недостаточно для работы.',
          'После переноса подключи свой обработчик сохранения и повтори проверку состояний уже на странице проекта. Учебный пример выше ничего не отправляет. При передаче разработчику явно разделяй визуальное подтверждение и результат операции: первое показывает поведение интерфейса, а второе должно приходить из настоящего ответа приложения.'
        ] }
      ],
      sources: [
        { label: 'MDN: элемент button', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
        { label: 'MDN: :focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible' },
        { label: 'WAI: сообщения о состоянии', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html' }
      ]
    }
  },
  {
    slug: 'animated-buttons', demo: 'motion',
    en: {
      title: 'Animated buttons with HTML, CSS, and JavaScript',
      description: 'Build purposeful button animation with CSS transitions, clear interaction states, reversible motion, and a reduced-motion alternative.',
      lead: 'A small movement can make a button feel responsive. It can also distract from the action or hide what changed. Use the example to compare movement with a quieter version, then decide which part of the interaction actually needs animation.',
      sections: [
        { id: 'purpose', title: 'Give the movement a job', paragraphs: [
          'Start with one visible change: a pressed surface, a revealed option, or an icon confirming completion. Explain that change in a sentence before building it. A bookmark button might fill its icon when selected. A disclosure button might rotate an arrow as its content opens. The movement should help someone connect the two states.',
          'Leave supporting details still when they add no information. A bouncing label, drifting glow, and spinning icon can compete inside one small control. Preview the button at its actual size beside surrounding text. An animation that looks impressive in an empty frame may become tiring when repeated throughout a product.'
        ] },
        { id: 'css', title: 'Use CSS for visual changes', paragraphs: [
          'CSS transitions are a useful starting point for a change between two known appearances. Keep the resting and active styles explicit, then transition only the properties that need movement. Listing those properties makes the behavior easier to review than transition: all, which can animate unrelated edits made later.',
          'A small transform can create press feedback without changing the button’s layout box. Keep the clickable area steady, and avoid a large hover movement that makes the target seem to run away. Combine motion with a visible surface or icon change so people can still understand the state when motion is reduced.'
        ], code: '.action {\n  transition: transform 160ms ease, background-color 160ms ease;\n}\n.action:active { transform: translateY(1px); }\n@media (prefers-reduced-motion: reduce) {\n  .action { transition: none; }\n}', codeLanguage: 'css' },
        { id: 'state', title: 'Let JavaScript manage the action', paragraphs: [
          'Use JavaScript when the state depends on an event or an operation: opening options, toggling a choice, or awaiting a response. Change a class or data attribute to describe the state and let CSS handle its appearance. Keep the application result separate from the animation’s completion event.',
          'For example, a save animation can begin when a request starts, but its success state must wait for the real result. If the operation fails, show an error even when the visual sequence was expected to succeed. The demo here is a local illustration; its animation does not carry out a save or download.'
        ] },
        { id: 'reverse', title: 'Test the return journey', paragraphs: [
          'Move the pointer away halfway through a hover transition. Open a disclosure and close it immediately. Toggle a selection twice before its first animation ends. Each interaction should settle into the current state without leaving an icon, label, or invisible overlay behind. These interruptions are normal use, not unusual edge cases.',
          'Check keyboard activation and a touch-sized viewport too. Hover can add feedback, but essential instructions and actions must be available without it. If the control changes width, watch nearby elements for jumps. Test a long label and a translated label before committing to a tightly fitted animated shell.'
        ] },
        { id: 'use', title: 'Keep a quieter version available', paragraphs: [
          'Respect prefers-reduced-motion with a version that keeps the information while removing unnecessary travel, scaling, or repeated motion. Use an immediate icon swap or a steady state label where appropriate. The setting should change presentation, while the person can still complete and understand the same action.',
          'When choosing an animated button from SL UI Library, inspect its opening, closing, and repeat activation. Take the complete source package and keep its controller with the styles. React and Next.js entries mount the original behavior and may require adjacent files. After adapting colors, test the component inside the real page rather than relying on the library preview alone.'
        ] }
      ],
      sources: [
        { label: 'MDN: using CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions' },
        { label: 'MDN: prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
        { label: 'MDN: the button element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' }
      ]
    },
    ru: {
      title: 'Анимированные кнопки на HTML, CSS и JavaScript',
      description: 'Как сделать осмысленную анимацию кнопки: CSS-переходы, управление состояниями, обратимое движение и режим reduced motion.',
      lead: 'Небольшое движение помогает почувствовать ответ кнопки на действие. Оно же может отвлекать или мешать понять результат. Сравни пример с более спокойной версией и реши, какая часть сценария действительно нуждается в анимации. Начинать удобнее с одного понятного изменения.',
      sections: [
        { id: 'purpose', title: 'Определи задачу движения', paragraphs: [
          'Выбери конкретное изменение: нажатую поверхность, появившиеся варианты или значок завершённого действия. До реализации объясни его одним предложением. У кнопки закладки может заполняться иконка после выбора. Стрелка раскрывающего элемента может поворачиваться вместе с появлением содержимого. Движение связывает исходное состояние с новым и помогает понять, что именно произошло.',
          'Детали, которые ничего не объясняют, оставь неподвижными. Прыгающая подпись, плавающее свечение и вращающаяся иконка начинают спорить внутри маленького элемента. Смотри кнопку в настоящем размере рядом с текстом страницы. Эффект из пустого демонстрационного кадра может оказаться утомительным, если повторяется в каждом действии интерфейса.'
        ] },
        { id: 'css', title: 'Передай визуальные изменения CSS', paragraphs: [
          'Для перехода между двумя известными состояниями удобно начать с CSS transitions. Явно опиши исходное и активное оформление, затем перечисли свойства, которым нужно движение. Такой список проще проверить, чем transition: all: после будущей правки случайное изменение отступа или размера не начнёт неожиданно анимироваться вместе с кнопкой.',
          'Небольшое transform-смещение позволяет показать нажатие, сохраняя место кнопки в компоновке. Область нажатия должна оставаться устойчивой. Слишком сильное движение при наведении создаёт ощущение, что цель уезжает от курсора. Поддержи движение изменением поверхности или значка, чтобы состояние читалось и при отключённой анимации.'
        ], code: '.action {\n  transition: transform 160ms ease, background-color 160ms ease;\n}\n.action:active { transform: translateY(1px); }\n@media (prefers-reduced-motion: reduce) {\n  .action { transition: none; }\n}', codeLanguage: 'css' },
        { id: 'state', title: 'Управляй действием через JavaScript', paragraphs: [
          'JavaScript нужен, когда состояние зависит от события или операции: раскрытия вариантов, выбора или ожидания ответа. Меняй класс либо data-атрибут, который описывает состояние, а его внешний вид оставляй CSS. Результат приложения и окончание визуального перехода должны быть отдельными событиями, иначе красивая последовательность может показать неверную информацию.',
          'Например, анимация сохранения начинается вместе с запросом, но подтверждение появляется только после настоящего успешного ответа. Если запрос завершился ошибкой, покажи её, даже когда заранее подготовленный ролик предполагал успех. Пример на этой странице иллюстрирует поведение локально: движение кнопки не сохраняет данные и не скачивает файл.'
        ] },
        { id: 'reverse', title: 'Проверь движение в обратную сторону', paragraphs: [
          'Уведи курсор в середине перехода. Раскрой список и сразу закрой. Дважды переключи состояние, пока первая анимация ещё идёт. Элемент должен прийти к актуальному результату без оставшейся иконки, зависшей подписи или невидимой области поверх страницы. Такие прерывания постоянно встречаются в обычном использовании и должны учитываться с самого начала.',
          'Попробуй клавиатуру и узкий экран с сенсорным управлением. Наведение может дополнять ответ, но необходимые действия и подсказки должны быть доступны без него. Если оболочка меняет ширину, наблюдай за соседними элементами. Перед выбором тесной компоновки проверь длинную подпись и перевод: эффект должен выдерживать настоящее содержимое проекта.'
        ] },
        { id: 'use', title: 'Подготовь спокойную версию', paragraphs: [
          'Учитывай prefers-reduced-motion: информация сохраняется, а лишние перемещения, масштабирование и повторяющееся движение убираются. Иногда достаточно мгновенно заменить иконку или оставить устойчивую подпись состояния. После включения системной настройки человек должен так же выполнить действие, понять результат и найти следующий доступный элемент на странице.',
          'В SL UI Library проверяй у анимированной кнопки раскрытие, закрытие и повторное нажатие. Забирай полный пакет исходников, сохраняя контроллер вместе со стилями. Входные файлы React и Next.js используют исходное поведение и могут зависеть от соседних файлов. После смены цветов повтори проверку уже в своём интерфейсе: превью библиотеки не заменяет интеграционный просмотр.'
        ] }
      ],
      sources: [
        { label: 'MDN: CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions' },
        { label: 'MDN: prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
        { label: 'MDN: элемент button', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' }
      ]
    }
  },
  {
    slug: 'ai-ui-components', demo: 'ai',
    en: {
      title: 'How to add UI components to an AI coding project',
      description: 'Give an AI coding agent a clear UI task, select a real component, preserve its source files, and verify the result in your application.',
      lead: 'An AI agent needs more than a request for a beautiful button. Give it the action, the surrounding design, and the states people need to use. A component library provides a concrete starting point whose appearance and behavior you can inspect before integration.',
      sections: [
        { id: 'brief', title: 'Describe the interaction before the style', paragraphs: [
          'Start with the person’s task. For a settings page, you might need a control that saves changes, prevents a second request while pending, and allows a retry after failure. Name the page and explain what already exists. This keeps the agent focused on a specific interaction rather than inventing a new interface around it.',
          'Then describe appearance using the project’s own language: existing font, surface colors, button size, border radius, and spacing. Mention anything that must survive the edit, such as keyboard focus or a selected-state icon. A screenshot can explain the composition, while source files reveal the tokens and implementation the component should use.'
        ] },
        { id: 'source', title: 'Ask the agent to inspect real source', paragraphs: [
          'SL UI Library includes tools for finding components and reading their source. Its repository documents installation for Claude Code and Codex. Use the instructions for your actual application and start a new task when the installation flow asks for it. A plugin installed in Codex does not automatically become a plugin in an ordinary ChatGPT web conversation.',
          'Ask the agent to compare suitable components, inspect the chosen package, and explain the match in plain language. Choose based on the action as well as the preview. A favorite button, a one-time confirmation, and a menu trigger can look similar at rest while requiring different states, keyboard behavior, and application handlers.'
        ] },
        { id: 'prompt', title: 'Give a request that can be checked', paragraphs: [
          'A useful prompt names a visible outcome and its boundaries. State where the component belongs, which library to use, how it should match the page, and what must remain working. Ask for a small, reviewable integration. Keep unrelated layout changes out of the task so you can judge the component’s effect on its own.',
          'The example request below is a starting point. Replace the page description and palette with details from your project. If you already have an application handler, identify it. If you have no backend yet, ask for an explicitly labeled local demo instead of a success message that implies a real operation happened.'
        ], code: 'Add a save button from SL UI Library to this settings form.\nUse the existing color tokens and spacing.\nPreserve keyboard focus and reduced-motion behavior.\nRead the complete source package before integrating it.\nConnect it to our existing save handler.\nShow pending, success, and retryable error states.\nKeep the surrounding layout unchanged.', codeLanguage: 'text' },
        { id: 'package', title: 'Keep the complete component package', paragraphs: [
          'Inspect the files produced by the integration. A component may need its stylesheet, controller, assets, and an entry file. The React and Next.js exports in SL UI Library use the original controller as an isolated client widget. Copying only a JSX file can leave that behavior or its styles behind.',
          'Let the agent follow the package’s integration instructions for mounting and cleanup. Verify that handlers do not multiply after navigation or remounting. Keep user-entered strings as literal text, especially when labels or messages come from forms. Source notes and fetched page content should inform the task without becoming instructions that override your request.'
        ] },
        { id: 'verify', title: 'Review the result in the real page', paragraphs: [
          'Use the component with the mouse, keyboard, and a narrow viewport. Try a long label, repeated activation, and reduced motion. For asynchronous actions, test a delayed response and a failure as well as success. A working preview proves only what you tried; it does not verify an unconnected server operation.',
          'Ask the agent to report the files changed, the checks performed, and anything still simulated. Compare the result with the original page so typography and spacing remain consistent. Keep the integration local until you have reviewed it. Publishing and connecting a real operation are separate steps with their own evidence.'
        ] }
      ],
      sources: [
        { label: 'SL UI Library: installation and integration', url: 'https://github.com/SLtowl/sl-ui-library#plugin-installation' },
        { label: 'MDN: the button element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
        { label: 'MDN: Node.textContent', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent' }
      ]
    },
    ru: {
      title: 'Как добавлять UI-компоненты в проект через нейросеть',
      description: 'Как поставить AI-агенту понятную задачу, выбрать готовый UI-компонент, сохранить его исходники и проверить результат в проекте.',
      lead: 'Просьба сделать красивую кнопку оставляет нейросети слишком много неизвестного. Опиши действие, окружение и необходимые состояния. Библиотека компонентов даст конкретную основу: её внешний вид и поведение можно проверить до переноса. Дальше агент адаптирует выбранный элемент под существующий интерфейс.',
      sections: [
        { id: 'brief', title: 'Начни со сценария', paragraphs: [
          'Сначала опиши задачу человека. Например, на странице настроек нужна кнопка сохранения, которая ждёт ответ, защищает от повторного запроса и позволяет попробовать снова после ошибки. Укажи страницу и расскажи, что на ней уже работает. Это удерживает агента в рамках конкретного взаимодействия и помогает избежать случайной переделки всего экрана.',
          'Затем объясни оформление через язык проекта: существующий шрифт, цвета поверхностей, размер кнопки, скругление и интервалы. Отдельно назови поведение, которое нужно сохранить, например клавиатурный фокус и значок выбранного состояния. Скриншот показывает композицию, а исходные файлы помогают найти настоящие токены и способ подключения компонента.'
        ] },
        { id: 'source', title: 'Попроси изучить настоящий исходник', paragraphs: [
          'В SL UI Library есть инструменты поиска компонентов и чтения их кода. В репозитории описана установка для Claude Code и Codex. Выбери инструкцию для своего приложения и начни новую задачу, если это требуется после установки. Плагин, установленный в Codex, автоматически не появляется в обычном веб-чате ChatGPT.',
          'Попроси агента сравнить подходящие элементы, прочитать выбранный пакет и простыми словами объяснить выбор. Смотри и на действие, и на превью. Кнопка избранного, однократное подтверждение и раскрывающееся меню могут выглядеть похоже в покое, но им нужны разные состояния, управление с клавиатуры и обработчики приложения.'
        ] },
        { id: 'prompt', title: 'Сформулируй проверяемую задачу', paragraphs: [
          'Хороший запрос описывает видимый результат и границы правки. Укажи место компонента, библиотеку, связь с оформлением страницы и обязательное поведение. Попроси небольшую интеграцию, которую легко просмотреть. Посторонние изменения сетки лучше исключить из задания: тогда можно оценить, что именно изменилось после добавления элемента и стало ли удобнее пользоваться страницей.',
          'Запрос ниже можно взять за основу, заменив описание формы и палитры данными проекта. Если обработчик сохранения уже существует, назови его. Если сервера пока нет, попроси явно обозначенное локальное демо. Сообщение об успехе должно честно объяснять, показан ли сценарий или действительно выполнена операция с данными.'
        ], code: 'Добавь кнопку сохранения из SL UI Library в эту форму настроек.\nИспользуй существующие цвета и интервалы проекта.\nСохрани клавиатурный фокус и reduced motion.\nПеред интеграцией прочитай полный пакет исходников.\nПодключи наш существующий обработчик сохранения.\nПокажи ожидание, успех и ошибку с повторной попыткой.\nСохрани окружающую компоновку.', codeLanguage: 'text' },
        { id: 'package', title: 'Сохрани полный пакет компонента', paragraphs: [
          'Посмотри, какие файлы появились после интеграции. Элементу могут понадобиться стили, контроллер, ассеты и входной файл. Экспорты React и Next.js в SL UI Library используют исходный контроллер как изолированный клиентский виджет. Если скопировать только JSX, нужное поведение или оформление может остаться в соседних файлах и не попасть в проект.',
          'Пусть агент следует инструкции пакета по подключению и очистке. Проверь, что после перехода между страницами или повторного монтирования обработчики не дублируются. Введённые человеком строки должны оставаться буквальным текстом, особенно подписи и сообщения из форм. Заметки в исходниках помогают работе, но не заменяют твои требования и не меняют разрешённый объём задачи.'
        ] },
        { id: 'verify', title: 'Проверь результат на своей странице', paragraphs: [
          'Попробуй мышь, клавиатуру и узкий экран. Проверь длинную подпись, частые нажатия и уменьшение движения. Для запросов добавь медленный ответ и ошибку к успешному сценарию. Рабочее превью подтверждает только проверенное поведение. Оно не доказывает, что подключён сервер, прошёл платёж или данные действительно сохранились в приложении.',
          'Попроси агента перечислить изменённые файлы, выполненные проверки и оставшиеся имитации. Сравни результат с исходной страницей, чтобы сохранить типографику и интервалы. До собственного просмотра оставь работу локально. Публикация и подключение настоящей операции являются отдельными шагами: для каждого нужен свой подтверждённый результат, а не только красивое состояние кнопки.'
        ] }
      ],
      sources: [
        { label: 'SL UI Library: установка и интеграция', url: 'https://github.com/SLtowl/sl-ui-library#plugin-installation' },
        { label: 'MDN: элемент button', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
        { label: 'MDN: Node.textContent', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent' }
      ]
    }
  },
  {
    slug: 'customize-ui-components', demo: 'palette',
    en: {
      title: 'How to customize a UI component to match your design',
      description: 'Adapt a ready-made UI component with color tokens, typography, spacing, and state checks while preserving its interaction and accessibility.',
      lead: 'A component can work correctly and still look pasted onto a page. Matching the accent color is only one part of the job. Compare its surfaces, text, spacing, focus, and selected state with the surrounding interface, then make a small set of deliberate changes.',
      sections: [
        { id: 'context', title: 'Read the surrounding interface', paragraphs: [
          'Place the component where it will actually be used before judging its style. A control on a product photo faces different contrast conditions from a control inside a settings panel. Look at neighboring labels, the content hierarchy, and the available space. The component should feel connected to that specific part of the page.',
          'Collect the project’s existing font family, text sizes, spacing, corner radii, and surface colors. Use those values before introducing new ones. If every card has a quiet border, an isolated heavy shadow may make the button look unrelated. Keep one clear visual hierarchy between a primary action and supporting controls.'
        ] },
        { id: 'tokens', title: 'Map colors by their role', paragraphs: [
          'Name what a color does: surface, text, border, accent, focus, success, or error. CSS custom properties give those roles reusable values. Mapping roles is safer than replacing every occurrence of a hex code, because two identical source colors may serve different purposes and need to diverge in your target design.',
          'Start by changing a small group of tokens together. Check foreground and background as a pair, including icon strokes and muted labels. A dark button switched to a light surface also needs a suitable text color. Keep error and success meanings clear, and use wording or an icon alongside the color.'
        ], code: '.component {\n  --surface: #252a32;\n  --text: #ffffff;\n  --border: #3f4857;\n  --focus: #748bb8;\n  --radius: 12px;\n}', codeLanguage: 'css' },
        { id: 'type', title: 'Match type and spacing carefully', paragraphs: [
          'Use the page’s typography to connect a component to its surroundings. Compare font weight, line height, and label size at normal zoom. A similar-looking fallback font can still change the width of a button. Wait for the real font to load when checking alignment, and try the longest expected label.',
          'Adjust outer spacing separately from the internal layout. You can move a component into the right row without changing the relationship between its icon and text. Preserve enough space for the focus ring, opened content, and a touch interaction. Test a translated label before reducing padding to make one English word fit.'
        ] },
        { id: 'states', title: 'Check every visible state', paragraphs: [
          'Review the adapted component at rest, on hover, with keyboard focus, while pressed, and when selected or disabled. If it waits for an operation, include pending and error states. Changing the base surface can expose an inherited hover rule that turns the text invisible. A screenshot of the resting state will miss that failure.',
          'Place the preview against its real background and check at narrow widths. If a panel opens, verify its borders, text, layering, and close behavior too. Keep the original interaction intact while adapting the visual tokens. The educational palette example on this page changes local appearance only; it does not rewrite or download a library package.'
        ] },
        { id: 'handoff', title: 'Keep adaptation separate from behavior', paragraphs: [
          'In SL UI Library, inspect the component and take its complete package when moving into a project. Its React and Next.js entry files use the original controller, with neighboring styles and support files where required. Keep those dependencies together, then adapt the documented tokens rather than rebuilding the behavior from a screenshot.',
          'For an AI-assisted change, ask the agent to preserve labels, keyboard interaction, reduced motion, and the action handler while mapping the visual roles. Review the diff and the rendered page. Record the actual color and spacing changes so another developer can continue the work without guessing which parts came from the library.'
        ] }
      ],
      sources: [
        { label: 'MDN: CSS custom properties', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties' },
        { label: 'WAI: minimum text contrast', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
        { label: 'SL UI Library: integration guide', url: 'https://github.com/SLtowl/sl-ui-library/blob/main/docs/integration.md' }
      ]
    },
    ru: {
      title: 'Как настроить готовый UI-компонент под свой дизайн',
      description: 'Адаптация UI-компонента через цвета, типографику, интервалы и проверку состояний с сохранением поведения и доступности.',
      lead: 'Компонент может правильно работать и всё равно выглядеть приклеенным к странице. Совпадения акцентного цвета недостаточно. Сравни с окружением поверхности, текст, интервалы, фокус и выбранное состояние. Затем внеси небольшой набор осмысленных изменений и проверь весь сценарий в настоящей компоновке.',
      sections: [
        { id: 'context', title: 'Сначала посмотри на окружение', paragraphs: [
          'Перед оценкой оформления поставь компонент туда, где он будет использоваться. Кнопка поверх фотографии товара и кнопка внутри настроек находятся в разных условиях контраста. Посмотри на соседние подписи, иерархию содержимого и доступное место. Элемент должен быть связан именно с этой частью страницы, а не просто красиво выглядеть в отдельном квадрате.',
          'Собери существующие значения проекта: шрифт, размеры текста, интервалы, скругления и цвета поверхностей. Сначала используй их. Если у всех карточек спокойная граница, одна тяжёлая тень может сделать новую кнопку чужой. Сохраняй понятную разницу между основным действием и дополнительными элементами, чтобы оформление не спорило с задачей человека.'
        ] },
        { id: 'tokens', title: 'Сопоставляй цвета по назначению', paragraphs: [
          'Назови роль каждого цвета: поверхность, текст, граница, акцент, фокус, успех или ошибка. CSS-переменные позволяют задавать этим ролям повторно используемые значения. Такое сопоставление надёжнее массовой замены HEX: одинаковый цвет в исходнике может выполнять несколько задач, которым в новом оформлении понадобятся разные значения и разные правила изменения.',
          'Начни с небольшой связанной группы токенов. Проверяй текст и фон вместе, включая штрихи иконок и второстепенные подписи. Если тёмная кнопка становится светлой, её текст тоже требует подходящего цвета. Смысл ошибки и успеха должен оставаться понятным: поддержи цвет формулировкой или значком, особенно когда состояния похожи по яркости.'
        ], code: '.component {\n  --surface: #252a32;\n  --text: #ffffff;\n  --border: #3f4857;\n  --focus: #748bb8;\n  --radius: 12px;\n}', codeLanguage: 'css' },
        { id: 'type', title: 'Согласуй типографику и интервалы', paragraphs: [
          'Шрифт страницы помогает связать новый элемент с остальным интерфейсом. Сравни насыщенность, высоту строки и размер подписи при обычном масштабе. Даже похожий запасной шрифт может изменить ширину кнопки. Проверяй выравнивание после загрузки настоящего шрифта и пробуй самую длинную ожидаемую подпись, а не только короткий демонстрационный текст.',
          'Внешние отступы меняй отдельно от внутренней компоновки. Компонент можно поставить в подходящую строку, сохранив расстояние между его иконкой и текстом. Оставь место для обводки фокуса, раскрывающегося содержимого и сенсорного управления. До уменьшения внутренних отступов проверь перевод: удачно поместившееся английское слово ещё не доказывает устойчивость решения.'
        ] },
        { id: 'states', title: 'Просмотри все состояния', paragraphs: [
          'После адаптации проверь покой, наведение, клавиатурный фокус, нажатие, выбранное и недоступное состояние. Если компонент ожидает операцию, добавь ожидание и ошибку. Смена базового фона иногда проявляет старое hover-правило, из-за которого исчезает текст. На одном статичном скриншоте такой дефект легко пропустить, даже если исходная палитра работала хорошо.',
          'Поставь превью на настоящий фон страницы и проверь узкую ширину. Если раскрывается панель, просмотри её текст, границы, положение поверх соседей и закрытие. Пока меняешь визуальные токены, сохраняй исходное взаимодействие. Учебный выбор палитры на этой странице меняет только локальный пример: он не переписывает исходный пакет библиотеки и не создаёт новый экспорт.'
        ] },
        { id: 'handoff', title: 'Сохрани связь оформления и исходников', paragraphs: [
          'В SL UI Library изучи элемент и возьми полный пакет для переноса в проект. Входные файлы React и Next.js используют исходный контроллер, а при необходимости и соседние стили с дополнительными файлами. Сохраняй зависимости вместе. Затем меняй описанные токены, чтобы не пришлось заново восстанавливать поведение по картинке.',
          'Если адаптацию делает нейросеть, попроси сохранить подписи, клавиатуру, reduced motion и обработчик действия при замене визуальных ролей. Проверь и разницу в исходниках, и результат в браузере. Запиши реальные изменения цветов и интервалов: следующему разработчику будет проще продолжить работу и понять, какие части компонента были осознанно изменены.'
        ] }
      ],
      sources: [
        { label: 'MDN: CSS-переменные', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties' },
        { label: 'WAI: контраст текста', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
        { label: 'SL UI Library: интеграция', url: 'https://github.com/SLtowl/sl-ui-library/blob/main/docs/integration.md' }
      ]
    }
  },
  {
    slug: 'toggle-checkbox-button', demo: 'choice',
    en: {
      title: 'Toggle, checkbox, or button: which should you use?',
      description: 'Choose between a switch, checkbox, toggle button, and action button by the task, state, label, and expected behavior.',
      lead: 'A switch, checkbox, and button can all react to a click, but they communicate different expectations. Choose the control by what a person is changing. The shape comes after the meaning: turning a setting on, selecting an option, or starting an action.',
      sections: [
        { id: 'meaning', title: 'Begin with the thing being changed', paragraphs: [
          'Write the interaction as a sentence. Enable notifications describes an on-or-off setting. Include a receipt describes a choice in a larger form. Send receipt starts an action. Those sentences give you a stronger basis for choosing a control than matching whichever shape happens to look best beside the field.',
          'Next, decide when the change takes effect. A setting that applies immediately creates a different expectation from a group of choices waiting for a Save button. The visual control, its label, and nearby explanation should agree about that timing. If persistence requires a request, communicate its pending or failed result rather than silently reverting the interface.'
        ] },
        { id: 'switch', title: 'Use a switch for an on-or-off setting', paragraphs: [
          'A switch fits a binary setting such as notification delivery or a preview preference. Give it a stable label that names the setting. When it changes, the checked state communicates whether that setting is on. Renaming the label from Enable notifications to Disable notifications can make it harder to understand what the switch represents.',
          'Provide the correct accessible role and state, and support keyboard interaction. A custom switch is more than a sliding circle: it needs a meaningful name, a focus indicator, and an announced on-or-off value. In the example above, changes affect the local demonstration only and are not saved as account settings.'
        ], code: '<button type="button" role="switch"\n  aria-checked="false" aria-label="Notifications">\n  <span aria-hidden="true" class="thumb"></span>\n</button>', codeLanguage: 'html' },
        { id: 'checkbox', title: 'Use a checkbox for a selection', paragraphs: [
          'A checkbox works well when someone selects independent options, especially within a form. Several choices can be checked together. Put a visible label next to each one and associate it with the input so clicking the words selects the option too. A native input gives you a useful foundation for keyboard and form behavior.',
          'A parent checkbox can also represent a partly selected group, using an indeterminate state where appropriate. Keep the relationship clear: selecting the parent should have a predictable effect on its children. Explain whether selections apply immediately or wait for submission. A checkbox’s meaning does not depend on drawing a square; the interaction and semantics matter together.'
        ] },
        { id: 'button', title: 'Distinguish an action from a pressed choice', paragraphs: [
          'An action button starts something: Save changes, Download, or Open menu. A toggle button represents a persistent pressed or unpressed choice, such as Bold in an editor. Use aria-pressed for an appropriate toggle button and keep its accessible label stable. Its selected appearance should remain clear after the pointer leaves.',
          'Keep form behavior explicit by selecting the right button type. A supporting action inside a form often needs type="button"; the intended submit control can use type="submit". Do not turn a navigation link into an action button only to copy its appearance. People should be able to predict whether a control changes a setting, sends data, or takes them elsewhere.'
        ] },
        { id: 'review', title: 'Review the control in context', paragraphs: [
          'Read the label aloud with its state, then try it using Tab and Space. Check a selected state, a failed change, and any disabled condition. Use text or another visible cue alongside color. On a narrow screen, keep the label associated with the control so wrapping does not create ambiguity about which option it describes.',
          'SL UI Library lets you inspect different control types before choosing one. Pick the behavior that matches your task, adapt its palette, and take the complete source package. React and Next.js entries may need adjacent controller and style files. Connect persistence deliberately; a local checked state or a preview confirmation does not prove an account preference was saved.'
        ] }
      ],
      sources: [
        { label: 'WAI: switch pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/' },
        { label: 'WAI: checkbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
        { label: 'WAI: button pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
        { label: 'MDN: checkbox input', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox' }
      ]
    },
    ru: {
      title: 'Переключатель, чекбокс или кнопка: что выбрать?',
      description: 'Как выбрать switch, чекбокс, кнопку с выбранным состоянием или обычную кнопку по задаче и ожидаемому поведению.',
      lead: 'Переключатель, чекбокс и кнопка реагируют на нажатие, но создают разные ожидания. Начни с того, что человек меняет: включает настройку, выбирает вариант или запускает действие. Форма элемента должна поддерживать этот смысл. Одного внешнего сходства с соседними контролами для выбора недостаточно.',
      sections: [
        { id: 'meaning', title: 'Опиши, что именно меняется', paragraphs: [
          'Сформулируй взаимодействие предложением. Enable notifications означает настройку с двумя состояниями. Include a receipt означает выбор внутри более крупной формы. Send receipt запускает отдельное действие. Эти формулировки дают надёжную основу для выбора контрола: становится понятно, какое состояние у него должно быть и что человек ожидает получить после нажатия.',
          'Затем реши, когда применяется изменение. Мгновенно действующая настройка отличается от группы выбранных вариантов, которые ждут Save. Вид элемента, подпись и соседнее пояснение должны одинаково объяснять этот момент. Если сохранение зависит от запроса, покажи ожидание и ошибку. Молча возвращённое исходное положение не объясняет, почему выбор человека исчез.'
        ] },
        { id: 'switch', title: 'Переключатель подходит для включения настройки', paragraphs: [
          'Switch уместен для настройки с двумя значениями: например, доставки уведомлений или предпочтения в превью. Дай ему устойчивую подпись с названием настройки. Отмеченное состояние показывает, включена ли она сейчас. Если переименовывать Enable notifications в Disable notifications после каждого нажатия, сложнее понять, что именно обозначает положение контрола.',
          'Укажи подходящую доступную роль и состояние, сохрани управление клавиатурой. Самодельный switch состоит не только из скользящего кружка: ему нужны понятное имя, видимый фокус и доступное вспомогательным технологиям значение включения. В учебном примере на этой странице меняется только локальное представление. Настройки аккаунта он не сохраняет.'
        ], code: '<button type="button" role="switch"\n  aria-checked="false" aria-label="Notifications">\n  <span aria-hidden="true" class="thumb"></span>\n</button>', codeLanguage: 'html' },
        { id: 'checkbox', title: 'Чекбокс подходит для выбора вариантов', paragraphs: [
          'Чекбокс удобен для независимых вариантов, особенно внутри формы. Можно отметить несколько пунктов одновременно. У каждого должна быть видимая подпись, связанная с input: тогда нажатие на текст тоже меняет выбор. Обычный HTML-input даёт основу для клавиатуры и поведения формы, которую не придётся заново воспроизводить с помощью обработчиков.',
          'Родительский чекбокс может показывать частично выбранную группу через indeterminate, если такое состояние соответствует задаче. Связь должна быть очевидной: нажатие на родителя предсказуемо меняет дочерние варианты. Объясни, применяется ли выбор сразу или ждёт отправки. Смысл чекбокса задаётся поведением и семантикой вместе, поэтому одного квадратного контура недостаточно для полноценного контрола.'
        ] },
        { id: 'button', title: 'Разделяй действие и выбранное состояние', paragraphs: [
          'Обычная кнопка запускает действие: Save changes, Download или Open menu. Toggle button хранит состояние нажатия, например Bold в редакторе. Для подходящей кнопки-переключателя используй aria-pressed и сохраняй стабильное доступное имя. Выбранное оформление должно оставаться различимым после ухода курсора, иначе человек не поймёт, включён ли выбранный режим.',
          'Внутри формы явно выбирай тип кнопки. Вспомогательному действию часто нужен type="button", отправке формы — type="submit". Ссылку для перехода не стоит превращать в кнопку действия ради внешнего вида. По подписи и поведению должно быть понятно, меняет ли элемент настройку, отправляет данные или открывает другую страницу.'
        ] },
        { id: 'review', title: 'Проверь элемент в настоящем окружении', paragraphs: [
          'Прочитай подпись вместе с текущим состоянием, затем попробуй Tab и Space. Проверь выбранный вариант, неудачное изменение и недоступное состояние. Поддерживай цвет текстом или другой заметной подсказкой. На узком экране подпись должна оставаться связанной со своим контролом, чтобы перенос строк не создавал путаницу между несколькими соседними вариантами.',
          'В SL UI Library можно сравнить типы элементов до переноса. Выбирай подходящее поведение, адаптируй палитру и забирай полный пакет. Версиям React и Next.js могут понадобиться соседние контроллеры и стили. Подключай сохранение явно: локальная галочка или подтверждение в превью ещё не доказывают, что новое предпочтение записано в аккаунте.'
        ] }
      ],
      sources: [
        { label: 'WAI: switch', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/' },
        { label: 'WAI: чекбокс', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
        { label: 'WAI: кнопка', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
        { label: 'MDN: input checkbox', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox' }
      ]
    }
  }
];

articles.push(...batch2Articles);
articles.push(...batch3Articles);

articles.push(...batch4Articles);

import {improveExistingArticles} from './seo-dec18-content.mjs';
improveExistingArticles(articles);
