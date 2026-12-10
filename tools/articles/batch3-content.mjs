// Corresponding section IDs keep deep links intact when switching languages.
const numberSources = [
  {label:'MDN: inputmode',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode'},
  {label:'MDN: Intl.NumberFormat',url:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat'},
  {label:'MDN: Constraint validation',url:'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation'}
];
const labelSources = [
  {label:'WAI: Labeling controls',url:'https://www.w3.org/WAI/tutorials/forms/labels/'},
  {label:'WAI: Form instructions',url:'https://www.w3.org/WAI/tutorials/forms/instructions/'},
  {label:'WAI: User notification',url:'https://www.w3.org/WAI/tutorials/forms/notifications/'}
];
const overlaySources = [
  {label:'WAI: Modal dialog pattern',url:'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'},
  {label:'MDN: Opening a dialog with showModal()',url:'https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal'},
  {label:'MDN: aria-expanded',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded'}
];
const loadingSources = [
  {label:'MDN: aria-busy',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy'},
  {label:'MDN: AbortController',url:'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'},
  {label:'WAI: Status messages',url:'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'}
];
const undoSources = [
  {label:'MDN: The status role',url:'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role'},
  {label:'WAI: Timing adjustable',url:'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html'},
  {label:'WAI: Error prevention for transactions and data',url:'https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html'}
];

const amountFormatting = `function displayAmount({ minor, currency }, locale) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(minor / 100);
}`;

const labeledField = `<label for="project-site">Project website</label>
<input id="project-site" name="projectSite" type="url"
  placeholder="https://example.com" aria-describedby="site-help">
<p id="site-help">Include https:// or http://.</p>`;

const openDialog = `const launcher = document.getElementById("new-project");
const dialog = document.getElementById("project-dialog");

launcher.addEventListener("click", () => {
  dialog.showModal();
});`;

const savedViewsState = `function savedViewsState(result) {
  switch (result.status) {
    case "pending": return "loading";
    case "failed": return "error";
    case "ready": return result.views.length ? "list" : "empty";
  }
}`;

const removalFeedback = `<p id="file-feedback" role="status"></p>
<button id="restore-file" type="button" hidden>Undo</button>`;

export const batch3Articles = [
  {
    slug:'numeric-input-validation',demo:'numbers',
    en:{
      title:'Numeric input validation for amounts and dimensions',shortTitle:'Numeric input validation',
      description:'Keep numeric drafts editable, store amounts in minor units, and validate both dimensions when the aspect ratio is locked. Try the Amount and Dimensions fields.',
      lead:'While you edit a price or width, the typed text can fall outside the field’s rules. Enter 12,5 in Amount or change a locked Width. Watch what happens to the text under the caret, the accepted value, and the formatted preview.',
      sections:[
        {id:'draft',title:'Keep the text people are editing',paragraphs:[
          'Type 12, then a comma, then 5 in Amount. The draft keeps your spelling while the preview shows the accepted amount with two decimal places. Press Enter to normalize the valid draft to 12.50. Now add a third fractional digit. The field shows its error and the preview keeps the previous accepted amount. Escape restores that amount in the input.',
          'Keep the literal draft while a person edits. Rewriting it on each keystroke can move the caret while someone finishes a fraction or corrects a digit. Check the visible draft before submission. The accepted value in your model may belong to an earlier edit.'
        ]},
        {id:'minor-units',title:'Store the amount and format it for display',paragraphs:[
          'Amount treats 12.5 and 12,5 as 1,250 minor units. The parser accepts up to two decimal places, with a period or comma as the decimal mark. The accepted integer runs from 0 to 99,999,999,999 minor units. Plus, minus, and the up and down arrow keys step by 100 minor units, clamped at either end of that range.',
          'With 12,5 entered, switch from RUB to USD. The amount keeps its integer and the preview changes currency. The selection represents denomination. A currency conversion would require a rate, a rounding rule, and a decision about when to apply them. The host code below formats already accepted values for this two-decimal model. Use the currency’s actual minor-unit precision if the app adds other denominations.'
        ],code:amountFormatting,codeLanguage:'js'},
        {id:'dimensions',title:'Validate the linked dimensions together',paragraphs:[
          'Dimensions starts at 1920 × 1080 with proportions locked. Enter 1280 for Width and the paired Height becomes 720. The component computes and rounds the other side, then checks both against the supported range of whole numbers from 1 to 16,384. With 16:9 still locked, type 10000 for Height. The resulting width would exceed the limit, so the accepted pair stays put.',
          'Choose a ratio preset to recompute height from the current width. Unlock the proportions to edit each side independently. In an image tool, also check the total pixel budget. Two valid dimensions can still produce an image too large for the export service.'
        ]},
        {id:'constraints',title:'Make the input rules visible',paragraphs:[
          'Give the field a label and show the unit near it. For dimensions, say that the whole numbers represent pixels and explain when the lock can change the other field. For an amount, identify the currency and show a decimal example. A decimal or numeric inputmode helps a touch keyboard present relevant keys. The parser still needs to handle pasted text.',
          'Say which condition failed. Someone who enters 0 for Width can fix it with a specific lower bound. Someone who enters a valid Height while the ratio is locked needs to know the resulting Width exceeded its limit. Keep draft validation in the form and recheck accepted values at the service boundary if the operation sends them elsewhere.'
        ]},
        {id:'review',title:'Test edits near the boundaries',paragraphs:[
          'Paste a decimal with a comma, clear the input, and try a number just above the maximum. Check the keyboard steps at zero and at the top of the range. After an invalid edit, change the currency and confirm that the form still distinguishes the draft from the accepted amount before saving.',
          'For Dimensions, try a zero, a fraction, and a locked edit that pushes the other side over its limit. Then unlock the ratio and retry the same valid side. Compare the message, the two fields, and the preview at each step. The examples update local component values. Connect those values to your real price or image operation in the host application.'
        ]}
      ],sources:numberSources
    },
    ru:{
      title:'Проверка числовых полей для сумм и размеров',shortTitle:'Проверка числовых полей',
      description:'Как сохранить редактируемый ввод, хранить сумму в копейках или центах и проверять обе стороны при фиксированных пропорциях. Примеры Amount и Dimensions.',
      lead:'В поле цены и в поле ширины вводят числа. Пока человек дописывает или исправляет цифру, введённая строка может временно выйти за ограничения. Попробуй набрать 12,5 в Amount и изменить ширину при закрытом замке в Dimensions. Текст под курсором, принятое значение и предпросмотр меняются по своим правилам.',
      sections:[
        {id:'draft',title:'Сохраняй строку во время редактирования',paragraphs:[
          'Введи в Amount 12, потом запятую и 5. В поле сохранится твоя запись, а в предпросмотре сумма отобразится с двумя знаками после разделителя. Нажми Enter, чтобы привести корректную строку к виду 12.50. Добавь третий знак после точки. Поле покажет ошибку, а в предпросмотре останется последняя принятая сумма. Escape вернёт её и в поле.',
          'Храни строку в том виде, в каком её набирают. Если перезаписывать её на каждом нажатии, курсор может перескочить при вводе дробной части или исправлении цифры посередине. Отдельно реши, когда форма готова к отправке. В модели может остаться прежнее корректное число, поэтому перед сохранением проверь и то, что сейчас видно в поле.'
        ]},
        {id:'minor-units',title:'Храни сумму целым числом и форматируй её для показа',paragraphs:[
          'В Amount запись 12.5 и запись 12,5 дают 1 250 минимальных денежных единиц. Проверка принимает до двух знаков после точки или запятой. Допустимый диапазон целого значения от 0 до 99 999 999 999 таких единиц. Кнопки плюс и минус и стрелки вверх и вниз меняют его на 100 единиц за шаг, останавливаясь на границах диапазона.',
          'Введи 12,5 и переключись с RUB на USD. Целое число сохранится, а в предпросмотре сменится валюта. Здесь ты выбираешь, в какой валюте задана сумма. Для пересчёта понадобятся курс, правило округления и момент его применения. Код ниже показывает форматирование уже принятой суммы в приложении с двумя десятичными знаками. Если добавишь валюты с другой точностью, учитывай их минимальные единицы отдельно.'
        ],code:amountFormatting,codeLanguage:'js'},
        {id:'dimensions',title:'Проверяй связанные размеры вместе',paragraphs:[
          'В Dimensions начальный размер 1920 × 1080, пропорции зафиксированы. Введи ширину 1280 и получишь высоту 720. Компонент вычисляет и округляет вторую сторону, затем проверяет, что оба значения целые и попадают в диапазон от 1 до 16 384. При тех же пропорциях 16:9 введи в поле высоты 10000. Расчётная ширина превысит предел, и принятая пара сохранится.',
          'Выбери готовое соотношение сторон и посмотри, как предпросмотр пересчитается от текущей ширины. Открой замок, чтобы редактировать стороны независимо. В редакторе изображений проверь и ограничения самой операции, например сколько пикселей можно экспортировать за раз. Допустимые по отдельности ширина и высота иногда дают изображение, которое сервис экспорта уже не обработает.'
        ]},
        {id:'constraints',title:'Объясняй единицы и ограничения рядом с полем',paragraphs:[
          'Дай полю подпись и укажи единицу измерения рядом. Для размеров скажи, что нужны целые значения в пикселях, и объясни, когда замок меняет соседнее поле. Для суммы укажи валюту и приведи пример с дробной частью. Десятичный или числовой inputmode помогает показать нужные клавиши на телефоне. Вставленный текст всё равно проверяй по правилам формы.',
          'В сообщении укажи, какое условие нарушено. Если в ширину ввели 0, подскажи нижнюю границу. Если при закрытом замке допустимая высота дала слишком большую ширину, объясни, какая сторона вышла за пределы. Проверяй редактируемую строку в форме, а при отправке повторно проверяй принятые данные там, где будет выполняться операция.'
        ]},
        {id:'review',title:'Проверь правки на границах диапазона',paragraphs:[
          'Вставь дробь с запятой, очисти поле и попробуй сумму чуть больше максимальной. Проверь шаги с клавиатуры у нуля и верхней границы. Оставь неправильную строку и переключи валюту. Убедись, что при сохранении форма различает то, что осталось в поле, и последнюю принятую сумму из модели.',
          'В Dimensions проверь ноль, дробь и изменение при закрытом замке, из-за которого вторая сторона выходит за пределы. Затем открой замок и повтори тот же ввод. Сверь сообщение, оба поля и предпросмотр после каждого действия. Примеры меняют локальные значения компонента. Расчёт цены или обработку изображения подключи в самом приложении.'
        ]}
      ],sources:numberSources
    }
  },
  {
    slug:'input-labels-placeholders',demo:'labels',
    en:{
      title:'Input labels, placeholders, and help text in web forms',shortTitle:'Input labels and placeholders',
      description:'Give form fields names that stay visible, use placeholders for examples, and connect help and errors to the right input. Try Link and Inline validation.',
      lead:'A placeholder can show what goes into an empty field. Once it disappears, people still need to know which field they filled and how to fix it. Compare the compact Link example with the labeled Project name field.',
      sections:[
        {id:'labels',title:'Keep the field name visible after typing',paragraphs:[
          'Enter Website launch. Project name stays above the input while the example inside disappears. A durable label helps when several filled fields show similar values. In a project form, a name, a short title, and a workspace name might all contain the same word.',
          'Associate the visible label with the input using label and for with a matching id, or wrap the input inside its label as Project name does. The visible words then supply the accessible name, and a click on the label can focus the field. Check a filled form at a narrow width and at higher zoom to make sure labels remain easy to match with their inputs.'
        ]},
        {id:'placeholder',title:'Use a placeholder for an example',paragraphs:[
          'In the compact Link example, Website link… is a visible placeholder. The input has the accessible name Website link through aria-label. Paste example.com and the placeholder disappears. The control still has its programmatic name, but looking at the filled field alone gives less context than a visible label. Try both examples after filling them to see the difference.',
          'In a larger form, use a durable label such as Project website and an example such as https://example.com inside the empty input. Keep any rule that remains relevant after typing in nearby help text. This separate HTML snippet is one way to mark up your own field. It asks for a scheme explicitly. The Link demo can add https:// to an address entered without one.'
        ],code:labeledField,codeLanguage:'html'},
        {id:'guidance',title:'Give hints before a check and corrections afterward',paragraphs:[
          'Use at least three characters appears under Project name before you touch it. Enter two letters, then choose Check name. The message changes to Enter at least three characters. The check uses the value after trimming surrounding whitespace. Editing after a result returns the message to its initial guidance, so Looks good does not linger beside a changed name.',
          'Connect reusable help or error text with aria-describedby and apply aria-invalid when the field is actually invalid. Keep the message close enough to scan with the input. For a form with help and an error in separate elements, use their respective IDs in the description so each can be read with the field when relevant.'
        ]},
        {id:'checks',title:'Describe what the check can establish',paragraphs:[
          'Paste example.com into Link and press Enter to see the normalized address and local details. Then try ftp://example.com or an address with a space inside it. The component checks HTTP or HTTPS syntax and its own format rules locally. The host and path are derived from the typed address. The example makes zero requests to the website.',
          'Likewise, Looks good confirms the name meets this example’s length rule. A real project form might also need to check availability on the server. Phrase each message to match the evidence you have, and attach a returned error to the relevant field. Give people a correction they can make, such as choosing another name within this workspace.'
        ]},
        {id:'review',title:'Review the filled and invalid form',paragraphs:[
          'Tab through the examples with a value already entered. Can you tell what each field expects once the placeholder has vanished? Next enter an invalid name and correct it while staying in the field. Check that the visible message changes and that a screen reader can read the name, current value, and relevant guidance.',
          'In your form, try a long label, a pasted address, and a server response that rejects well-formed input. Keep the label connected after the response and preserve the text so the reader can correct one part of the value.'
        ]}
      ],sources:labelSources
    },
    ru:{
      title:'Подписи полей, плейсхолдеры и подсказки в веб-формах',shortTitle:'Подписи полей и плейсхолдеры',
      description:'Как оставить подпись видимой, показать пример в плейсхолдере и связать подсказку или ошибку с полем. Примеры Link и Inline validation.',
      lead:'Плейсхолдер показывает, что можно ввести в пустое поле. После ввода человеку всё ещё нужно понимать, какое поле он заполнил и как исправить значение. Сравни компактный Link с полем Project name, где подпись остаётся сверху. Потом попробуй то же самое на знакомой форме, в которой уже заполнены все поля.',
      sections:[
        {id:'labels',title:'Оставляй подпись видимой после ввода',paragraphs:[
          'Посмотри на поле имени до и после ввода Website launch. Подпись Project name остаётся сверху, а пример внутри исчезает. Так проще проверить заполненную форму, особенно если значения похожи. Например, одно и то же слово может встретиться в названии проекта, кратком заголовке и названии рабочего пространства.',
          'Свяжи видимую подпись с полем через label и for с таким же id, как у ввода. Можно вложить input в label, как в Project name. Тогда видимая подпись задаёт доступное имя, а нажатие на неё переводит фокус в поле. Проверь заполненную форму на узком экране и при увеличенном масштабе. Должно быть понятно, к какому полю относится каждая подпись.'
        ]},
        {id:'placeholder',title:'Показывай в плейсхолдере пример',paragraphs:[
          'В компактном Link текст Website link… виден в плейсхолдере. Доступное имя Website link задано через aria-label. Вставь example.com, и плейсхолдер исчезнет. Доступное имя сохранится, а при чтении заполненного поля глазами контекста будет меньше, чем у поля с постоянной подписью. Заполни оба примера и посмотри, как они читаются в таком состоянии.',
          'В большой форме используй постоянную подпись вроде «Сайт проекта», а в пустом поле покажи пример https://example.com. Правило, которое пригодится и после ввода, вынеси в подсказку рядом. Ниже отдельный пример HTML для твоей формы. Он просит ввести адрес со схемой. В демо Link адрес можно набрать без неё, и компонент сам добавит https://.'
        ],code:labeledField,codeLanguage:'html'},
        {id:'guidance',title:'Дай подсказку до проверки и объясни ошибку после',paragraphs:[
          'Под Project name подсказка Use at least three characters видна сразу. Введи две буквы и нажми Check name. Появится Enter at least three characters. Проверка считает длину строки после удаления пробелов по краям. Когда ты снова начнёшь редактировать, вернётся исходная подсказка. Подтверждение Looks good относится только к уже проверенному имени.',
          'Свяжи текст подсказки или ошибки с полем через aria-describedby. Задавай aria-invalid при обнаруженной ошибке. Размести сообщение достаточно близко, чтобы его было легко прочитать вместе с полем. Если подсказка и ошибка находятся в отдельных элементах, укажи в описании их идентификаторы в тот момент, когда соответствующие сообщения нужны человеку.'
        ]},
        {id:'checks',title:'Говори, что именно проверило поле',paragraphs:[
          'Вставь example.com в Link и нажми Enter. Компонент покажет нормализованный адрес и его детали. Потом попробуй ftp://example.com или адрес с пробелом посередине. Link проверяет синтаксис HTTP или HTTPS и свои ограничения формата локально. Домен и путь берутся из введённой строки. Для такой проверки компоненту достаточно текста адреса, запросов к сайту нет.',
          'В поле имени Looks good подтверждает только выполнение правила длины. В настоящей форме может понадобиться ещё и проверка доступности имени на сервере. Формулируй сообщение по результату конкретной проверки. Если сервер вернул ошибку, свяжи её с нужным полем и объясни, как исправить значение, например выбрать другое имя в этом рабочем пространстве.'
        ]},
        {id:'review',title:'Проверь заполненные поля и исправление ошибок',paragraphs:[
          'Пройди оба примера клавишей Tab с уже введёнными значениями. Сможешь определить назначение каждого поля, когда плейсхолдер исчез? Затем введи короткое имя, получи ошибку и исправь её в том же поле. Проверь, как меняется видимое сообщение и читает ли скринридер имя поля, введённое значение и актуальную подсказку.',
          'В своей форме попробуй длинную подпись, вставленный из другого приложения пример и ответ, в котором сервер отвергает значение с подходящим форматом. Проверь, что подпись осталась связана с полем после ответа. Сохрани набранную строку, чтобы человек мог исправить одну её часть без повторного заполнения.'
        ]}
      ],sources:labelSources
    }
  },
  {
    slug:'dialog-popover-focus',demo:'overlays',
    en:{
      title:'Choosing a modal dialog or popover and managing focus',shortTitle:'Dialog and popover focus',
      description:'Compare a local project dialog and an anchored popover. Learn where focus goes on open, where Tab can move, and what happens when an overlay closes.',
      lead:'Open New project and Project info with the keyboard. One presents a creation task to finish or cancel. The other opens context beside its button. Follow the focus in each example to see what you can do while the panel is open.',
      sections:[
        {id:'choose',title:'Choose the overlay by the job',paragraphs:[
          'Use a modal dialog for a self-contained task a person must finish or leave before continuing. A project-creation form is one example. Name the task in the title and provide a clear way to dismiss the dialog and resume at the same point.',
          'Use an anchored popover for context that belongs beside a control. Project info opens a read-only panel with Website launch, Owner, and Updated. You can read it and move on without committing anything. Put the panel near its trigger and check both directions of placement if the element sits close to a viewport edge.'
        ]},
        {id:'modal',title:'Move focus into a modal task',paragraphs:[
          'Open New project with Enter. Focus goes to Project name. With a valid name entered, press Tab through the controls and then try Shift+Tab in the other direction. The example loops keyboard focus inside its panel. Escape or Cancel closes the panel. When focus was inside, it returns to the New project control.',
          'An input can be a sensible first stop in a one-field dialog. For a long document, start at a heading or the first meaningful block so the reader can take in the content. For an action with serious consequences, consider starting on the control that backs out. Initial focus should match what the person needs to understand or do next.'
        ]},
        {id:'popover',title:'Keep the popover in the surrounding flow',paragraphs:[
          'Project info opens beside its button and moves focus to the Close button inside the panel. It has no modal Tab loop. Try Escape while focus is inside and observe where it returns. Reopen the panel and click outside it to dismiss it. The controller also exposes the open state through aria-expanded on the trigger.',
          'Decide where focus belongs based on the content. A read-only panel can offer a single stop for its text. A panel with controls needs an order people can follow after opening it. If an outside click dismisses the popover and lands on another control, let that new target receive focus so the click can do its intended job.'
        ]},
        {id:'integration',title:'Set the scope of modality in your application',paragraphs:[
          'The Glass overlays stay inside their component. New project makes its own background context inert and handles the Tab loop within the sample. Create records the entered name in local state and shows a local confirmation. The examples stay on this page, so an application route or a project-creation service needs its own integration.',
          'For an application-wide modal, plan which background becomes unavailable and where focus should land on close. The separate host snippet opens a named native dialog, making the rest of its document inert. Give it a title, suitable initial focus, and a Cancel button.'
        ],code:openDialog,codeLanguage:'js'},
        {id:'review',title:'Test the full focus trip',paragraphs:[
          'Start from a control before the trigger. Open it with Enter, move forward and backward, then close with Escape and check the next Tab stop. Repeat with the cancel control and with a pointer. If confirming an action removes the launcher, set focus to a sensible next place, such as the first row of the updated project list.',
          'Reopen and close each panel quickly and check what remains reachable after the transition. Try a narrow viewport, higher zoom, and reduced motion. The panel should stay readable, and the focus destination should make sense with or without animation. In the real application, review those same paths after a successful request and after an error that leaves the dialog open.'
        ]}
      ],sources:overlaySources
    },
    ru:{
      title:'Как выбрать диалог или поповер и настроить фокус',shortTitle:'Фокус в диалоге и поповере',
      description:'Сравни модальный диалог и поповер у кнопки. Куда переводить фокус при открытии, что делает Tab и куда возвращаться после закрытия.',
      lead:'Открой New project и Project info с клавиатуры. Оба показывают стеклянную панель, но только в одной нужно закончить действие или выйти из него, прежде чем продолжить. Разница заметна по тому, где появляется панель, куда двигается фокус и какие действия доступны, пока она открыта.',
      sections:[
        {id:'choose',title:'Выбирай панель по задаче',paragraphs:[
          'Используй модальный диалог, когда человеку нужно завершить короткую самостоятельную задачу или выйти из неё, прежде чем продолжить. Форма создания проекта подходит для разбора. Назови задачу в заголовке и оставь понятный способ выйти. Если человек открыл диалог случайно, он должен иметь возможность закрыть его и вернуться к тому, что делал.',
          'Поповер пригодится, когда нужны сведения рядом с кнопкой. Project info открывает панель с названием Website launch, владельцем и временем обновления. Её можно прочитать и продолжить работу, ничего не подтверждая. Размещай панель рядом с кнопкой и проверь позицию у края экрана, где для открытия сверху или снизу может не хватить места.'
        ]},
        {id:'modal',title:'Переводи фокус в модальный диалог',paragraphs:[
          'Открой New project клавишей Enter. Фокус перейдёт в Project name. Введи допустимое имя и пройди элементы клавишей Tab, затем в обратную сторону сочетанием Shift+Tab. В примере фокус с клавиатуры движется по кругу внутри панели. Escape и Cancel её закрывают. Если фокус был внутри, он возвращается на кнопку New project.',
          'В диалоге с одним полем можно начать с ввода. В длинном документе удобнее поставить фокус на заголовок или первый смысловой блок, чтобы человек мог прочитать содержимое по порядку. Для действия с серьёзными последствиями рассмотри кнопку отмены как первый элемент. Начальная позиция зависит от того, что человеку нужно понять или сделать сразу после открытия.'
        ]},
        {id:'popover',title:'Оставляй поповер в общем порядке фокуса',paragraphs:[
          'Project info раскрывается рядом со своей кнопкой и переводит фокус на кнопку закрытия внутри панели. Tab может выйти из неё. Нажми Escape, пока фокус внутри, и посмотри, куда он вернётся. Снова открой панель и щёлкни снаружи, чтобы её закрыть. Состояние открытия передаётся через aria-expanded у кнопки.',
          'Выбирай место фокуса с учётом содержимого. Для блока со сведениями может хватить одной остановки, с которой читается текст. Если в панели есть кнопки, продумай порядок перехода между ними. Когда щелчок вне поповера закрывает его и попадает по другому элементу, дай этому элементу получить фокус и обработать действие.'
        ]},
        {id:'integration',title:'Задай область модальности в своём приложении',paragraphs:[
          'Стеклянные панели остаются в пределах компонента. New project временно блокирует свой фон и удерживает Tab внутри панели примера. Create записывает имя в локальное состояние и показывает подтверждение здесь же. Примеры остаются на этой странице. Переход на другой адрес или создание проекта в сервисе нужно подключить в приложении.',
          'Для модального окна всего приложения заранее определи, какой фон должен стать недоступен и куда вернётся фокус. В примере кода само приложение открывает именованный нативный dialog в том же документе. Браузер делает остальной документ недоступным для взаимодействия. Задай заголовок, начальную позицию фокуса и кнопку Cancel. Это отдельный пример с нативным диалогом рядом с исходными Glass-компонентами.'
        ],code:openDialog,codeLanguage:'js'},
        {id:'review',title:'Проверь путь фокуса целиком',paragraphs:[
          'Начни с элемента перед кнопкой открытия. Открой панель через Enter, пройди вперёд и назад, закрой её через Escape и проверь, куда переведёт следующий Tab. Повтори с кнопкой отмены и мышью. Если после подтверждения исходная кнопка исчезает, поставь фокус в подходящее место, например на первую строку обновлённого списка проектов.',
          'Быстро закрой и заново открой каждую панель. Проверь, что доступно с клавиатуры после перехода. Попробуй узкий экран, увеличенный масштаб и уменьшенное движение. Панель должна оставаться читаемой, а место фокуса понятным при любом движении. В приложении повтори проверку после успешного запроса и после ошибки, при которой диалог остаётся открыт.'
        ]}
      ],sources:overlaySources
    }
  },
  {
    slug:'skeleton-empty-states',demo:'loading',
    en:{
      title:'Skeleton loading, empty states, and failed requests',shortTitle:'Skeleton loading and empty states',
      description:'Show a skeleton while data is pending, an empty state when a list is confirmed empty, and a recovery message for a real failure. Try two Glass examples.',
      lead:'A blank panel can mean data is on its way, the list is empty, or a request failed. Each outcome calls for a different next step. Try reloading the Weekly summary and adding the first saved view, then map those states to your own data.',
      sections:[
        {id:'loading',title:'Reserve space while a result is pending',paragraphs:[
          'Click Reload summary. A skeleton replaces the summary in the same slot. The original summary returns after a 950-millisecond local timer. Try again and click Cancel reload before it finishes. The timer drives the transition entirely in the preview with the same sample data.',
          'Model a skeleton on the incoming content. A row of matching height can hold the place of the title and detail so the nearby button stays easy to find. For a refresh with useful old results, you may be able to keep them visible and add a smaller updating message. Save the blank placeholder for a region that has no useful content to show yet.'
        ]},
        {id:'empty',title:'Show an empty state after the list is known',paragraphs:[
          'The saved view demo begins at No saved views. Choose Add view to see the local Overview row and focus move to its remove button. Remove saved view returns the empty message and focuses Add view. The wording explains both what the collection contains now and what the primary action will put there.',
          'Use the cause of the empty state to choose that action. An account with zero saved views can offer Add view. A populated list with zero filter matches can offer Clear filters while preserving the existing items. A screen that keeps showing No saved views during every refresh would make both situations hard to recognize.'
        ]},
        {id:'failure',title:'Give failed requests their own recovery',paragraphs:[
          'A failed request leaves the list unknown. For a real view service, say that the views could not be loaded and offer a retry where that action makes sense. If you have a cached list, label it as previously loaded and let the reader see it while deciding what to do next. These demos cover a simulated reload and a known empty list.',
          'The separate host snippet assumes a request result with a status and a views array on success. Render the empty state only from a ready result with zero views. When the user cancels a refresh, return to the previous known view if you have one. For fetch, AbortController can stop the request. Also guard against an older response replacing a newer result.'
        ],code:savedViewsState,codeLanguage:'js'},
        {id:'announce',title:'Explain progress without reading the decoration',paragraphs:[
          'The summary marks the changing slot aria-busy while it is waiting and hides the decorative skeleton from assistive technology with aria-hidden. A separate message announces Loading summary, Summary loaded, or Reload cancelled. The existing button stays available to cancel. Give equivalent information through text so people can follow progress when the visual transition is hard to see.',
          'On your screen, point the busy state at the region being updated. Clear it on completion, cancellation, and failure. Keep any status announcement outside a busy region when it needs to be read during the update, and check that repeating the action produces intelligible announcements. The placeholder itself can remain purely visual.'
        ]},
        {id:'review',title:'Test slow, empty, and failed results',paragraphs:[
          'Cancel a refresh and retry right away. An earlier operation should never redraw the region after a newer one finishes. Simulate a slow response and a request failure in your application. Check what text is visible, what stays in place, and where someone can retry.',
          'Add and remove the last view with the keyboard. Focus should land where a person can act after the row disappears. Try reduced motion and a narrow screen. The app should still distinguish loading, known empty, and failed states. In an integration, drive those messages from the actual request and saved collection.'
        ]}
      ],sources:loadingSources
    },
    ru:{
      title:'Скелетон загрузки, пустое состояние и ошибка запроса',shortTitle:'Скелетон и пустое состояние',
      description:'Когда показывать скелетон, что предложить в пустом списке и как сообщить об ошибке запроса. Два примера Glass с пояснением состояний.',
      lead:'Пустая панель может означать, что данные ещё загружаются, список пуст или запрос завершился ошибкой. В каждом случае человеку нужно своё следующее действие. Попробуй обновить Weekly summary и добавить первое сохранённое представление в двух примерах. Затем сопоставь эти состояния с тем, какие данные есть у твоего экрана.',
      sections:[
        {id:'loading',title:'Оставь место под данные, пока идёт загрузка',paragraphs:[
          'Нажми Reload summary. Пример заменит сводку скелетоном в той же области. Через 950 миллисекунд локальный таймер вернёт исходную сводку. Запусти обновление ещё раз и нажми Cancel reload до конца ожидания. Оба действия происходят внутри примера. Здесь таймер показывает смену состояния, а данные сводки уже есть на странице.',
          'Подстрой скелетон под содержимое, которое появится на его месте. Строка подходящей высоты оставит место под заголовок и детали, а соседняя кнопка останется на виду. Если при обновлении предыдущие данные всё ещё полезны, их можно оставить и добавить короткое сообщение об обновлении. Заглушка пригодится в области, где пока нечего показать.'
        ]},
        {id:'empty',title:'Покажи пустое состояние, когда состав списка известен',paragraphs:[
          'Пример сохранённых представлений начинается с No saved views. Нажми Add view. Появится локальная строка Overview, а фокус перейдёт на кнопку её удаления. Remove saved view вернёт пустое состояние и фокус на Add view. Из текста понятно, что сейчас есть в списке и что появится после основного действия.',
          'Выбирай действие по причине, из-за которой список пуст. Для нового аккаунта подойдёт кнопка добавления представления. Если заполненный список опустел из-за фильтров, предложи сбросить их, сохранив существующие элементы. Если выводить No saved views во время каждого обновления, по экрану будет трудно понять, есть ли данные и что с ними произошло.'
        ]},
        {id:'failure',title:'Дай способ продолжить после ошибки запроса',paragraphs:[
          'При ошибке запроса состав списка остаётся неизвестен. В настоящем сервисе напиши, что представления не загрузились, и предложи повторить попытку, если это поможет. Если у тебя есть сохранённые ранее результаты, пометь их как загруженные ранее и оставь видимыми. В примерах на странице можно проверить имитацию обновления и работу со списком, который действительно пуст в локальном состоянии.',
          'В отдельном фрагменте для приложения у результата запроса есть статус, а при успехе ещё и массив представлений. Рисуй пустое состояние только после успешного ответа с пустым массивом. При отмене обновления верни предыдущие данные, если они известны. Запрос fetch можно прервать через AbortController. Проверь также, что старый ответ не перезапишет результат нового запроса.'
        ],code:savedViewsState,codeLanguage:'js'},
        {id:'announce',title:'Сообщай о ходе обновления текстом',paragraphs:[
          'В примере область сводки помечена aria-busy на время ожидания. Декоративный скелетон скрыт от вспомогательных технологий через aria-hidden. Отдельное сообщение объявляет начало, завершение или отмену загрузки. Кнопка остаётся доступной, чтобы отменить действие. Дублируй смысл перехода текстом, если по одной анимации трудно понять, что происходит и когда можно продолжить.',
          'На своём экране отмечай занятой ту область, которая обновляется. Снимай это состояние при завершении, отмене и ошибке. Если сообщение должно прозвучать во время обновления, размести его за пределами занятой области. Проверь, остаются ли объявления понятными после нескольких повторов действия. Сами полосы скелетона можно оставить только визуальными.'
        ]},
        {id:'review',title:'Проверь медленный ответ, пустой список и сбой',paragraphs:[
          'Запусти обновление, отмени и сразу начни заново. Убедись, что ранняя операция не изменит область после завершения более новой. Дождись медленного ответа и воспроизведи ошибку в своём приложении. Посмотри, какой текст остался видимым, что сохранило своё место и откуда можно запустить повторную попытку.',
          'Добавь и удали последнее представление с клавиатуры. Фокус должен остаться там, где можно действовать после исчезновения строки. Проверь узкий экран и уменьшенное движение. Загрузка, пустой список и ошибка должны оставаться различимыми. В приложении связывай сообщения с реальным запросом и сохранёнными данными. Локальный таймер годится для просмотра перехода в демо.'
        ]}
      ],sources:loadingSources
    }
  },
  {
    slug:'undo-status-feedback',demo:'undo',
    en:{
      title:'When to use an Undo snackbar or a status banner',shortTitle:'Undo snackbars and status banners',
      description:'Pair reversible actions with a usable Undo and keep workspace notices within reach. Try the Glass Undo snackbar and maintenance banner.',
      lead:'Remove Moodboard.pdf, then bring it back. Dismiss the maintenance notice and show it again. The first example confirms an action you just took and offers recovery. The second explains what to expect from the workspace and lets you revisit that information.',
      sections:[
        {id:'undo',title:'Make the scope of Undo clear',paragraphs:[
          'Choose Remove beside Moodboard.pdf. The sample swaps the row for File removed, still names Moodboard.pdf, and moves focus to Undo. Activate Undo and the same file row comes back, with focus on its Remove button. Try the whole sequence with the keyboard. With the file name still visible, you know which action the button can reverse.',
          'An undo control needs a recoverable operation behind it. If a file is moved to trash, restoring may mean moving that same item back to its former folder. Plan what happens if the folder moved, permissions changed, or the original name has been taken. If recovery is uncertain or the action has serious consequences, evaluate a confirmation or a review step before the operation.'
        ]},
        {id:'duration',title:'Give people time and a way to recover',paragraphs:[
          'In the demo, Undo stays available until you use it or reset the example. The component has no expiry timer for that action. In a file manager with a transient message, decide what remains available after the message is gone. A dedicated Trash view can let someone restore a file even if they missed the first offer.',
          'Check how long a person needs to reach the control by keyboard, read its message with assistive technology, and make a decision. If the real operation has a deadline, communicate it and design an accessible way to complete the task with that limit. In your file manager, try two removals in a row and check which file each Undo restores. Keep their identities distinct in application state.'
        ]},
        {id:'feedback-announcement',title:'Share the result and keep the action reachable',paragraphs:[
          'The host snippet has a status region and an Undo button. Keep the region mounted. After successful removal, give it a message such as “Moodboard.pdf removed. Undo available.” Reveal the button while restoration is possible and connect it to that file’s restore handler.',
          'If the focused Remove button disappears, give focus a sensible destination. The demo focuses Undo because its single row has just changed. A larger list may keep the person at the next row, with Undo reachable nearby. When restore succeeds, announce the result and return focus to the restored row or another logical place if the row is off screen.'
        ],code:removalFeedback,codeLanguage:'html'},
        {id:'banner',title:'Keep a workspace notice available',paragraphs:[
          'The status banner says Maintenance at 6 PM and explains that the workspace will be read-only for 15 minutes. Dismissing the notice only hides the card in this preview, and Show notice brings it back. In a product, show the affected area and use a date and time zone when the audience spans regions.',
          'Choose how prominently to keep the banner based on how it affects the current work. If the notice explains why editing will soon be unavailable, keep a way to find it again after dismissal. Tie dismissal to the specific notice. When timing or impact changes, show the updated information so the previous dismissal cannot hide a different event.'
        ]},
        {id:'integration',title:'Connect each visual state to the real operation',paragraphs:[
          'The Glass callbacks report local state about the file or notice. Use the real remove and restore responses to decide when to confirm each operation in your app. Provide a failure message and keep the affected file identifiable if the action needs a retry.',
          'Test removal, restoration, and dismissal with keyboard and pointer. Force a failed restore in your app and check what can still be recovered. Reopen a dismissed notice on a narrow screen. In production, tie the notice and read-only behavior to the actual maintenance schedule.'
        ]}
      ],sources:undoSources
    },
    ru:{
      title:'Когда показать отмену действия, а когда оставить баннер',shortTitle:'Отмена действия и баннер',
      description:'Как показать отмену удаления, сохранить возможность восстановления и оформить уведомление о работе сервиса. Примеры Undo и Maintenance.',
      lead:'Удали Moodboard.pdf и верни его. Во втором примере закрой уведомление о технических работах и снова его открой. В обоих случаях меняется небольшая часть экрана, и изменение можно обратить. Первое сообщение отвечает на твоё действие с файлом, второе объясняет, чего ждать от рабочего пространства.',
      sections:[
        {id:'undo',title:'Покажи, какое действие можно отменить',paragraphs:[
          'Нажми Remove рядом с Moodboard.pdf. Строка сменится сообщением File removed, имя Moodboard.pdf останется на виду, а фокус перейдёт на Undo. Нажми Undo. Вернётся строка с тем же файлом, а фокус окажется на её кнопке Remove. Попробуй пройти весь цикл клавиатурой. По имени файла понятно, какое действие отменяет кнопка.',
          'За отменой должна стоять операция, которую можно обратить. Если файл переместили в корзину, восстановление может вернуть тот же объект в прежнюю папку. Продумай, что произойдёт, если папку перенесли, права изменились или исходное имя уже заняли. Если восстановление под вопросом или действие влечёт серьёзные последствия, рассмотри подтверждение или возможность проверить данные перед отправкой.'
        ]},
        {id:'duration',title:'Оставь время и путь к восстановлению',paragraphs:[
          'В примере Undo остаётся доступной до нажатия или сброса. У действия нет таймера истечения. Если в файловом менеджере сообщение показывается временно, реши, что будет доступно после его исчезновения. Отдельная корзина даёт возможность вернуть файл и тому, кто пропустил первое предложение отмены.',
          'Проверь, сколько времени нужно, чтобы добраться до кнопки клавиатурой, прослушать сообщение и принять решение. Если у реальной операции есть срок, сообщи о нём и продумай доступный способ уложиться в ограничение. Удали два файла подряд и проверь, какой файл возвращает каждая кнопка отмены. Храни их отдельные идентификаторы в приложении.'
        ]},
        {id:'feedback-announcement',title:'Объявляй результат и сохраняй доступ к отмене',paragraphs:[
          'В фрагменте ниже для приложения показаны область статуса и отдельная кнопка Undo. Оставляй область в документе и обновляй её текст после успешного удаления. Например, напиши «Moodboard.pdf удалён. Действие можно отменить». Показывай кнопку, пока файл можно вернуть, и вызови по ней обработчик восстановления именно этого файла.',
          'Если кнопка Remove с фокусом исчезла, выбери подходящее место для следующего действия. В демо фокус идёт на Undo, потому что единственной строки уже нет. В длинном списке можно оставить человека на соседней строке и предложить отмену рядом. После восстановления объяви результат и переведи фокус на возвращённую строку или в другое логичное место, если она за пределами экрана.'
        ],code:removalFeedback,codeLanguage:'html'},
        {id:'banner',title:'Сохрани доступ к уведомлению о работе сервиса',paragraphs:[
          'Баннер Maintenance at 6 PM сообщает, что рабочее пространство на 15 минут перейдёт в режим чтения. Закрытие уведомления скрывает карточку в примере, а Show notice её возвращает. В продукте укажи, что именно затронут работы. Если пользователи находятся в разных регионах, добавь дату и часовой пояс.',
          'Решай, насколько заметным должен быть баннер, по его влиянию на текущие дела. Если он объясняет, почему скоро нельзя будет редактировать, оставь способ снова найти сообщение после закрытия. Запоминай закрытие конкретного уведомления. Когда время или условия меняются, покажи обновлённую информацию, чтобы предыдущий выбор не скрыл уже другое событие.'
        ]},
        {id:'integration',title:'Свяжи состояние интерфейса с настоящей операцией',paragraphs:[
          'Два Glass-компонента хранят локальное состояние строки файла и карточки уведомления. Обработчики получают это состояние. В приложении подтверждай удаление или восстановление, опираясь на результат реального действия. Для каждого случая продумай сообщение об ошибке и сохрани привязку к нужному файлу, чтобы можно было повторить попытку.',
          'Проверь удаление, отмену и закрытие уведомления клавиатурой и мышью. Затем воспроизведи ошибку восстановления в приложении и посмотри, какие действия ещё доступны. Снова открой закрытое уведомление и проверь, как оно читается на узком экране. В примере технические работы условны. В рабочей системе сообщение и переход в режим чтения должны соответствовать реальному расписанию.'
        ]}
      ],sources:undoSources
    }
  }
];
