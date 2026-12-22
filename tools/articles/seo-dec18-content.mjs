// Local editorial experiment, 18 December 2026. Existing routes remain stable.
export const linkedRangeCode = `<label for="linked-range">Preview level (0–100)</label>
<input id="linked-range" type="range" value="42">
<label for="linked-number">Exact preview level</label>
<input id="linked-number" type="number" value="42">
<script>
const range = document.querySelector("#linked-range");
const number = document.querySelector("#linked-number");
const limits = {min: 0, max: 100, step: 1};
for (const input of [range, number]) {
  Object.assign(input, limits);
}
let accepted = 42;
function commit(value) {
  accepted = Math.min(limits.max, Math.max(limits.min,
    limits.min + Math.round((value - limits.min) / limits.step) * limits.step));
  range.value = number.value = accepted;
}
range.addEventListener("input", () => commit(range.valueAsNumber));
number.addEventListener("input", () => {
  const value = number.valueAsNumber;
  if (Number.isFinite(value) && number.validity.valid) commit(value);
});
number.addEventListener("change", () => {
  commit(Number.isFinite(number.valueAsNumber) ? number.valueAsNumber : accepted);
});
number.addEventListener("keydown", event => {
  if (event.key === "Enter") number.dispatchEvent(new Event("change"));
  if (event.key === "Escape") commit(accepted);
});
</script>`;
export const passwordExampleCode = `<label for="example-password">Password</label>
<input id="example-password" type="password"
  autocomplete="current-password" placeholder="Enter your password"
  aria-describedby="example-password-help">
<p id="example-password-help">Use the password for this account.</p>
<button id="example-reveal" type="button" aria-controls="example-password"
  aria-pressed="false">Show password</button>
<script>
const password = document.querySelector("#example-password");
const reveal = document.querySelector("#example-reveal");
reveal.addEventListener("click", () => {
  const showing = password.type === "password";
  password.type = showing ? "text" : "password";
  reveal.setAttribute("aria-pressed", String(showing));
});
</script>`;
export function improveExistingArticles(articles) {
 const related = {
 'button-states':['animated-buttons','password-inputs'],
 'animated-buttons':['button-states','customize-ui-components'],
 'ai-ui-components':['customize-ui-components','command-palette-search'],
 'customize-ui-components':['ai-ui-components','typography-sliders','animated-buttons'],
 'toggle-checkbox-button':['removable-filter-chips','button-states'],
 'password-inputs':['input-labels-placeholders','button-states'],
 'file-upload-feedback':['skeleton-empty-states','undo-status-feedback'],
 'sliders-and-number-inputs':['numeric-input-validation','typography-sliders'],
 'dropdown-menu-keyboard':['command-palette-search','dialog-popover-focus'],
 'tabs-and-page-navigation':['pagination-controls','dialog-popover-focus'],
 'numeric-input-validation':['sliders-and-number-inputs','input-labels-placeholders'],
 'input-labels-placeholders':['password-inputs','numeric-input-validation'],
 'dialog-popover-focus':['command-palette-search','archive-confirmation-undo'],
 'skeleton-empty-states':['file-upload-feedback','undo-status-feedback'],
 'undo-status-feedback':['archive-confirmation-undo','file-upload-feedback'],
 'typography-sliders':['sliders-and-number-inputs','customize-ui-components'],
 'removable-filter-chips':['pagination-controls','toggle-checkbox-button'],
 'command-palette-search':['dropdown-menu-keyboard','dialog-popover-focus'],
 'pagination-controls':['removable-filter-chips','tabs-and-page-navigation'],
 'archive-confirmation-undo':['undo-status-feedback','dialog-popover-focus']
 };
 for (const article of articles) article.relatedSlugs = related[article.slug];
 const sliders=articles.find(a=>a.slug==='sliders-and-number-inputs');
 sliders.en.title='Range Slider with Number Input in HTML and JavaScript';
 sliders.en.shortTitle='Range slider with number input';
 sliders.en.lead='Use a slider to explore a value and a number input to enter an exact target. Try the original volume and price-range components, then the linked HTML example below: typing a number updates the slider, and moving the slider updates the field.';
 sliders.en.description='Build a linked range slider and number input with shared limits, editable drafts and keyboard controls. Try the example and inspect the HTML and JavaScript.';
 sliders.ru.title='Слайдер с числовым полем на HTML и JavaScript';
 sliders.ru.shortTitle='Слайдер с числовым полем';
 sliders.ru.lead='Слайдер помогает подобрать значение, а числовое поле — ввести точное число. Попробуй настоящие компоненты громкости и диапазона цен, затем связанный HTML-пример ниже: ввод числа обновляет слайдер, а движение слайдера меняет поле.';
 sliders.ru.description='Как связать слайдер и числовое поле: общие границы и шаг, пустой черновик, точный ввод и клавиатура. Живой пример и проверяемый HTML и JavaScript.';
 sliders.en.sections.unshift({id:'linked-value',title:'Keep a range slider and number input in sync',paragraphs:[
 'Type 42 into the linked example: the slider moves to 42. Move the slider: the exact field follows immediately. This extra example is a small native HTML integration, alongside the original Glass components above. Both methods edit one accepted value; the number field also has a temporary draft while you type.',
 'The shared limits are 0, 100 and a step of 1. Delete the number: the slider keeps its last accepted value while the field is empty. On blur or Enter, an empty or invalid draft restores that value; a finite number outside the limits is clamped, and a fractional number is snapped to the nearest step. Escape restores the accepted value. Native range Arrow keys, Home and End remain available. Each input has a visible label. The code below is the complete independent example, not a replacement for the Glass controller.'
 ],code:linkedRangeCode,codeLanguage:'html'});
 sliders.ru.sections.unshift({id:'linked-value',title:'Согласуй слайдер и точный числовой ввод',paragraphs:[
 'Введи 42 в связанном примере: слайдер перейдёт к 42. Передвинь слайдер: числовое поле сразу обновится. Этот дополнительный пример — небольшая интеграция нативного HTML рядом с настоящими Glass-компонентами выше. Оба способа меняют одно принятое значение; у числового поля во время ввода есть ещё и временный черновик.',
 'Общие границы — 0 и 100, шаг — 1. Удали число: слайдер сохранит последнее принятое значение, пока поле пустое. После ухода из поля или Enter пустой либо некорректный черновик заменится принятым значением; конечное число вне границ ограничится диапазоном, дробное округлится к ближайшему шагу. Escape возвращает принятое значение. У нативного слайдера остаются стрелки, Home и End. У каждого поля видимая подпись. Ниже полный самостоятельный пример, который не подменяет контроллер Glass.'
 ],code:linkedRangeCode,codeLanguage:'html'});
 sliders.en.sections.find(section=>section.id==='precision').paragraphs[1]='A design can offer both methods when precision and exploration matter together. The original Glass Volume and Price range previews above demonstrate their shipped range controls; neither includes a second editable number input. The separate linked HTML example in this article adds that integration explicitly, with visible labels and shared units, limits and steps. Keep its accepted value and editable draft separate when adapting the idea to your application.';
 sliders.ru.sections.find(section=>section.id==='precision').paragraphs[1]='Когда нужны и подбор, и точность, интерфейс может предложить оба способа. Настоящие Glass-превью Volume и Price range выше показывают свои готовые ползунки; второго редактируемого числового поля в этих двух компонентах нет. Отдельный связанный HTML-пример в этой статье явно добавляет такую интеграцию: видимые подписи, общие единицы, границы и шаг. При переносе в приложение сохраняй различие между принятым значением и редактируемым черновиком.';
 const passwords=articles.find(a=>a.slug==='password-inputs');
 passwords.en.sections.unshift({id:'password-placeholder',title:'What should a password placeholder say?',paragraphs:[
 'For sign-in, Enter your password describes the immediate action. Use autocomplete="current-password" so a password manager can identify the field. For account creation, Create a password describes a different task; use autocomplete="new-password" and explain the actual application requirements in persistent help text. These phrases are examples, not a universal policy. Do not put a real credential into a placeholder or prefill a public demonstration.',
 'Type a fictional value into the example and compare the empty and filled states. The placeholder disappears, while the Password label and help remain visible. The separate Show password control changes masking without submitting or changing the value. Its label stays stable and aria-pressed announces the toggle state. This minimal sign-in example has no authentication handler or storage; the original Glass example separately demonstrates its illustrative requirements. Put required length or other rules in visible help, rather than relying on a placeholder that vanishes.'
 ],code:passwordExampleCode,codeLanguage:'html'});
 passwords.ru.sections.unshift({id:'password-placeholder',title:'Что написать в placeholder пароля?',paragraphs:[
 'Для входа фраза Enter your password объясняет ближайшее действие. Укажи autocomplete="current-password", чтобы менеджер паролей мог распознать поле. При регистрации Create a password описывает другую задачу; здесь нужен autocomplete="new-password", а настоящие требования приложения стоит вынести в постоянную подсказку. Это примеры формулировок, а не универсальная политика. Не помещай настоящий пароль в placeholder и не заполняй им публичное демо.',
 'Введи вымышленное значение и сравни пустое и заполненное поле. Placeholder исчезнет, а подпись Password и подсказка останутся. Отдельная кнопка Show password меняет маскировку без отправки и изменения значения. Её подпись постоянна, состояние передаёт aria-pressed. Этот минимальный пример входа не проверяет учётную запись и ничего не сохраняет; настоящая Glass-демонстрация отдельно показывает свои условные требования. Длину и другие правила указывай в видимой подсказке, а не только в исчезающем placeholder.'
 ],code:passwordExampleCode,codeLanguage:'html'});
}
