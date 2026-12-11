// Keep section anchors and host-side examples identical in both languages.
const typeSources = [
  {label:'MDN: line-height',url:'https://developer.mozilla.org/en-US/docs/Web/CSS/line-height'},
  {label:'WAI: Text spacing',url:'https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html'},
  {label:'WAI: Resize text',url:'https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html'}
];
const filterSources = [
  {label:'WAI: Combobox pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'},
  {label:'WAI: Checkbox pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/'},
  {label:'MDN: Map',url:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'}
];
const commandSources = [
  {label:'WAI: Combobox pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'},
  {label:'WAI: Tooltip pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/'},
  {label:'MDN: KeyboardEvent.isComposing',url:'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'}
];
const pageSources = [
  {label:'MDN: aria-current',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current'},
  {label:'MDN: Working with the History API',url:'https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API'},
  {label:'WAI: Page structure and regions',url:'https://www.w3.org/WAI/tutorials/page-structure/regions/'}
];
const confirmSources = [
  {label:'WAI: Modal dialog pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'},
  {label:'WAI: Error prevention for transactions and data',url:'https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html'},
  {label:'MDN: The status role',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role'}
];
const applyType = `function applyTypography(sample, settings) {
  sample.style.fontSize = settings.fontSize + "px";
  sample.style.lineHeight = String(settings.lineHeight);
}`;
const applyConditions = `function matchesConditions(task, conditions) {
  return conditions.every(({ field, operator, value }) =>
    operator === "is" && task[field] === value
  );
}`;
const executeAction = `async function runSelectedAction(label, handlers) {
  const handler = handlers.get(label);
  if (!handler) throw new Error("Unknown action");
  return await handler();
}`;
const pageBounds = `function pageBounds(total, pageSize, requestedPage) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages, Math.max(1, requestedPage));
  return { page, pages, start: (page - 1) * pageSize };
}`;
const archiveDecision = `function archivePolicy({ reversible, affectsOthers, count }) {
  return !reversible || affectsOthers || count > 1
    ? "confirm"
    : "offer-undo";
}`;

export const batch4Articles = [
  {
    slug:'typography-sliders',demo:'typography',
    relatedSlugs:['sliders-and-number-inputs','customize-ui-components'],
    en:{
      title:'Font size and line height sliders for a readable text preview',shortTitle:'Typography sliders',
      description:'Build a typography preview with real Font size and Line height controls. Compare pixels and unitless leading, preserve user text, and test wrapping and zoom.',
      lead:'A font size slider changes more than a number. A heading wraps, a card grows, and the next paragraph moves. Try Font size and Line height below, then use the same checks when you build a text editor or a reading preferences panel.',
      sections:[
        {id:'size',title:'Look at the text while changing its size',paragraphs:[
          'Move Font size from its starting value of 20 px toward 32 px. The component changes the actual sample text, rather than scaling a picture of it. Its range runs from 12 to 32 px in whole pixels. Focus the native range input and use the arrow keys to compare nearby values without trying to place a pointer precisely.',
          'Choose a sample that resembles the content people will edit. A short slogan can look comfortable while a paragraph becomes crowded. Include a long word, punctuation, and the alphabet the product uses. Keep the preview container at the width of the intended destination so line wrapping reveals a layout problem before someone applies the setting.'
        ]},
        {id:'leading',title:'Keep line height separate from font size',paragraphs:[
          'Line height starts at 1.50× and moves between 1.10× and 2.00× in steps of 0.05. Its three-line sample makes the spacing easy to compare. The value is a ratio: at a font size of 20 px, a line height of 1.5 gives a 30 px line box. It does not add 1.5 px between paragraphs.',
          'The two examples are independent controls, with their own samples. For one combined editor, store font size and line height separately and apply both to the same text as in the host-side helper below. A unitless line height lets the line box follow a changed font size. Paragraph margins remain a separate setting; adjusting leading should not silently rewrite them.'
        ],code:applyType,codeLanguage:'js'},
        {id:'content',title:'Preview the content people actually need to read',paragraphs:[
          'Both controls accept a text option and return their value with the sample text in state. The original controller inserts that text as literal content. Preserve that behavior when a person pastes a quote, Cyrillic, or angle brackets. A typography preference should never turn the preview text into executable markup.',
          'Try a heading and a paragraph separately before choosing a default. A heading may need tight leading; a paragraph needs enough separation to track the next line. Keep the full sample available when the panel is narrow. Clipping its bottom or hiding overflow can disguise the very collision that the preview is meant to reveal.'
        ]},
        {id:'preferences',title:'Decide whether the setting is a draft or a preference',paragraphs:[
          'In an editor, moving the slider can update a local draft immediately while an explicit Apply action commits the document setting. In a reading panel, the change may be a personal preference. Name that scope near the controls. A reader should know whether the new size changes their view, the exported document, or what everyone else sees.',
          'The Glass examples change local sample text. Persisting a preference or modifying a document requires host code. If saving fails, keep the edited choice available and explain what remains unsaved. Keep browser zoom working alongside the preference; increasing the application’s text size is not a substitute for the browser’s own enlargement controls.'
        ]},
        {id:'review',title:'Test wrapping, spacing overrides, and reversal',paragraphs:[
          'Check both endpoints and move back quickly. Compare keyboard steps with pointer dragging and repeat at a narrow viewport. Increase browser zoom and check the labels, numeric readout, and full sample. Run the same sequence with reduced motion enabled. The chosen value and the text must stay understandable while decorative motion is reduced.',
          'Also test user text-spacing overrides. WCAG’s text-spacing guidance concerns content surviving changed spacing; it does not require every paragraph to start at one prescribed line height. Look for cut-off lines, overlapping controls, and a missing way to return to a previous choice. Reset should restore the local example without pretending it saved a document.'
        ]}
      ],sources:typeSources
    },
    ru:{
      title:'Ползунки размера шрифта и межстрочного интервала: читаемое превью',shortTitle:'Настройки типографики',
      description:'Настраивай настоящий текст с помощью Font size и Line height: пиксели, относительный интервал, переносы строк и проверка увеличения страницы.',
      lead:'Ползунок размера шрифта меняет не только число. Заголовок переносится, карточка растёт, следующий абзац сдвигается. Попробуй Font size и Line height ниже, а затем повтори эти проверки в редакторе текста или панели настроек чтения.',
      sections:[
        {id:'size',title:'Смотри на текст, пока меняешь размер',paragraphs:[
          'Передвинь Font size от исходных 20 px к 32 px. Компонент меняет размер настоящего текста, а не масштабирует его изображение. Диапазон составляет от 12 до 32 px с шагом в один пиксель. Переведи фокус на нативный ползунок и сравни соседние значения стрелками: для этого не нужно точно попадать указателем в нужную точку.',
          'Возьми образец, похожий на будущий контент. Короткий слоган может выглядеть свободно, пока длинный абзац уже слипается. Добавь длинное слово, знаки препинания и алфавит продукта. Оставь превью той же ширины, что и место назначения текста: переносы покажут проблему вёрстки ещё до применения настройки.'
        ]},
        {id:'leading',title:'Храни межстрочный интервал отдельно от размера',paragraphs:[
          'Line height начинается с 1.50× и меняется от 1.10× до 2.00× с шагом 0.05. Образец из трёх строк помогает сравнить расстояние. Значение задаёт отношение: при размере шрифта 20 px и line-height 1.5 высота строки составит 30 px. Это не добавление полутора пикселей между абзацами.',
          'В примерах работают два независимых контрола с отдельными образцами. Для общего редактора храни размер и интервал раздельно и применяй оба значения к одному тексту, как в функции приложения ниже. Безразмерный line-height следует за размером шрифта. Внешние отступы абзацев остаются отдельной настройкой: изменение интервала не должно незаметно переписывать их.'
        ],code:applyType,codeLanguage:'js'},
        {id:'content',title:'Показывай текст, который действительно предстоит читать',paragraphs:[
          'Оба контрола принимают параметр text и возвращают значение вместе с текстом образца в состоянии. Исходный контроллер вставляет текст буквально. Сохрани это поведение для кавычек, кириллицы и угловых скобок, которые пользователь вставляет из другого документа. Настройка типографики не должна превращать содержимое превью в исполняемую разметку.',
          'Перед выбором исходных значений отдельно проверь заголовок и абзац. Заголовку может подойти плотный интервал, а в абзаце важно легко находить следующую строку. На узкой панели оставь доступным весь образец. Обрезанный низ или скрытое переполнение способны замаскировать именно то столкновение строк, ради которого нужно превью.'
        ]},
        {id:'preferences',title:'Определи, что меняется: черновик или личная настройка',paragraphs:[
          'В редакторе ползунок может сразу обновлять локальный черновик, а отдельное действие Apply — применять настройку документа. В панели чтения это может быть личное предпочтение. Объясни область действия рядом с контролами. Человек должен понимать, меняется ли только его экран, экспортируемый документ или представление всех участников.',
          'Примеры Glass меняют локальный образец. Для сохранения предпочтения или изменения документа нужен код приложения. Если сохранение не удалось, оставь выбранное значение доступным и объясни, что ещё не сохранено. Не отключай увеличение страницы браузером: собственная настройка размера текста должна работать вместе с ним и не заменяет его.'
        ]},
        {id:'review',title:'Проверь переносы, пользовательские интервалы и возврат',paragraphs:[
          'Проверь границы диапазона и быстро верни ползунок назад. Сравни шаги клавиатурой с перетаскиванием и повтори на узком экране. Увеличь страницу браузером: должны оставаться доступны подписи, число и весь образец. Повтори последовательность с reduced motion. Значение и текст должны быть понятны при сокращённом декоративном движении.',
          'Проверь и пользовательские переопределения интервалов. Рекомендация WCAG о text spacing требует сохранять доступность содержимого при изменённых интервалах; она не предписывает всем абзацам один исходный line-height. Ищи обрезанные строки, наложения контролов и отсутствие возврата к прежнему выбору. Reset восстанавливает локальный пример и не означает сохранение документа.'
        ]}
      ],sources:typeSources
    }
  },
  {
    slug:'removable-filter-chips',demo:'filters',relatedSlugs:['toggle-checkbox-button','pagination-controls'],
    en:{
      title:'Removable filter chips that stay in sync with the results',shortTitle:'Removable filter chips',
      description:'Add, edit, and remove structured filter chips. Compare conditions with checkbox filters, define AND behavior, and keep focus and result counts predictable.',
      lead:'A chip above a result list is a promise: this condition is applied, and removing it will change the list. Build that promise from structured state. Try the filter input and the task checkboxes to see two different ways to express a query.',
      sections:[
        {id:'conditions',title:'Start with a field and a supported value',paragraphs:[
          'Focus Filter tasks and choose Status, then Open. The input creates a chip with both the field and its value. Repeat with Assignee and Me. The suggestions expose the supported choices, so someone can construct a condition without learning a query language first. Typing status:open and pressing Enter also commits the supported condition.',
          'The example accepts Status, Assignee, and Priority, each with a fixed set of values. Unsupported text is not another applied condition. Try status:unknown and press Enter: the field marks the draft invalid and asks for a supported value. Keep the draft distinct from the committed chips so the visible query never claims to apply text that was rejected.'
        ]},
        {id:'editing',title:'Let editing replace a condition deliberately',paragraphs:[
          'Click the text of a chip. The input receives its field prefix, such as status:, and offers that field’s values again. Choose Done. The component stores one value per field, so this replaces Open rather than adding a second Status condition. Its Map makes that rule explicit. The order of the existing field remains stable when its value changes.',
          'This is useful for a single assignee or priority. A product that supports several assignees needs a different model and a decision about matching any or all selected people. Do not simulate that by placing contradictory chips beside each other. The helper below shows AND matching for these single-value conditions in host data with matching field names.'
        ],code:applyConditions,codeLanguage:'js'},
        {id:'removing',title:'Remove one constraint and keep a place to continue',paragraphs:[
          'Each chip has an edit button and a separate remove button. The accessible removal name identifies the field, such as Remove Status filter. After removal, the original controller returns focus to Filter tasks and closes the suggestions. You can immediately add another condition. Avoid making the entire chip one button with a second button nested inside it.',
          'Removing a chip must also remove its constraint from the query model. If an application shows the same condition in a sidebar, update that control from the same state. Keep a stable identifier for the field rather than finding it by translated display text. A decorative chip that disappears while the query stays filtered breaks the connection between the interface and the results.'
        ]},
        {id:'matching',title:'Make the matching rule visible in the results',paragraphs:[
          'The checkbox example filters four local tasks. Select Open only: three remain. Add Assigned to me: two remain. Add Starred: only Check mobile remains. Each selected checkbox must be true for a task to match. Clearing all three restores all four tasks. These are independent boolean criteria, rather than alternative values of one field.',
          'The structured input preview tests its conditions against six separate local sample tasks and shows the match count: Status · Open gives 3 of 6 sample tasks match. It does not fetch tasks. The underlying input controller emits conditions; the preview wrapper computes matches. In your application, derive the result count from the accepted query and data, rather than using the number of selected conditions.'
        ]},
        {id:'review',title:'Test removal during a changing query',paragraphs:[
          'Add three chips, edit the middle one, and remove the first with the keyboard. Check where focus lands and whether the remaining conditions still match their labels. Try unsupported values and text input composition. On a narrow screen, check that wrapping chips leave room to reach the input and each removal control.',
          'For a remote result list, distinguish a pending request from zero matches. If a slower response to an older query arrives after a newer response, discard it. Reset pagination when a changed filter invalidates the current page, and preserve the chips through a request failure so someone can retry or relax a condition. The two demonstrations here remain local.'
        ]}
      ],sources:filterSources
    },
    ru:{
      title:'Удаляемые чипы фильтров: условия, фокус и результаты',shortTitle:'Чипы фильтров',
      description:'Добавляй, редактируй и удаляй структурированные условия. Сравни чипы с фильтрами-чекбоксами, определи логику И и сохрани понятные счётчики и фокус.',
      lead:'Чип над результатами обещает: это условие применено, а его удаление изменит список. Основой такого поведения должно быть структурированное состояние. Попробуй поле фильтров и чекбоксы задач — два разных способа составить запрос.',
      sections:[
        {id:'conditions',title:'Начни с поля и поддерживаемого значения',paragraphs:[
          'Переведи фокус в Filter tasks, выбери Status, затем Open. Появится чип с названием поля и значением. Повтори с Assignee и Me. Подсказки показывают допустимые варианты: составить условие можно без предварительного изучения языка запросов. Ввод status:open с последующим Enter тоже добавит поддерживаемое условие.',
          'Пример принимает Status, Assignee и Priority с фиксированными наборами значений. Неподдерживаемый текст не становится новым применённым условием. Введи status:unknown и нажми Enter: поле отметит ошибку и попросит выбрать допустимое значение. Отделяй редактируемую строку от готовых чипов, чтобы запрос на экране не обещал применить отвергнутый текст.'
        ]},
        {id:'editing',title:'При редактировании явно заменяй условие',paragraphs:[
          'Нажми на текст чипа. В поле появится префикс, например status:, и варианты значений этого поля. Выбери Done. Компонент хранит по одному значению на поле, поэтому заменит Open, а не добавит второе условие Status. Эта логика прямо задана через Map. При замене значения положение существующего поля в порядке условий сохраняется.',
          'Такой вариант подходит для одного исполнителя или приоритета. Если продукт разрешает нескольких исполнителей, нужна другая модель и правило совпадения: любой выбранный человек или все сразу. Противоречащие друг другу чипы не решают эту задачу. Функция приложения ниже показывает проверку И для одиночных значений и данных с соответствующими именами полей.'
        ],code:applyConditions,codeLanguage:'js'},
        {id:'removing',title:'Удаляй одно ограничение и оставляй точку продолжения',paragraphs:[
          'У каждого чипа отдельные кнопки редактирования и удаления. Доступное имя удаления называет поле, например Remove Status filter. После удаления исходный контроллер возвращает фокус в Filter tasks и закрывает подсказки. Можно сразу добавлять новое условие. Не превращай весь чип в кнопку, внутри которой расположена ещё одна кнопка.',
          'Удаление чипа должно убирать ограничение из модели запроса. Если такое же условие показано в боковой панели, обновляй её из того же состояния. Используй постоянный идентификатор поля, а не поиск по переведённой подписи. Исчезнувший декоративный чип при всё ещё действующем ограничении разрывает связь между интерфейсом и результатами.'
        ]},
        {id:'matching',title:'Покажи правило совпадения на результатах',paragraphs:[
          'Пример с чекбоксами фильтрует четыре локальные задачи. Выбери Open only — останется три. Добавь Assigned to me — две. Добавь Starred — останется только Check mobile. Для совпадения каждое выбранное свойство задачи должно быть истинным. Снятие всех трёх отметок возвращает четыре задачи. Это независимые логические критерии, а не альтернативные значения одного поля.',
          'Превью структурированного поля проверяет условия на отдельном наборе из шести локальных задач и показывает число совпадений: Status · Open даёт 3 of 6 sample tasks match. Запроса задач здесь нет. Сам контроллер поля передаёт условия, а обёртка превью вычисляет совпадения. В приложении получай число результатов из принятого запроса и данных, а не из количества выбранных условий.'
        ]},
        {id:'review',title:'Проверь удаление во время изменения запроса',paragraphs:[
          'Добавь три чипа, отредактируй средний и удали первый клавиатурой. Проверь положение фокуса и соответствие оставшихся условий подписям. Попробуй неподдерживаемые значения и ввод с композицией символов. На узком экране перенос чипов должен оставлять доступными поле ввода и каждую кнопку удаления, даже когда условий несколько.',
          'Для удалённого списка отличай ожидание ответа от отсутствия совпадений. Запоздавший ответ старого запроса не должен перезаписывать новый результат. Сбрасывай пагинацию, если изменившийся фильтр делает текущую страницу недоступной. При ошибке запроса сохраняй чипы, чтобы можно было повторить попытку или убрать условие. Обе демонстрации здесь работают локально.'
        ]}
      ],sources:filterSources
    }
  },
  {
    slug:'command-palette-search',demo:'commands',relatedSlugs:['dropdown-menu-keyboard','dialog-popover-focus'],
    en:{
      title:'Command palette search: find an action without guessing shortcuts',shortTitle:'Command palette search',
      description:'Build searchable quick actions with predictable keyboard selection, useful empty results, and a clear boundary between selecting a command and executing it.',
      lead:'A command palette helps when someone knows what they want to do but cannot remember where the control lives. Open Find an action and search the five local actions. The important part is the route from a typed phrase to one deliberate selection.',
      sections:[
        {id:'actions',title:'Use action names people can search for',paragraphs:[
          'The example lists New project, Open collection, Rename draft, View activity, and Show shortcuts. Type draft: Rename draft remains. Matching uses a case-insensitive substring, so activity and ACTIVITY find the same label. There is no fuzzy ranking, synonym expansion, or search across a remote workspace. Name actions so the visible words explain their purpose.',
          'The component accepts one to twelve unique action labels, each limited to 48 characters. That keeps this small palette focused. For a larger command system, decide how to group and rank results and how to distinguish similarly named actions. Do not imply that typing a document title searches documents when the current data contains only command labels.'
        ]},
        {id:'selection',title:'Keep focus in the search field while choosing',paragraphs:[
          'Opening Find an action focuses Search actions. Arrow Down and Arrow Up move through the matches and wrap at either end. Home and End select the first and last match. Enter chooses the active match. The input retains focus while aria-activedescendant identifies the highlighted option, so a person can continue typing without tabbing back into the field.',
          'Filtering resets the active index to the first result. Search for a different phrase after moving down the list and check that Enter selects the newly highlighted action. The keyboard handler ignores composition events, allowing text composition to finish before a key is treated as navigation. Preserve that guard when adapting the controller for another framework.'
        ]},
        {id:'empty',title:'Treat no matches as a recoverable search state',paragraphs:[
          'Type a phrase that appears in none of the five labels. The palette displays No matching actions and removes aria-activedescendant because there is no active option. Pressing Enter does not select a stale result. Clear the field to see the actions again. Reopening the palette also begins with an empty query and the first matching action active.',
          'Keep the entered phrase editable when nothing matches. Explain the scope near the palette if people may confuse actions with file search. In an application with permissions, show only commands the person can use or explain unavailable actions deliberately. A matching label is not permission to execute it; the operation must still check its own rules.'
        ]},
        {id:'execution',title:'Separate choosing a label from running its operation',paragraphs:[
          'Choosing a result closes the palette and shows Selected with the action label. The controller exposes the selected index, action, query, active index, and match count. This is local selection feedback. Selecting New project in the demonstration does not create a project, and selecting Rename draft does not rename a stored document.',
          'Use an explicit handler map in the application, as illustrated below, and connect selection to the intended operation. Keep labels separate from executable strings: never evaluate a typed query as code. If the action opens a second form, move focus into that form. If it starts asynchronous work, report that operation’s actual pending, success, or failure state.'
        ],code:executeAction,codeLanguage:'js'},
        {id:'discovery',title:'Make discovery work with touch and keyboard',paragraphs:[
          'This palette has a visible launcher; it does not register a global Ctrl+K or Command+K shortcut. Add such a shortcut only in host code, describe it accurately, and check conflicts with the browser and editable fields. Keep the launcher available for touch users and anyone who does not know the shortcut.',
          'The separate Version history tooltip demonstrates a short hint on hover, focus, or tap; Escape can dismiss it. Its label remains understandable without the hint. Use that approach for optional explanation, rather than hiding the only instructions in a hover surface. Test a long query, no matches, keyboard selection, narrow width, and reduced motion before connecting real commands.'
        ]}
      ],sources:commandSources
    },
    ru:{
      title:'Поиск в палитре команд: найти действие без знания сочетаний клавиш',shortTitle:'Поиск команд',
      description:'Настрой поиск быстрых действий, понятный выбор клавиатурой и состояние без результатов. Раздели выбор команды и выполнение настоящей операции.',
      lead:'Палитра команд помогает, когда человек знает, что хочет сделать, но не помнит расположение кнопки. Открой Find an action и поищи среди пяти локальных действий. Главное здесь — понятный путь от набранной фразы до осознанного выбора.',
      sections:[
        {id:'actions',title:'Называй действия словами, по которым их ищут',paragraphs:[
          'В примере перечислены New project, Open collection, Rename draft, View activity и Show shortcuts. Введи draft — останется Rename draft. Поиск проверяет вхождение подстроки без учёта регистра: activity и ACTIVITY находят одну подпись. Здесь нет нечёткого ранжирования, синонимов или поиска по удалённому рабочему пространству. Видимое название должно объяснять назначение действия.',
          'Компонент принимает от одного до двенадцати уникальных названий длиной до 48 символов. Такой набор удерживает небольшую палитру в рамках одной задачи. Для большой системы команд отдельно реши, как группировать и ранжировать результаты и различать похожие действия. Не обещай поиск документов по названию, если данные содержат только команды.'
        ]},
        {id:'selection',title:'Во время выбора оставляй фокус в поиске',paragraphs:[
          'После открытия Find an action фокус попадает в Search actions. Arrow Down и Arrow Up перебирают совпадения с переходом через границу списка. Home и End выбирают первое и последнее. Enter выбирает активный вариант. Фокус остаётся в поле, а aria-activedescendant указывает подсвеченную опцию: можно продолжать ввод без возвращения в поле через Tab.',
          'После изменения запроса активным становится первый результат. Переместись вниз, введи другую фразу и проверь, что Enter выбирает уже новую подсвеченную команду. Обработчик клавиатуры пропускает события композиции текста, чтобы ввод символа завершился до обработки клавиши как навигации. Сохрани эту проверку при адаптации контроллера для другого фреймворка.'
        ]},
        {id:'empty',title:'Помоги выйти из поиска без совпадений',paragraphs:[
          'Введи фразу, которой нет ни в одной из пяти подписей. Палитра покажет No matching actions и уберёт aria-activedescendant: активной опции больше нет. Enter не выберет старый результат. Очисти строку, чтобы снова увидеть действия. Повторное открытие палитры тоже начинает поиск с пустой строки и первого активного совпадения.',
          'При отсутствии результатов оставляй введённую фразу редактируемой. Объясни область поиска, если его можно спутать с поиском файлов. В приложении с правами доступа показывай разрешённые команды либо осмысленно объясняй недоступность. Совпадение названия не даёт права выполнить операцию: она всё равно должна проверить собственные ограничения и доступ пользователя.'
        ]},
        {id:'execution',title:'Раздели выбор названия и выполнение операции',paragraphs:[
          'Выбор результата закрывает палитру и показывает Selected с названием действия. Контроллер предоставляет выбранный индекс, действие, запрос, активный индекс и число совпадений. Это обратная связь о локальном выборе. New project в демонстрации не создаёт проект, а Rename draft не переименовывает сохранённый документ.',
          'В приложении используй явную таблицу обработчиков, как в примере ниже, и связывай выбор с нужной операцией. Храни подписи отдельно от исполняемых строк: введённый запрос нельзя выполнять как код. Если команда открывает форму, переведи фокус в неё. Для асинхронной работы показывай реальные ожидание, результат или ошибку именно этой операции.'
        ],code:executeAction,codeLanguage:'js'},
        {id:'discovery',title:'Оставь понятный вход для сенсорного экрана и клавиатуры',paragraphs:[
          'У палитры есть видимая кнопка открытия; она не регистрирует глобальные Ctrl+K или Command+K. Такое сочетание добавляется кодом приложения: точно опиши его и проверь конфликты с браузером и редактируемыми полями. Сохрани кнопку для сенсорных устройств и людей, которые ещё не знают сочетание или не пользуются им.',
          'Отдельный Version history показывает короткую подсказку при наведении, фокусе или касании; Escape позволяет закрыть её. Сама подпись понятна и без пояснения. Используй такой подход для дополнительного контекста, не прячь единственную инструкцию в наведение. Перед подключением настоящих команд проверь длинный запрос, отсутствие совпадений, выбор клавиатурой, узкий экран и reduced motion.'
        ]}
      ],sources:commandSources
    }
  },
  {
    slug:'pagination-controls',demo:'pagination',relatedSlugs:['tabs-and-page-navigation','removable-filter-chips'],
    en:{
      title:'Pagination controls: current page, boundaries, and browser history',shortTitle:'Pagination controls',
      description:'Make page numbers, Previous and Next agree with the visible rows. Handle boundaries and filtered counts, and distinguish pagination from local visit history.',
      lead:'Pagination should answer two questions immediately: which part of the list am I reading, and where can I go next? Try the four file pages below. Then compare them with the separate local history example: a previous page and a previous visit are different destinations.',
      sections:[
        {id:'page',title:'Make the page number agree with the visible rows',paragraphs:[
          'The file example contains twelve names, split into four pages of three. Page 1 shows Brief.fig, Cover.png, and Logo.svg. Choose Page 2: the rows become Icons.fig, Type.pdf, and Notes.md, while the status reports Files 4–6 of 12. The current numbered control carries aria-current="page", giving the selected destination meaning beyond its appearance.',
          'Use one page value to derive the rows, current control, and range announcement. Updating those independently can leave Page 2 selected while the list still shows the first three items. The component’s onChange payload includes page and files for its local data. In a real view, keep the accepted response and the selected page consistent as well.'
        ]},
        {id:'boundaries',title:'Stop at the first and last page',paragraphs:[
          'On Page 1, Previous page is disabled; on Page 4, Next page is disabled. Selecting the current page again leaves it unchanged. The controller accepts whole-number pages from one to four and rejects values outside that range. Try moving in both directions to check that the number, files, and available controls always agree.',
          'For a variable data set, derive the final page from the result count and a positive page size. The host-side helper below clamps a whole-number request to the available range. Treat zero results separately in the presentation: an empty list should say no results rather than Files 1–0. Decide whether to hide unnecessary pagination when only one page exists.'
        ],code:pageBounds,codeLanguage:'js'},
        {id:'filters',title:'Recalculate the page when results change',paragraphs:[
          'Imagine being on the fourth page when a filter reduces twelve files to two. Keeping page 4 would display an empty slice even though matching files exist. Reset to the first page for a new query, or clamp the page when a local deletion reduces the count. Apply that policy to the query state before computing the visible range.',
          'For server pagination, do not calculate a global total from the number of rows in one response. Use the service’s count or continuation contract. Keep filters and sorting attached to each request. If Page 2 finishes loading after a later Page 3 request, it should not replace the chosen page. Expose a failure with a retry for the same query.'
        ]},
        {id:'history',title:'Distinguish the previous result page from the previous visit',paragraphs:[
          'In the history example, visit Library, then Saved, then Go back. You return to Library because that was the previous visit. Go forward returns to Saved. Now go back and choose Home: this creates a new branch and drops the old forward entry. That sequence is visit history, rather than subtracting one from a result-page number.',
          'The history controller stores local entries and a cursor. It explicitly leaves the browser address unchanged. If a real result page must survive reload or be shareable, represent the relevant query in the URL and handle browser Back and Forward in the application. Use actual links for navigable documents. A local button demo does not provide those routes by itself.'
        ]},
        {id:'review',title:'Keep the next step reachable after the list changes',paragraphs:[
          'Navigate with the keyboard through the numbered group and the previous and next controls. Listen for the current page and visible range. Check what happens to focus when a control becomes disabled at a boundary. Keep the navigation near its results and give it a useful name if another navigation region already exists on the page.',
          'At a narrow width, check all four numbers and both directional controls without clipping the row names. Test quick direction changes and reduced motion, then repeat with a slow request and a changed filter in your integration. The Glass examples change local rows and local history only; loading, URLs, and server errors remain responsibilities of the host view.'
        ]}
      ],sources:pageSources
    },
    ru:{
      title:'Пагинация: текущая страница, границы списка и история переходов',shortTitle:'Пагинация',
      description:'Согласуй номера страниц, Previous и Next с видимыми строками. Обработай границы и фильтры, отличай пагинацию списка от локальной истории посещений.',
      lead:'Пагинация должна сразу отвечать на два вопроса: какую часть списка я читаю и куда могу перейти дальше? Попробуй четыре страницы файлов. Затем сравни их с отдельной локальной историей: предыдущая страница результатов и предыдущее посещённое место — разные адресаты.',
      sections:[
        {id:'page',title:'Согласуй номер страницы с видимыми строками',paragraphs:[
          'В примере двенадцать имён файлов, по три на каждой из четырёх страниц. Page 1 показывает Brief.fig, Cover.png и Logo.svg. Выбери Page 2: появятся Icons.fig, Type.pdf и Notes.md, а статус сообщит Files 4–6 of 12. У текущей кнопки стоит aria-current="page", поэтому её смысл доступен не только по внешнему виду.',
          'Выводи строки, активный контрол и объявление диапазона из одного значения страницы. Независимое обновление может оставить выбранной Page 2 со старыми первыми тремя файлами. Компонент передаёт page и files через onChange для собственных локальных данных. В настоящем списке согласуй с выбранной страницей ещё и принятый ответ сервиса.'
        ]},
        {id:'boundaries',title:'Останавливай переходы на первой и последней странице',paragraphs:[
          'На Page 1 кнопка Previous page отключена, на Page 4 отключена Next page. Повторный выбор текущей страницы ничего не меняет. Контроллер принимает целые номера от одного до четырёх и отвергает значения за границами. Пройди список в обе стороны: номер, файлы и доступные действия должны совпадать на каждом шаге.',
          'Для изменяемых данных вычисляй последнюю страницу из количества результатов и положительного размера страницы. Функция приложения ниже ограничивает целочисленный запрос доступными границами. Нулевой результат отдельно обработай в представлении: пустому списку нужно сообщение об отсутствии найденного, а не Files 1–0. Реши, стоит ли скрывать лишнюю пагинацию при одной странице.'
        ],code:pageBounds,codeLanguage:'js'},
        {id:'filters',title:'Пересчитывай страницу при изменении результатов',paragraphs:[
          'Представь четвёртую страницу, после чего фильтр оставляет два файла из двенадцати. Сохранённая page 4 даст пустой срез, хотя совпадения существуют. Для нового запроса переходи на первую страницу, а при локальном удалении, сократившем список, можно ограничить номер новым максимумом. Применяй правило к состоянию запроса до вычисления видимого диапазона.',
          'При серверной пагинации не считай общий объём по числу строк одного ответа. Используй передаваемый сервисом total или его контракт продолжения. Связывай каждый запрос с фильтрами и сортировкой. Если Page 2 загрузилась после более позднего запроса Page 3, она не должна заменять выбранное представление. При ошибке предложи повторить тот же запрос.'
        ]},
        {id:'history',title:'Отличай предыдущую страницу списка от предыдущего посещения',paragraphs:[
          'В примере истории посети Library, затем Saved и нажми Go back. Откроется Library, потому что это предыдущее посещение. Go forward вернёт Saved. Снова вернись и выбери Home: образуется новая ветка, а прежняя запись вперёд исчезнет. Это история переходов, а не вычитание единицы из номера страницы результатов.',
          'Контроллер истории хранит локальные записи и позицию в них. Адрес браузера прямо остаётся без изменений. Если страница результатов должна переживать перезагрузку и иметь ссылку для отправки, представь запрос в URL и обработай Back и Forward средствами приложения. Для документов с адресами используй настоящие ссылки. Локальное демо кнопок само такие маршруты не создаёт.'
        ]},
        {id:'review',title:'Сохрани доступ к следующему шагу после обновления',paragraphs:[
          'Пройди клавиатурой группу номеров и кнопки назад и вперёд. Прослушай текущую страницу и диапазон строк. Проверь положение фокуса, когда контрол отключается на границе. Располагай навигацию рядом с её результатами и дай ей понятное имя, особенно если на странице уже есть другая область navigation.',
          'На узком экране должны помещаться четыре номера и оба направления, а имена файлов не должны обрезаться из-за панели. Проверь быстрый разворот и reduced motion, затем медленный запрос и изменение фильтра в приложении. Примеры Glass меняют только локальные строки и историю: загрузка, URL и ошибки сервера требуют кода основного представления.'
        ]}
      ],sources:pageSources
    }
  },
  {
    slug:'archive-confirmation-undo',demo:'confirm',relatedSlugs:['undo-status-feedback','dialog-popover-focus'],
    en:{
      title:'Archive confirmation: when to ask and when to offer Undo',shortTitle:'Archive confirmation and Undo',
      description:'Choose confirmation or recovery based on consequences. Try Archive draft, Keep draft, and Undo archive, then connect the decision to an actual operation.',
      lead:'Before adding “Are you sure?”, decide what an accidental action would cost. Archiving a recoverable draft is different from permanently removing shared work. The Archive draft example lets you inspect the decision before the action and the recovery path afterward.',
      sections:[
        {id:'policy',title:'Choose the interruption from the consequence',paragraphs:[
          'Open Archive draft. The panel asks Archive this draft? and explains that it leaves the active list in this example and can be brought back. That consequence matters more than a generic question about certainty. Keep draft and Archive state the two possible choices directly. Someone can decide without interpreting Yes, No, or an unexplained OK.',
          'A routine reversible action may need only an immediate result with Undo. Ask first when the cost of an unintended change warrants a pause: a bulk selection, an effect on other people, or a change that cannot be reversed. The helper below illustrates a product policy, rather than an API built into the Glass component. Set the criteria from your operation’s actual consequences.'
        ],code:archiveDecision,codeLanguage:'js'},
        {id:'decision',title:'Focus the option that preserves the draft',paragraphs:[
          'When the confirmation opens, initial focus goes to Keep draft. Pressing Enter immediately therefore keeps the draft rather than confirming the archive. Move deliberately to Archive to choose the change. Try Keep draft and open the panel again: the draft is still active, and you have another opportunity to inspect the consequence.',
          'Use this choice of initial focus when the dialog asks someone to consider a potentially costly action. Do not make a destructive choice the accidental result of a second keypress used to open the surface. Identify the affected item and scope in a real application. A count of selected records can change the decision even if the verb Archive stays the same.'
        ]},
        {id:'recovery',title:'Provide a concrete recovery destination',paragraphs:[
          'Choose Archive. The example replaces Archive draft with Undo archive, moves focus to that button, and reports that the draft was archived locally. Undo archive restores the active draft and returns focus to its launcher. The recovery control remains available; the temporary feedback animation does not define a deadline for restoring this draft.',
          'The separate removal example offers another local recovery path. Compare the recovery action with the confirmation before deciding whether your task needs both. Confirmation protects the decision before it happens; Undo repairs a decision afterward. Neither protects a real record unless the application actually retains enough state and permission to restore the correct item.'
        ]},
        {id:'operation',title:'Connect confirmation to the operation’s actual result',paragraphs:[
          'The archive controller changes an archived boolean and emits local state. It does not accept an onArchive promise or wait for a server response. Treat that boundary explicitly in an integration. A local state transition can tell the host what was chosen; it cannot prove that a remote draft left the active list.',
          'For a real archive operation, keep the item identifier and prevent duplicate submissions while the request is pending. Announce success only after the operation confirms it. If it fails, keep or restore the active item and explain the next action. Restoration needs its own result handling too, especially if the draft changed elsewhere or the person no longer has access.'
        ]},
        {id:'review',title:'Test declining, confirming, and restoring as separate paths',paragraphs:[
          'Open the panel with the keyboard, decline it, and open it again. Check initial focus each time. Confirm, find Undo archive without using the pointer, then restore. Repeat quickly and with reduced motion enabled. The controls should remain understandable during reversal, and focus should never stay on the launcher after it has been hidden.',
          'On a narrow screen, read the consequence and reach both choices without clipped text. For the host integration, also test request failure, repeated activation, and a missing restoration target. Use a confirmation to communicate a real decision, not to disguise uncertain implementation. These examples archive and restore local preview state; they do not delete or archive any account data.'
        ]}
      ],sources:confirmSources
    },
    ru:{
      title:'Подтверждение архивации: когда спросить, а когда предложить Undo',shortTitle:'Подтверждение и отмена архивации',
      description:'Выбирай подтверждение или восстановление по последствиям. Попробуй Archive draft, Keep draft и Undo archive и свяжи решение с настоящей операцией.',
      lead:'Прежде чем добавлять «Вы уверены?», определи цену случайного действия. Восстанавливаемый черновик и безвозвратное удаление общей работы требуют разных решений. Archive draft показывает выбор до операции и путь восстановления после неё.',
      sections:[
        {id:'policy',title:'Выбирай остановку по последствиям действия',paragraphs:[
          'Открой Archive draft. Панель спрашивает Archive this draft? и объясняет: черновик покинет активный список в этом примере, но его можно вернуть. Последствие полезнее общего вопроса об уверенности. Keep draft и Archive прямо называют два варианта. Для решения не нужно расшифровывать Yes, No или неопределённое OK.',
          'Для обычного обратимого действия может хватить немедленного результата с Undo. Спрашивай заранее, когда ошибка оправдывает паузу: массовое выделение, влияние на других людей или необратимое изменение. Функция ниже иллюстрирует правило продукта, а не встроенный API Glass. Выбирай критерии из реальных последствий своей операции, включая доступность восстановления и его ограничения.'
        ],code:archiveDecision,codeLanguage:'js'},
        {id:'decision',title:'Сначала направь фокус на сохранение черновика',paragraphs:[
          'При открытии подтверждения начальный фокус получает Keep draft. Поэтому немедленный Enter сохраняет черновик вместо согласия на архивацию. Для изменения нужно осознанно перейти на Archive. Выбери Keep draft и снова открой панель: черновик остаётся активным, а последствие можно перечитать перед новым решением.',
          'Такой начальный фокус подходит для диалога, в котором нужно обдумать потенциально дорогое действие. Второе нажатие клавиши после открытия не должно случайно выбирать разрушительный вариант. В настоящем приложении назови объект и область действия. Количество выделенных записей меняет цену решения, даже если глагол Archive на кнопке остаётся прежним.'
        ]},
        {id:'recovery',title:'Дай конкретное действие для восстановления',paragraphs:[
          'Выбери Archive. Пример заменит Archive draft на Undo archive, переведёт фокус на эту кнопку и сообщит о локальной архивации. Undo archive возвращает активный черновик и фокус на кнопку открытия. Действие восстановления остаётся доступным: короткая анимация обратной связи не задаёт срок, после которого этот черновик нельзя вернуть.',
          'Отдельный пример удаления предлагает другой локальный путь восстановления. Сравни его с предварительным вопросом и реши, нужны ли задаче оба механизма. Подтверждение помогает принять решение до изменения, Undo исправляет его после. Ни один механизм не защищает настоящую запись, если приложение не сохраняет состояние и права, необходимые для восстановления именно этого объекта.'
        ]},
        {id:'operation',title:'Свяжи подтверждение с настоящим результатом операции',paragraphs:[
          'Контроллер архивации меняет логическое значение archived и передаёт локальное состояние. Он не принимает promise onArchive и не ждёт серверного ответа. Учитывай эту границу при интеграции. Локальный переход сообщает приложению о выборе человека, но не доказывает, что удалённый черновик действительно покинул активный список.',
          'Для настоящей архивации сохраняй идентификатор объекта и предотвращай повторную отправку во время запроса. Сообщай об успехе после подтверждённого результата операции. При ошибке оставь или верни активный объект и объясни следующий шаг. Восстановлению тоже нужна обработка результата, особенно если черновик успели изменить в другом месте или доступ пользователя изменился.'
        ]},
        {id:'review',title:'Проверь отказ, подтверждение и возврат отдельными путями',paragraphs:[
          'Открой панель клавиатурой, откажись от действия и открой снова. Каждый раз проверь начальный фокус. Подтверди, найди Undo archive без указателя и восстанови черновик. Повтори быстро и с reduced motion. Контролы должны оставаться понятными при развороте, а фокус не должен оставаться на уже скрытой кнопке открытия.',
          'На узком экране прочитай последствие и доберись до обоих вариантов без обрезанного текста. В приложении дополнительно проверь ошибку запроса, повторное нажатие и отсутствие объекта для восстановления. Подтверждение должно объяснять настоящее решение. Примеры меняют только локальное состояние превью: они не удаляют и не архивируют данные аккаунта.'
        ]}
      ],sources:confirmSources
    }
  }
];
