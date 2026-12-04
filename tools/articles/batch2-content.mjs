// Editorial source for the second article batch. Demo descriptions follow the shipped controllers.
// Identical section IDs in both languages preserve section links when changing language.
const passwordSources = [
  {label:'MDN: password inputs',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/password'},
  {label:'WAI: validating input',url:'https://www.w3.org/WAI/tutorials/forms/validation/'},
  {label:'MDN: autocomplete',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'}
];
const uploadSources = [
  {label:'MDN: file inputs',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file'},
  {label:'MDN: using files from web applications',url:'https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications'},
  {label:'WAI: status messages',url:'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'}
];
const sliderSources = [
  {label:'MDN: range inputs',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range'},
  {label:'MDN: number inputs',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/number'},
  {label:'WAI: slider pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/slider/'}
];
const menuSources = [
  {label:'WAI: menu button pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/'},
  {label:'WAI: menu and menubar pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/'},
  {label:'MDN: aria-expanded',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded'}
];
const tabSources = [
  {label:'WAI: tabs pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/'},
  {label:'MDN: the anchor element',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a'},
  {label:'MDN: aria-current',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current'}
];

export const batch2Articles = [
  {
    slug:'password-inputs',demo:'password',
    en:{
      title:'Password inputs: visibility, requirements, and useful validation',shortTitle:'Password inputs',
      description:'Design a password input with a reveal control, readable requirements, and validation that explains its limits. Try two real Glass components.',
      lead:'A password field has several jobs before a person submits a form. It hides the value, lets them check what they typed, and explains the relevant requirements. Try the password and inline-validation examples separately: they illustrate different parts of a form, with different rules.',
      sections:[
        {id:'visibility',title:'Let people check their input',paragraphs:[
          'Use a made-up value in the password example. The eye control switches between hidden and visible text while keeping the current selection. Try revealing a word, moving the caret, and hiding it again. A reveal action should preserve the work already done rather than clearing the field or jumping to another part of the form.',
          'Give the reveal control a clear accessible name and a visible focus state. Keep it separate from form submission. The example uses a button with type="button", so checking the text does not submit anything. Test it with the keyboard as well as the pointer, especially when several small controls sit beside the input.'
        ]},
        {id:'requirements',title:'Explain requirements where they are needed',paragraphs:[
          'The password component opens a requirements panel on focus. Its checklist reflects the entered value, and a separate control can show or hide the panel. Type, remove a character, and reopen it to see whether the information remains consistent. Each line should describe a condition the person can understand and act on.',
          'The shipped example checks a length threshold, letter case, a number, and a symbol. Those checks demonstrate a particular interface; they are not a strength score or a universal password policy. Decide your actual requirements with the authentication system, then align the guidance with the rules that system really accepts.'
        ]},
        {id:'validation',title:'Keep validation specific to its field',paragraphs:[
          'The second example validates a project name, independently of the password field. Check name accepts at least three characters after trimming surrounding whitespace. Try an empty value, a short name, and a longer one. Its message changes next to the input, and editing after a result returns the example to its initial guidance.',
          'This pairing shows two feedback patterns rather than a connected sign-up flow. A project-name check says nothing about a password or an existing account. In your own form, connect each hint to the relevant input and explain the specific correction. Keep client feedback consistent with the server response instead of presenting a local check as final approval.'
        ]},
        {id:'integration',title:'Match the field to the real form',paragraphs:[
          'Choose the input’s autocomplete purpose according to the task. Creating a password and signing in with an existing one are different contexts. The example uses new-password. Keep password-manager behavior in your review, and let people paste into the field. A custom appearance should not make ordinary entry and correction unnecessarily difficult.',
          'The components here do not create an account, authenticate anyone, or store a password. Keep actual credentials out of demonstrations and screenshots. In an application, validate submitted data on the server and handle authentication through its real service. The visual checklist and reveal control are only parts of that larger interaction.'
        ],code:'<label for="new-password">Password</label>\n<input id="new-password" type="password"\n  autocomplete="new-password"\n  aria-describedby="password-help">\n<p id="password-help">Use the requirements for this account.</p>',codeLanguage:'html'},
        {id:'review',title:'Review typing, correction, and focus',paragraphs:[
          'Test a pasted value, an empty field, a long string, and text entered while an input method is composing. Show and hide the value repeatedly. Open the requirements panel, close it with Escape, then continue typing. Watch whether labels and feedback remain readable on a narrow screen with the panel open.',
          'When you use the SL UI Library package, keep the controller, stylesheet, and adjacent assets together. React and Next.js wrappers mount the same behavior; they do not supply authentication. Ask an AI agent to preserve the input’s semantics and connect the real submit handler explicitly. Finish by checking keyboard focus and reduced motion in the target form.'
        ]}
      ],sources:passwordSources
    },
    ru:{
      title:'Поле пароля: показ текста, требования и понятная проверка',shortTitle:'Поле пароля',
      description:'Как оформить показ пароля, список требований и проверку поля. Два настоящих Glass-компонента с объяснением возможностей и ограничений.',
      lead:'До отправки формы поле пароля должно помочь человеку ввести значение, проверить написанное и понять требования. Попробуй отдельно пароль и пример inline validation. Они показывают разные части формы с разными правилами. Вместе их удобно использовать для разбора обратной связи, но связанной регистрации здесь нет.',
      sections:[
        {id:'visibility',title:'Дай проверить введённый текст',paragraphs:[
          'Введи в пример выдуманное значение. Кнопка с глазом меняет скрытый текст на видимый и сохраняет текущее выделение. Попробуй показать слово, передвинуть курсор и снова скрыть его. Это действие должно сохранять уже проделанную работу: очищенная строка или потерянное место ввода заставят человека повторять то, что он только что сделал.',
          'У кнопки показа должны быть понятное доступное имя и видимый фокус. Отдели её от отправки формы. В примере указан type="button", поэтому проверка написанного сама ничего не отправляет. Пройди элемент клавиатурой и мышью, особенно если справа от поля находятся несколько небольших кнопок с похожими размерами и близкими областями нажатия.'
        ]},
        {id:'requirements',title:'Покажи требования рядом с полем',paragraphs:[
          'Компонент пароля раскрывает требования при фокусе. Пункты реагируют на введённое значение, а отдельная кнопка позволяет открыть или закрыть панель. Добавь символ, удали его и снова раскрой список. Информация должна оставаться согласованной с полем. Формулировка каждого пункта помогает, когда человеку понятно, какое конкретно изменение от него требуется.',
          'В исходном примере проверяются порог длины, регистр букв, цифра и символ. Это демонстрация определённого оформления, а не оценка надёжности и не универсальная политика паролей. Настоящие требования согласуй с системой авторизации. Текст подсказок должен соответствовать правилам, которые эта система действительно принимает, иначе форма будет давать противоречивые советы.'
        ]},
        {id:'validation',title:'Свяжи проверку с нужным полем',paragraphs:[
          'Во втором примере проверяется имя проекта, отдельно от пароля. Check name принимает минимум три символа после удаления пробелов по краям. Попробуй пустую строку, короткое имя и более длинное название. Сообщение меняется рядом с вводом. После редактирования полученного результата пример возвращается к исходной подсказке, чтобы прежнее подтверждение не описывало новое значение.',
          'Эта пара показывает два подхода к обратной связи. Проверка названия ничего не говорит о пароле или существовании аккаунта. В своей форме связывай каждую подсказку с соответствующим вводом и объясняй конкретное исправление. Локальная проверка не заменяет ответ сервера: если правила различаются, человек сначала получит подтверждение, а потом необъяснимый отказ.'
        ]},
        {id:'integration',title:'Учитывай назначение настоящей формы',paragraphs:[
          'Выбирай autocomplete по задаче. Создание нового пароля и вход с существующим значением — разные ситуации. В примере используется new-password. Проверь работу менеджера паролей и сохрани возможность вставки. Собственное оформление должно поддерживать привычный ввод и исправление, а не превращать заполнение короткой формы в отдельную задачу с неожиданными ограничениями.',
          'Эти компоненты не создают аккаунт, не выполняют вход и не сохраняют пароль. Для демонстрации и скриншотов используй выдуманный текст. В приложении данные проверяются сервером, а авторизация подключается к настоящему сервису. Показ символов и список требований помогают заполнению, но сами по себе не подтверждают безопасность и готовность всей системы входа.'
        ],code:'<label for="new-password">Password</label>\n<input id="new-password" type="password"\n  autocomplete="new-password"\n  aria-describedby="password-help">\n<p id="password-help">Use the requirements for this account.</p>',codeLanguage:'html'},
        {id:'review',title:'Проверь ввод, исправление и фокус',paragraphs:[
          'Проверь вставленный текст, пустое поле, длинную строку и ввод через метод композиции. Несколько раз покажи и скрой значение. Открой требования, закрой их Escape и продолжи вводить. На узком экране посмотри, остаются ли подписи и обратная связь читаемыми при раскрытой панели и не мешают ли они соседним действиям формы.',
          'При переносе пакета SL UI Library сохраняй контроллер, стили и соседние ассеты вместе. Обёртки React и Next.js подключают то же поведение, но не предоставляют авторизацию. Попроси AI-агента сохранить семантику поля и явно подключить настоящий обработчик отправки. Затем проверь клавиатуру и уменьшение движения уже в своём интерфейсе.'
        ]}
      ],sources:passwordSources
    }
  },
  {
    slug:'file-upload-feedback',demo:'upload',
    en:{
      title:'File upload feedback: selection, progress, and cancellation',shortTitle:'File upload feedback',
      description:'Separate file selection from upload progress. Explore attachment and progress examples, then plan honest status, cancellation, and application integration.',
      lead:'Choosing a file and uploading it are different events. A clear interface explains which files are selected, whether a transfer has started, and what cancellation means. The two examples on this page demonstrate selection and progress separately, without reading your files or sending them anywhere.',
      sections:[
        {id:'selection',title:'Show the selected files before transfer',paragraphs:[
          'Try Attach files in the attachment preview. Each activation adds an example file descriptor, with a name and size, rather than opening your device’s file picker. Remove one item and add it again, then clear the list. This lets you inspect the list’s appearance and focus behavior without handing over personal documents.',
          'In a real application, show the selected filenames, their sizes, and an obvious removal action before submission. Long names need enough context to distinguish similar files. Let the person correct the selection without starting again. A list of local files means they were chosen; it does not establish that a server has received them.'
        ]},
        {id:'limits',title:'Explain limits before someone meets them',paragraphs:[
          'The shipped attachment controller has count and size limits in its local selection model. Its application mode can open a native file picker; the preview uses sample descriptors instead. If you adopt the package, inspect those actual limits and make them agree with your product’s requirements and server checks rather than inventing a different promise in the label.',
          'Write an actionable message for a rejected file: identify which item was not accepted and what the person can change. Keep accepted files visible when another selection fails. Browser hints about file types can help selection, but the application must still validate received data. Selecting a file should not silently commit the whole form.'
        ]},
        {id:'progress',title:'Distinguish measured progress from a demonstration',paragraphs:[
          'The progress example follows a named sample archive. Start upload begins a timed local sequence, ending at Upload complete. The percentage is produced by the demonstration; it is not a measurement of your connection. This makes the component useful for inspecting feedback while keeping its result separate from a real transfer.',
          'For production, derive progress from the actual operation when that information is available. Explain any remaining processing step after transfer, because sending bytes and accepting a file can finish at different times. If you cannot measure progress, choose an honest waiting state instead of a percentage that advances only because a timer ran.'
        ],code:'<label for="attachments">Attachments</label>\n<input id="attachments" type="file" multiple>\n<p id="upload-status" role="status">No transfer started.</p>',codeLanguage:'html'},
        {id:'cancel',title:'Make cancellation and restart understandable',paragraphs:[
          'While the sample is running, Cancel upload changes it to a cancelled state. Restart upload starts a fresh demonstration. Try cancelling near the beginning and near completion. The progress model here returns to zero; there is no resume operation. Do not label this example as resumable uploading or as a failed-network recovery feature.',
          'In an application, cancellation must reach the transfer mechanism, not just hide the bar. Explain whether a restart sends the file again and whether selected files remain available. Add genuine failure handling in the host application if needed: the shipped progress example illustrates ready, uploading, complete, and cancelled states, without simulating a server error.'
        ]},
        {id:'review',title:'Test selection and transport separately',paragraphs:[
          'Review empty and full selections, removal, long names, and keyboard access before testing the transfer. Then test delayed completion, cancellation, and the actual server’s failure response in the integrated application. Status should remain readable and available to assistive technology. Reduced motion should leave the current phase and value understandable even when transitions are quiet.',
          'Take the complete SL UI Library source package when integrating these controls. React and Next.js wrappers use the original controller and adjacent assets. The two article previews are independent demonstrations: selecting an example attachment does not feed the sample progress bar. Connect real files, transport, validation, and persistence explicitly in your own application.'
        ]}
      ],sources:uploadSources
    },
    ru:{
      title:'Загрузка файлов: выбор, прогресс и отмена',shortTitle:'Загрузка файлов',
      description:'Как разделить выбор файлов и загрузку: список вложений, честный прогресс, понятная отмена и подключение настоящей операции.',
      lead:'Выбрать файл и загрузить его — разные события. Интерфейс должен объяснять, какие вложения выбраны, началась ли передача и что произойдёт после отмены. Два примера на странице показывают выбор и прогресс отдельно. Они не читают твои файлы и ничего не отправляют на сервер.',
      sections:[
        {id:'selection',title:'Покажи вложения до передачи',paragraphs:[
          'Нажми Attach files в превью вложений. Каждое нажатие добавляет пример с именем и размером, а не открывает файлы твоего устройства. Удали один элемент, добавь его снова и очисти весь список. Так можно рассмотреть расположение строк, переходы и поведение фокуса, не выбирая личные документы для демонстрации и не создавая настоящую загрузку.',
          'В рабочем приложении покажи имена выбранных файлов, размеры и понятное действие удаления до отправки. У длинных названий нужно оставить достаточно контекста, чтобы различать похожие документы. Дай исправить выбор без повторения всей формы. Наличие файла в локальном списке подтверждает только выбор: сервер мог ещё вообще не получить ни одного байта.'
        ]},
        {id:'limits',title:'Объясни ограничения заранее',paragraphs:[
          'В исходном контроллере вложений есть ограничения количества и размеров в локальной модели выбора. Режим приложения может открыть обычный файловый диалог, а превью работает с примерными описаниями файлов. При переносе изучи реальные значения и согласуй их с требованиями продукта и серверной проверкой. Подпись рядом с полем должна обещать именно то, что принимает приложение.',
          'Если файл не принят, назови конкретное вложение и объясни возможное исправление. Уже принятые элементы оставь в списке, даже если следующий выбор оказался неудачным. Подсказки браузера о типах файлов помогают при выборе, но не заменяют проверку полученных данных. Сам выбор вложения не должен незаметно отправлять все остальные поля формы.'
        ]},
        {id:'progress',title:'Отдели измеренный прогресс от примера',paragraphs:[
          'В примере прогресса используется подписанный sample-архив. Start upload запускает локальную последовательность с таймером, которая заканчивается Upload complete. Проценты производит демонстрация: скорость твоего соединения здесь не измеряется. Этот элемент помогает рассмотреть обратную связь, но его завершение нельзя считать подтверждением настоящей передачи или сохранения архива в каком-либо сервисе.',
          'В продукте связывай прогресс с операцией, если её механизм предоставляет такие данные. Если после передачи нужна обработка, объясни и этот этап: отправленные байты и принятый файл могут означать разные моменты готовности. Когда измерить прогресс нельзя, используй честное состояние ожидания. Процент, который растёт только по таймеру, создаёт неверное ожидание скорости и результата.'
        ],code:'<label for="attachments">Attachments</label>\n<input id="attachments" type="file" multiple>\n<p id="upload-status" role="status">No transfer started.</p>',codeLanguage:'html'},
        {id:'cancel',title:'Проясни отмену и повторный запуск',paragraphs:[
          'Во время демонстрации Cancel upload переводит пример в отменённое состояние, а Restart upload запускает новую последовательность. Попробуй отмену в начале и почти в конце. Значение здесь возвращается к нулю, продолжения с прежнего места нет. Поэтому этот пример нельзя описывать как возобновляемую загрузку или восстановление после обрыва настоящей сети.',
          'В приложении отмена должна обращаться к механизму передачи, а не только прятать полосу. Объясни, отправляет ли повторный запуск файл заново и остаются ли вложения выбранными. Обработку настоящей ошибки при необходимости добавь на стороне приложения: готовый пример показывает ready, uploading, complete и cancelled. Сбой сервера он не имитирует и не обрабатывает.'
        ]},
        {id:'review',title:'Проверь выбор отдельно от передачи',paragraphs:[
          'Сначала просмотри пустой и заполненный список, удаление, длинные имена и управление клавиатурой. Затем в интегрированном приложении проверь медленное завершение, отмену и реальный ответ сервера с ошибкой. Статус должен оставаться читаемым и доступным вспомогательным технологиям. При уменьшении движения текущий этап и значение сохраняют смысл, даже если переходы становятся спокойнее.',
          'Для переноса бери полный пакет SL UI Library: обёртки React и Next.js используют исходный контроллер и соседние ассеты. Два превью в статье независимы. Примерное вложение из списка не передаётся в демонстрационную полосу прогресса. Настоящие файлы, транспорт, проверку и сохранение необходимо связать явно в приложении, а затем проверить как единый пользовательский сценарий.'
        ]}
      ],sources:uploadSources
    }
  },
  {
    slug:'sliders-and-number-inputs',demo:'sliders',
    en:{
      title:'Sliders and number inputs: choosing values with control',shortTitle:'Sliders and number inputs',
      description:'Choose between a slider and exact numeric entry. Explore volume and price-range controls, units, steps, keyboard behavior, and application boundaries.',
      lead:'A slider is useful when the relationship between values matters: quieter or louder, lower or higher. Exact entry becomes useful when a person already knows the number. Compare the volume and price-range examples, then decide how much precision your own interface needs.',
      sections:[
        {id:'precision',title:'Decide how precise the task is',paragraphs:[
          'Think about the question the control answers. Adjusting a preview until it feels right suits a slider. Entering a known budget or measurement may be easier with a number field. Do not make someone repeatedly drag a thumb when they arrived with an exact target. The appropriate control depends on the task, not the available decoration.',
          'A design can offer both interaction methods when precision and exploration matter together. If you add an editable number field, give it a visible label, units, and limits that agree with the slider. The shipped examples here show slider interactions; they do not include a second editable number input or demonstrate synchronization with one.'
        ]},
        {id:'volume',title:'Make the unit and current value visible',paragraphs:[
          'The volume example shows a percentage and a small level visualization. Moving the thumb changes local state and updates the visible value. Try the low end and the high end before inspecting intermediate positions. The percentage is a preview level: this component does not play audio or change the volume of your device.',
          'Keep a readable number beside the track when a useful value can be expressed in text. Otherwise the person must estimate from thumb position alone. Put the unit with the value and keep it consistent across labels, accessible output, and application data. A percentage and a stored audio gain need an explicit conversion in the application.'
        ]},
        {id:'range',title:'Name both ends of a selected range',paragraphs:[
          'The price example has separate minimum and maximum handles, with a combined value above the track. Try changing each end independently and bringing them together. The controller constrains the lower and upper values so they do not cross. Each handle has its own name, which matters when their visual positions become close.',
          'A range needs a clear domain and step. In this example, the local model uses a bounded dollar range and snapped increments. Those are sample choices rather than a pricing or currency service. If your product needs other units or precision, change the model deliberately and check the labels, formatting, limits, and keyboard increments together.'
        ],code:'<label for="level">Preview level</label>\n<input id="level" type="range"\n  min="0" max="100" step="1" value="64">',codeLanguage:'html'},
        {id:'keyboard',title:'Keep values reachable without dragging',paragraphs:[
          'A person should be able to reach and change a slider with the keyboard. The volume component is based on a native range input. The custom price handles support arrow keys and endpoints, with larger steps available through PageUp and PageDown. Try each handle in turn and confirm that its visible value follows its focus.',
          'Also check touch behavior on an actual device and with the assistive technology your audience uses. A custom multi-handle control has more interaction work than its appearance suggests. Keep the active handle distinguishable and prevent labels from colliding at narrow widths. A pointer-only recording cannot establish that an exact value is reachable for everyone.'
        ]},
        {id:'integration',title:'Connect values to the real application',paragraphs:[
          'The examples change local preview values only. They do not persist a preference or filter a product catalog. In your application, decide whether dragging updates a preview immediately, waits for release, or waits for an Apply action. Keep expensive requests separate from every small visual movement when the operation does not need that frequency.',
          'Use the complete SL UI Library package and inspect its current state and callback contract before wiring it. React and Next.js wrappers retain the original controller. Test endpoints, quick reversals, two equal range values, long unit labels, and reset. With reduced motion enabled, values should remain immediate and readable while decorative following effects become quieter.'
        ]}
      ],sources:sliderSources
    },
    ru:{
      title:'Слайдер или числовое поле: как выбирать значения',shortTitle:'Слайдеры и числовые поля',
      description:'Когда использовать слайдер и когда нужен точный ввод. Примеры громкости и диапазона цен, единицы, шаги и управление клавиатурой.',
      lead:'Слайдер удобен, когда важно соотношение значений: тише или громче, меньше или больше. Числовое поле помогает, когда человек уже знает нужное число. Сравни громкость и диапазон цен в примерах, затем реши, какая точность нужна твоему интерфейсу и как её будет удобно получить.',
      sections:[
        {id:'precision',title:'Начни с требуемой точности',paragraphs:[
          'Подумай, на какой вопрос отвечает элемент. Подстроить превью до подходящего ощущения удобно слайдером. Ввести известный бюджет или размер иногда проще числом. Если человек пришёл с точным значением, не заставляй его многократно подбирать положение бегунка. Выбор зависит от задачи и частоты корректировки, а внешний вид уже поддерживает выбранный способ управления.',
          'Когда нужны и исследование диапазона, и точность, можно предложить оба способа. Если добавляешь редактируемое число, задай видимую подпись, единицы и границы, совпадающие со слайдером. Готовые примеры на странице показывают работу слайдеров. Второго числового поля в них нет, и синхронизацию с таким полем они не демонстрируют: её нужно отдельно реализовать и проверить.'
        ]},
        {id:'volume',title:'Покажи текущее значение и единицы',paragraphs:[
          'В примере громкости есть процент и небольшая визуализация уровня. Перемещение бегунка меняет локальное состояние и число. Сначала попробуй оба края шкалы, затем промежуточные положения. Это уровень в превью: компонент не воспроизводит звук и не управляет громкостью твоего устройства. Поэтому изменение полосок здесь подтверждает только состояние демонстрации.',
          'Если значение можно понятно выразить текстом, оставь число рядом со шкалой. Иначе человеку придётся оценивать его только по положению бегунка. Единицы должны совпадать в подписи, доступном описании и данных приложения. Процент в интерфейсе и коэффициент усиления звука в программе могут требовать явного преобразования, которое относится к интеграции, а не к оформлению.'
        ]},
        {id:'range',title:'Дай отдельные имена границам диапазона',paragraphs:[
          'В примере цены два бегунка: минимальное и максимальное значение, а над шкалой показана общая пара. Измени каждый край отдельно и сблизь их. Контроллер ограничивает значения так, чтобы нижнее не перескакивало через верхнее. У каждого бегунка есть своё имя: это особенно важно, когда их положение почти совпадает визуально.',
          'У диапазона должны быть понятные границы и шаг. Здесь локальная модель использует ограниченную долларовую шкалу и фиксированные приращения. Это пример настройки, а не сервис цен или валют. Если продукту нужны другие единицы или точность, осознанно измени модель и вместе проверь форматирование, подписи, ограничения и величину изменения от клавиатуры.'
        ],code:'<label for="level">Preview level</label>\n<input id="level" type="range"\n  min="0" max="100" step="1" value="64">',codeLanguage:'html'},
        {id:'keyboard',title:'Сохрани управление без перетаскивания',paragraphs:[
          'До слайдера нужно добраться клавиатурой и изменить значение без мыши. Громкость построена на обычном input type="range". У собственных бегунков цены предусмотрены стрелки и переходы к краям, а PageUp и PageDown дают более крупный шаг. Пройди оба бегунка по очереди и сравни фокус, доступное имя и отображаемое значение.',
          'Проверь сенсорное управление на настоящем устройстве и со вспомогательной технологией своей аудитории. У собственного двухручечного слайдера больше требований, чем видно по красивой шкале. Активный бегунок должен различаться, а подписи — оставаться читаемыми на узком экране. Запись одного перетаскивания не доказывает, что нужного значения можно достигнуть любым способом ввода.'
        ]},
        {id:'integration',title:'Свяжи значения с настоящей задачей',paragraphs:[
          'Эти примеры меняют только локальные значения. Они не сохраняют предпочтения и не фильтруют каталог товаров. В приложении реши, применяется ли движение сразу, после отпускания или после Apply. Дорогой запрос не обязательно отправлять на каждый небольшой сдвиг: частоту операции выбирай по задаче отдельно от частоты обновления видимого положения бегунка.',
          'Возьми полный пакет SL UI Library и изучи текущий контракт состояния и callbacks перед подключением. Обёртки React и Next.js сохраняют исходный контроллер. Проверь края, быстрый разворот движения, равные границы диапазона, длинные единицы и сброс. При reduced motion числа должны обновляться сразу, а декоративное следование бегунка — оставаться спокойным и не мешать точности.'
        ]}
      ],sources:sliderSources
    }
  },
  {
    slug:'dropdown-menu-keyboard',demo:'menus',
    en:{
      title:'Dropdown menus: actions, selection, and keyboard behavior',shortTitle:'Dropdown menus',
      description:'Review an action menu and a sort menu with real keyboard behavior. Understand focus, selected items, disabled actions, and application integration.',
      lead:'An opened dropdown is only the beginning of a menu interaction. People also need to reach its items, understand a selection, dismiss the panel, and continue from a predictable place. Compare the action and sort examples: their rows look related but carry different meanings.',
      sections:[
        {id:'meaning',title:'Separate commands from settings',paragraphs:[
          'The Quick actions example changes a local sample draft. Duplicate draft increases a sample count, Pin draft toggles a choice, and archive or restore changes its local description. Try each operation and reopen the menu. Restore is unavailable before archiving, and duplication has a sample limit. None of these commands changes an actual document.',
          'The sort example chooses how three sample tasks are ordered. Date, Name, and Priority are mutually exclusive choices; Descending changes a separate on-or-off preference. This distinction should be visible and available to assistive technology. An action row, a radio choice, and a checkable setting should not all be described as the same anonymous clickable item.'
        ]},
        {id:'trigger',title:'Make opening and closing predictable',paragraphs:[
          'Name the trigger by what it opens, such as Quick actions or Sort tasks. Its expanded state should agree with the panel. Test opening with a pointer and with the keyboard, then dismiss without selecting anything. Keep the trigger reachable so a person can return to the page and immediately understand where they are.',
          'A command may close the menu after use, while a settings menu can stay open for several related changes. The samples reflect that distinction: quick actions close after selection, while sort choices can be adjusted together. Choose a closing rule for your task deliberately and preserve it when changing the component’s appearance or placement.'
        ]},
        {id:'keyboard',title:'Review the route through the items',paragraphs:[
          'In these controllers, arrow keys open or move through the menu, Home and End reach its ends, and Escape dismisses it with focus returned to the trigger. Character typing can find matching item text. Try the sequence using the actual item labels, then test it again after an action becomes unavailable.',
          'Check focus separately from selection. Moving to a row must make its position clear, while a radio or checked marker communicates a persistent choice. The custom menu needs its interaction pattern implemented consistently. Adding menu roles to arbitrary markup without matching focus behavior can make a simple list harder to use.'
        ],code:'<button type="button" aria-haspopup="menu"\n  aria-expanded="false" aria-controls="actions">\n  Quick actions\n</button>\n<!-- Opening, focus, items, and dismissal need matching behavior. -->',codeLanguage:'html'},
        {id:'layout',title:'Leave room for the opened menu',paragraphs:[
          'Review the menu inside its real card or toolbar, not only on an empty canvas. Long labels, narrow viewports, and an enclosing scroll area can expose clipping or an awkward panel position. Open the last visible trigger near a viewport edge and check that the items and focus indicator remain usable.',
          'Use clear wording for unavailable commands and preserve their disabled behavior. Keep destructive actions understandable from their labels and surrounding context. The archive in this sample is a reversible local demonstration; it does not establish a deletion or recovery policy for your product. Real permission and failure handling belong to the application.'
        ]},
        {id:'integration',title:'Connect commands without losing the menu behavior',paragraphs:[
          'When integrating SL UI Library, inspect the complete source package and connect each command to its actual application operation. A local sorted list does not sort a server dataset, and a sample duplicate count does not create a file. If the operation can fail, decide how the application communicates that result outside or alongside the menu.',
          'Keep the controller and adjacent styles with React or Next.js entry files. Ask an AI agent to preserve keyboard navigation, focus return, selected markers, and dismissal while adapting visual tokens. Before handoff, test rapid open and close, repeated selection, a disabled row, Escape, narrow widths, and reduced motion in the target layout.'
        ]}
      ],sources:menuSources
    },
    ru:{
      title:'Выпадающее меню: действия, выбор и клавиатура',shortTitle:'Выпадающие меню',
      description:'Как проверить меню действий и сортировки: фокус, выбранные пункты, недоступные команды, закрытие и подключение настоящих операций.',
      lead:'Раскрытая панель — только начало взаимодействия с меню. Человеку нужно добраться до пункта, понять выбор, закрыть список и продолжить работу из предсказуемого места. Сравни меню действий и сортировки: внешне строки похожи, но их смысл и поведение после выбора различаются.',
      sections:[
        {id:'meaning',title:'Разделяй команды и настройки',paragraphs:[
          'Quick actions меняет локальный пример черновика. Duplicate draft увеличивает примерный счётчик, Pin draft переключает закрепление, а архивирование и восстановление меняют локальное описание. Попробуй действия и снова открой панель. До архивирования Restore недоступен, а дублирование ограничено в модели примера. Настоящие документы эти команды не создают, не закрепляют и не переносят в архив.',
          'В сортировке выбирается порядок трёх примерных задач. Date, Name и Priority исключают друг друга, а Descending меняет отдельную настройку направления. Разница должна быть видимой и доступной вспомогательным технологиям. Команда, единичный выбор и отмечаемая настройка имеют разный смысл, даже если все они занимают по одной похожей строке внутри одной панели.'
        ]},
        {id:'trigger',title:'Сделай раскрытие и закрытие предсказуемыми',paragraphs:[
          'Дай запускателю имя по содержимому: например, Quick actions или Sort tasks. Его expanded-состояние должно совпадать с видимостью панели. Проверь открытие мышью и клавиатурой, затем закрой без выбора. Запускатель должен оставаться достижимым: после выхода из меню человеку нужно понять, где он находится и какое следующее действие доступно на странице.',
          'После команды меню может закрываться, а при настройке нескольких параметров оставаться открытым. В примерах это различие сохранено: Quick actions закрывается после действия, а варианты сортировки можно последовательно менять. Выбери правило под сценарий и сохрани его при адаптации оформления. Смена радиуса или положения панели не должна неожиданно менять привычную последовательность выбора.'
        ]},
        {id:'keyboard',title:'Пройди пункты с клавиатуры',paragraphs:[
          'В этих контроллерах стрелки открывают меню или перемещают фокус по пунктам, Home и End ведут к краям списка, а Escape закрывает панель с возвратом к запускателю. Ввод букв помогает найти пункт по его тексту. Попробуй последовательность с настоящими подписями, затем повтори её после действия, из-за которого одна строка стала недоступной.',
          'Проверяй фокус отдельно от выбора. Позиция активной строки должна быть заметной, а radio или checked-маркер — показывать сохранённое предпочтение. У собственного меню нужен согласованный способ управления. Одни роли menu на произвольной разметке ещё не создают готового поведения и могут сделать простой список сложнее для человека, который использует клавиатуру.'
        ],code:'<button type="button" aria-haspopup="menu"\n  aria-expanded="false" aria-controls="actions">\n  Quick actions\n</button>\n<!-- Opening, focus, items, and dismissal need matching behavior. -->',codeLanguage:'html'},
        {id:'layout',title:'Оставь место раскрытой панели',paragraphs:[
          'Посмотри меню в настоящей карточке или панели инструментов. Длинные названия, узкий экран и родительская область прокрутки могут обрезать содержимое или неудобно сместить раскрытие. Открой последний видимый запускатель у края окна. Проверь все строки, обводку фокуса и способ закрытия, а не только красивое положение панели в центре пустого кадра.',
          'У недоступной команды должны сохраняться понятная подпись и корректное отсутствие действия. Опасные операции требуют ясного контекста. Архивирование здесь обратимо в локальном примере, но это не обещание восстановления удалённых данных в твоём продукте. Права доступа, подтверждения и обработка неудачи относятся к настоящему приложению и требуют отдельного подключения и проверки.'
        ]},
        {id:'integration',title:'Подключи команды и сохрани управление',paragraphs:[
          'При интеграции SL UI Library прочитай полный пакет и свяжи команды с настоящими операциями. Переставленные локальные строки не сортируют серверный набор, а счётчик копий не создаёт файл. Если действие может завершиться ошибкой, заранее реши, где приложение покажет результат: рядом с меню, внутри подходящего сообщения или в связанной области страницы.',
          'Сохраняй контроллер и соседние стили вместе с входными файлами React или Next.js. Попроси AI-агента удержать клавиатурную навигацию, возврат фокуса, маркеры выбора и закрытие при смене визуальных токенов. До передачи проверь быстрое раскрытие и закрытие, повторный выбор, недоступную строку, Escape, узкую ширину и reduced motion в настоящей компоновке.'
        ]}
      ],sources:menuSources
    }
  },
  {
    slug:'tabs-and-page-navigation',demo:'tabs',
    en:{
      title:'Tabs and page navigation: switching content or moving through it',shortTitle:'Tabs and page navigation',
      description:'Distinguish tab panels, section navigation, and page links. Try real tab and section-index examples with keyboard and reduced-motion checks.',
      lead:'Several labels in a row can mean very different things. Tabs replace the visible panel, a section index moves through an existing document, and page links open separate destinations. Choose the behavior first, then make the active state and keyboard route match that choice.',
      sections:[
        {id:'choice',title:'Decide what changes when a label is selected',paragraphs:[
          'Ask whether the person stays in the same interface, moves to content already present, or opens another page. A project panel with Overview, Activity, and Files can use tabs. A long article can use section links. A documentation category with its own address needs navigation that behaves like a destination people can bookmark or share.',
          'Similar rounded labels can hide these differences visually. Give each pattern the semantics and behavior it actually needs. Do not use a tab role just to obtain a selected appearance. In particular, a language link that opens a translated page and a tab that swaps local content are different navigation decisions.'
        ]},
        {id:'tabs',title:'Use tabs for related panels',paragraphs:[
          'The project-tabs example switches between three local sample sections. Its visible panel changes along with the selected tab, and the panel is associated with the active label. Try selecting each option and moving into its content. These are sample project details; the Files panel does not load or manage your actual documents.',
          'Keep the active tab obvious after the pointer leaves. If panel content takes time to load in an application, choose an activation model that avoids repeatedly starting work as keyboard focus passes through labels. The shipped example has immediate local content. Its responsiveness does not establish the loading behavior of a connected account or remote dataset.'
        ]},
        {id:'sections',title:'Use an index for content that remains on the page',paragraphs:[
          'The section-index example contains a small scrollable article inside the component. Intro, Design, and Motion move through that internal region, and scrolling updates its current marker. Try scrolling manually after selecting a section. The index and the reading position should stay connected rather than showing two conflicting locations.',
          'This example does not navigate the browser to separate pages or change the main article’s URL. For a real document index, ordinary links to section IDs can provide meaningful destinations. Leave room above headings when the site has a fixed header, and make sure a copied section link opens at an understandable reading position.'
        ],code:'<nav aria-label="Article sections">\n  <a href="#design">Design</a>\n  <a href="#motion">Motion</a>\n</nav>\n<section id="design"><h2>Design</h2></section>',codeLanguage:'html'},
        {id:'keyboard',title:'Check selection and focus as separate signals',paragraphs:[
          'The sample tabs use left and right arrows to change the active tab, with Home and End reaching the first and last options. Only the current tab participates in the tab group’s sequential focus route. Test entering the group, changing panels, and moving onward into the content so focus never seems to disappear.',
          'The section index uses its own controls and marks the current reading location. Its animation follows selection, while reduced motion uses an immediate scroll. Try reversing direction and interrupting a programmatic scroll with manual input. A decorative marker should follow the actual state; it should never become the only clue to where the person is reading.'
        ]},
        {id:'integration',title:'Keep destinations and application state explicit',paragraphs:[
          'In your application, decide which view belongs in the URL and how browser Back should behave. That decision is separate from styling the tab indicator. Use actual links for actual destinations, and provide a sensible initial view when someone opens a shared address. Avoid restoring a stale local choice over the destination that the person explicitly requested.',
          'The SL UI Library examples change local sample content and reading position. Take the complete package, retain its controller and styles with React or Next.js entries, and connect any routing yourself. Review long labels, narrow widths, keyboard order, selected contrast, interrupted movement, and reduced motion before publishing the integrated page.'
        ]}
      ],sources:tabSources
    },
    ru:{
      title:'Вкладки и навигация: переключать содержимое или перемещаться по нему',shortTitle:'Вкладки и навигация',
      description:'Чем отличаются вкладки, оглавление и ссылки на страницы. Настоящие примеры с проверкой клавиатуры, выбранного состояния и reduced motion.',
      lead:'Несколько подписей в ряд могут означать разные действия. Вкладки меняют видимую панель, оглавление перемещает по существующему документу, а ссылки открывают отдельные страницы. Сначала выбери нужное поведение, затем согласуй с ним выделение и клавиатуру. По одной форме закруглённой плашки определить это невозможно.',
      sections:[
        {id:'choice',title:'Реши, что происходит после выбора',paragraphs:[
          'Человек остаётся внутри одного интерфейса, переходит к уже существующему содержимому или открывает другую страницу? Для панели проекта с Overview, Activity и Files подойдут вкладки. Для длинной статьи — оглавление. Раздел документации с собственным адресом требует навигации к месту, которое удобно сохранить, передать другому человеку или открыть напрямую из поиска.',
          'Похожие закруглённые подписи могут скрывать эту разницу внешне. Каждому варианту нужны семантика и управление по его назначению. Роль tab не стоит добавлять ради выделенной плашки. Например, ссылка на переведённую страницу и вкладка с заменой локального содержимого — разные решения. Они могут выглядеть близко, но по-разному работают с адресом и историей браузера.'
        ]},
        {id:'tabs',title:'Используй вкладки для связанных панелей',paragraphs:[
          'Пример project tabs переключает три локальных раздела. Видимое содержимое меняется вместе с выбранной вкладкой, а панель связана с её подписью. Попробуй каждый вариант, затем перейди к тексту панели. Здесь показаны примерные данные проекта: раздел Files не загружает, не открывает и не управляет твоими настоящими документами или подключёнными файлами аккаунта.',
          'Активная вкладка должна читаться после ухода курсора. Если в приложении содержимое загружается с задержкой, выбери модель активации, которая не запускает работу заново при каждом перемещении фокуса. В готовом примере данные локальные и меняются сразу. Эта отзывчивость не доказывает скорость подключённого аккаунта, сетевого запроса или другого удалённого источника данных.'
        ]},
        {id:'sections',title:'Оглавление перемещает по существующему тексту',paragraphs:[
          'Section index содержит маленькую прокручиваемую статью внутри компонента. Intro, Design и Motion перемещают по этой внутренней области, а ручная прокрутка обновляет текущий маркер. Выбери раздел, затем прокрути текст сам. Индекс и положение чтения должны оставаться связанными: два разных указания текущего места заставляют сомневаться, куда именно попал человек.',
          'Этот пример не открывает отдельные страницы и не меняет адрес основной статьи в браузере. В настоящем документе обычные ссылки на ID разделов дают понятные назначения. Оставь место перед заголовками, если у сайта фиксированная шапка. Проверь скопированную ссылку на раздел: после открытия она должна приводить к читаемому месту, а не к скрытому заголовку.'
        ],code:'<nav aria-label="Article sections">\n  <a href="#design">Design</a>\n  <a href="#motion">Motion</a>\n</nav>\n<section id="design"><h2>Design</h2></section>',codeLanguage:'html'},
        {id:'keyboard',title:'Различай выделение и фокус',paragraphs:[
          'У вкладок примера стрелки влево и вправо меняют активный вариант, Home и End ведут к первой и последней подписи. В последовательном обходе группы участвует текущая вкладка. Проверь вход в группу, смену панелей и дальнейший переход к содержимому, чтобы фокус не терялся при перестановке выделения и человек мог продолжить чтение с клавиатуры.',
          'У индекса разделов свои элементы управления и отметка текущего места чтения. Анимация следует выбору, а reduced motion делает перемещение мгновенным. Измени направление и прерви автоматическое движение ручной прокруткой. Декоративный маркер должен следовать настоящему состоянию. Он не должен быть единственной подсказкой, по которой можно определить выбранный раздел или положение внутри текста.'
        ]},
        {id:'integration',title:'Явно определи адреса и состояние приложения',paragraphs:[
          'В продукте реши, какое представление хранится в адресе и как должна работать кнопка Назад. Это отдельная задача от оформления индикатора вкладки. Для настоящих переходов используй ссылки и задай понятный начальный вид при открытии общего адреса. Старый локальный выбор не должен подменять страницу или раздел, который человек явно запросил по ссылке.',
          'Примеры SL UI Library меняют локальное содержимое и позицию чтения. Забирай полный пакет, сохраняй контроллер и стили с входными файлами React или Next.js, а маршрутизацию подключай самостоятельно. Перед публикацией просмотри длинные подписи, узкий экран, порядок клавиатуры, контраст выбранного состояния, прерванное движение и уменьшение анимации уже на интегрированной странице.'
        ]}
      ],sources:tabSources
    }
  }
];
