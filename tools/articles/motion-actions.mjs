export const actions = [
{
 id:'copy-echo', slug:'copy-button-feedback', related:['button-states','success-checkmark-animation'],
 reference:['Clipboard.writeText()', 'Web/API/Clipboard/writeText'],
 en:[
 'Copy button animation with Clipboard API success and error feedback',
 'When can Copy say Copied?',
 'Try Copy Echo and build a copy button with real clipboard feedback. Handle denied access and let readers select the text by hand.',
 'Click Copy and a tick appears. You paste into the editor and get yesterday’s link. To prevent that surprise, show Copied only after the clipboard write succeeds. The click starts the request. The result decides which label to show.',
 'Choose a sheet to see the handoff. Copy Echo is a visual demo. It leaves your clipboard alone.',
 ['Which part should move?',
 'Watch the sheet travel into its frame. The moving sheet tells you where the copy goes. The tick arrives at the end. In a code block, the equivalent can be as small as the copy icon turning into a check.',
 'Keep the original text visible and selectable. When a browser refuses clipboard access, the reader still has everything needed to finish the task.'],
 ['Where does the delay belong?',
 'Call writeText directly from the click handler on HTTPS or localhost. Waiting for an animation first can cost you the user activation that some browsers require.',
 'While the promise is pending, guard against another click. After it resolves, leave the confirmation up long enough to read. Cancel the old reset timer when the reader starts a new copy.'],
 ['Test a real clipboard write',
 'Save this as index.html and serve it locally. This button copies the visible command. Paste into a blank editor to check it, then block clipboard access and try again.'],
 ['What if the write fails?',
 'Keep focus on the same button. Make the error useful by saying where to find the text and how to select it. A failed write needs a recovery path even when animations are turned off.',
 'Try two different snippets in quick succession. The second write replaces the first in the clipboard. If your page has several Copy buttons, clear the old confirmation when another write succeeds.']
 ],
 ru:[
 'Анимация кнопки копирования с проверкой Clipboard API',
 'Когда показывать «Скопировано»?',
 'Посмотри Copy Echo и собери кнопку, которая проверяет запись в буфер обмена, обрабатывает отказ браузера и оставляет текст доступным.',
 'Нажимаешь Copy, видишь галочку, а в редактор вставляется вчерашняя ссылка. Чтобы этого не случилось, покажи «Скопировано» только после успешной записи в буфер обмена. Нажатие запускает запрос. Ответ определяет подпись.',
 'Выбери лист и проследи за копией. Это визуальный пример Copy Echo. Содержимое буфера останется прежним.',
 ['Что здесь анимировать?',
 'Посмотри, как лист попадает в рамку. Движение показывает, куда отправилась копия. В конце появляется галочка. В блоке кода достаточно заменить значок двух листов на галочку.',
 'Оставь исходный текст на экране и разреши его выделять. Если браузер запретит доступ к буферу, читатель всё равно сможет забрать команду.'],
 ['Где нужна задержка?',
 'Вызови writeText прямо в обработчике клика на HTTPS или localhost. Если сначала дождаться конца анимации, браузер может потерять связь между нажатием и запросом к буферу.',
 'Пока ждёшь ответа, отсей повторные клики. После записи дай человеку прочитать подтверждение. При следующем нажатии отмени старый таймер возврата.'],
 ['Проверь запись в буфер',
 'Сохрани код в index.html и открой через локальный сервер. Кнопка скопирует команду с экрана. Вставь её в пустой редактор, затем запрети доступ к буферу и попробуй ещё раз.'],
 ['Что делать при отказе?',
 'Сохрани фокус на кнопке. В сообщении об ошибке подскажи, где находится текст и как его выделить. Возможность закончить действие должна остаться и при отключённых анимациях.',
 'Скопируй два фрагмента подряд. Второй заменит первый в буфере. Если на странице несколько кнопок Copy, убирай предыдущее подтверждение после успешной записи из другого блока.']
 ],
 code:`<pre><code>npm run build</code></pre>
<button type="button">Copy</button>
<span role="status"></span>
<style>
button { min-width:8em; padding:10px; border-radius:24px;
  border:0; background:#2455cb; color:white }
button.done { background:#176944 }
@media (prefers-reduced-motion: no-preference) {
  button { transition:background-color .18s }
}
</style>
<script>
const copy = document.querySelector('button')
const notice = document.querySelector('[role=status]')
let busy = false, timer
copy.onclick = async () => {
  if (busy) return
  busy = true
  clearTimeout(timer)
  copy.classList.remove('done')
  copy.textContent = 'Copying…'
  notice.textContent = ''
  try {
    await navigator.clipboard.writeText(document.querySelector('code').textContent)
    copy.classList.add('done')
    copy.textContent = '✓ Copied'
    notice.textContent = 'Command copied.'
    timer = setTimeout(() => {
      copy.classList.remove('done')
      copy.textContent = 'Copy'
      notice.textContent = ''
    }, 1800)
  } catch {
    copy.textContent = 'Try again'
    notice.textContent = 'Select the command above and copy it manually.'
  } finally { busy = false }
}
</script>`
},
{
 id:'progress-count', slug:'animated-progress-ring', related:['file-upload-feedback','success-checkmark-animation'],
 reference:['<progress>', 'Web/HTML/Reference/Elements/progress'],
 en:[
 'Animated circular progress bar with SVG and JavaScript',
 'An animated progress ring',
 'Drag a progress ring and build an SVG circle with a percentage label. Handle an unknown total, rounding and the last step before completion.',
 'A progress ring has two readings. You see the arc first, then check the number. If the label says 100% while the arc is still catching up, which one would you trust? Give both the same value and keep the last percent for completion.',
 'Drag around the ring. Try the arrow keys for small changes and Home or End for the limits.',
 ['How do you turn a percentage into an arc?',
 'Give the SVG circle a pathLength of 100. With a dash length of 100, a dash offset of 75 leaves a quarter of the ring visible. Rotate the circle a quarter turn so it starts at the top.',
 'Try 25, 50 and 75. The end of the arc should point right, down and left. If the numbers work but the ring starts on the right, check the rotation before changing the arithmetic.'],
 ['When is a percentage useful?',
 'Imagine importing 40 photographs. After ten files, you can honestly say “10 of 40 photos”. You know how many items are left. You still have no estimate of time if the last file is a long video.',
 'If the total is missing, show the current task. A native progress element without a value can represent an unknown amount of work. Switch to a percentage once you have a positive total.'],
 ['Keep the label and stroke together',
 'This slider stands in for completed work. The SVG and label share one animated number. Move the slider backwards before it settles and watch the ring turn from its current position.'],
 ['Test the final fraction',
 'With 999 of 1,000 records imported, rounding gives 100 too soon. Round down while work remains. If saving the result takes another step, name it separately.',
 'In a real import, report milestones in a status message and keep the visual interpolation out of that message. A screen reader does not need dozens of updates each second.']
 ],
 ru:[
 'Круговой индикатор прогресса на SVG и JavaScript',
 'Кольцо прогресса с процентами',
 'Покрути кольцо и собери индикатор на SVG. Разберём неизвестный объём работы, округление процентов и последний шаг перед завершением.',
 'Сначала замечаешь заполненную дугу, потом смотришь на число. Если в центре уже 100%, а кольцо ещё догоняет, чему верить? Возьми для дуги и числа одно значение. Последний процент оставь на завершение работы.',
 'Проведи по окружности. Стрелки меняют значение по шагам, а Home и End переносят к краям диапазона.',
 ['Как перевести проценты в дугу?',
 'Задай окружности SVG длину pathLength, равную 100. При длине штриха 100 смещение на 75 оставит видимой четверть кольца. Поверни окружность на четверть оборота против часовой стрелки, чтобы отсчёт начинался сверху.',
 'Проверь 25, 50 и 75 процентов. Конец дуги должен смотреть вправо, вниз и влево. Если числа верные, а старт оказался справа, проверь поворот окружности.'],
 ['Когда процент помогает?',
 'Представь импорт 40 фотографий. После десятой можно честно написать «10 из 40 фото». Ты знаешь, сколько файлов осталось. Сколько ждать, пока непонятно, особенно если последним в очереди оказалось длинное видео.',
 'Если общий объём неизвестен, покажи текущую задачу. У обычного элемента progress можно убрать атрибут value на время ожидания. Переходи к процентам, когда узнаешь общий объём больше нуля.'],
 ['Свяжи число и длину дуги',
 'Здесь ползунок заменяет данные о проделанной работе. У дуги и подписи одно анимированное значение. Потяни ползунок назад, пока кольцо движется, и посмотри, откуда оно развернётся.'],
 ['Проверь последнюю долю процента',
 'При 999 готовых записях из 1000 обычное округление выдаст 100 слишком рано. Пока работа продолжается, округляй вниз. Если после импорта нужно сохранить результат, назови этот этап отдельно.',
 'В реальном импорте сообщай о важных этапах через текстовый статус. Промежуточные кадры оставь внутри картинки. Экранной читалке незачем озвучивать десятки изменений в секунду.']
 ],
 code:`<svg width="140" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="42" fill="none" stroke="#2455cb"
    stroke-width="7" pathLength="100" stroke-dasharray="100"
    stroke-dashoffset="100" transform="rotate(-90 50 50)"/>
  <text x="50" y="56" text-anchor="middle">0%</text>
</svg>
<label>Completed <input type="range" value="0" max="100"></label>
<script>
const input = document.querySelector('input')
const arc = document.querySelector('circle')
const label = document.querySelector('text')
let value = 0, frame
input.oninput = () => {
  cancelAnimationFrame(frame)
  const start = performance.now(), from = value, to = input.valueAsNumber
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  function draw(now) {
    const t = calm ? 1 : Math.min(1, Math.max(0, (now-start)/200))
    value = from + (to-from)*t
    arc.setAttribute('stroke-dashoffset', 100-value)
    label.textContent = Math.floor(value)+'%'
    if (t < 1) frame = requestAnimationFrame(draw)
  }
  draw(start)
}
</script>`
},
{
 id:'check-seal', slug:'success-checkmark-animation', related:['copy-button-feedback','animated-progress-ring'],
 reference:['status', 'Web/Accessibility/ARIA/Reference/Roles/status_role'],
 en:[
 'SVG checkmark animation after a successful action',
 'A checkmark after success',
 'Try Check Seal and draw an SVG tick after a task finishes. Handle failures, repeated saves and reduced motion with a readable status.',
 'A checkmark makes a promise. If I close this tab, will my work still be there? Decide exactly what finished before you draw the tick. In a list of steps, put it beside the step that actually completed.',
 'Choose a milestone, then another one. Each seal draws its own check. This demo only changes the preview.',
 ['What has actually finished?',
 'A thumbnail says you picked a file. A full upload bar says the browser sent the bytes. A receipt from the server can tell you the file is ready. Those are three useful moments for feedback, and only the last one supports the word “Ready”.',
 'Try covering the tick with your finger. The remaining text should tell you what finished and, when it matters, where the result went. “Draft saved on this device” is specific enough to test.'],
 ['How do you draw the check?',
 'Start with a single SVG path from the short end of the tick to the long end. Set pathLength to 1. A dash and gap of one path length each let you hide the entire stroke with an offset of 1.',
 'Animate the offset to zero. Keep the final check visible in the underlying markup. When motion is reduced or the animation ends early, the reader still sees the result.'],
 ['Save a draft on this device',
 'Serve this example on localhost and use a sample sentence. It writes to local storage in this browser. Refresh to check the saved value. Clearing site data removes the draft.'],
 ['What happens after the next edit?',
 'Type one more letter. The old check should disappear immediately. The saved version is still there, but the text you see now has changed.',
 'Block site storage and try again. Keep the draft on screen and give the reader a way to copy it. For a network save, also check the response and the version you sent before marking the current text as saved.']
 ],
 ru:[
 'Как анимировать галочку SVG после успешного действия',
 'Галочка после сохранения',
 'Попробуй Check Seal и нарисуй галочку на SVG после записи черновика. Проверь ошибку, повторное сохранение и режим уменьшенного движения.',
 'Галочка даёт обещание. Если я сейчас закрою вкладку, моя работа останется? Реши, какой шаг завершился, прежде чем рисовать галочку. В списке этапов ставь её рядом с тем пунктом, который уже готов.',
 'Выбери один этап, потом второй. У каждой печати своя галочка. В этом примере меняется только картинка.',
 ['Что именно завершилось?',
 'Миниатюра говорит, что файл выбран. Заполненная полоска загрузки показывает, что браузер отправил данные. Сервер ещё должен подтвердить, что файл можно открыть. На каждом этапе полезен отклик, а слово «Готово» подходит для последнего.',
 'Прикрой галочку пальцем. По оставшейся надписи должно быть понятно, что завершилось и где искать результат. Фразу «Черновик сохранён на этом устройстве» легко проверить.'],
 ['Как нарисовать галочку?',
 'Начни с одной линии SVG от короткого конца галочки к длинному. Задай pathLength, равный единице. Если длина штриха и длина пробела равны всей линии, смещение на единицу спрячет штрих целиком.',
 'Уменьши смещение до нуля. В самой разметке оставь галочку видимой после сохранения. Даже если анимация остановится или движение отключено, результат останется на месте.'],
 ['Сохрани черновик на устройстве',
 'Открой пример на localhost и введи пробную фразу. Текст сохранится в локальном хранилище этого браузера. Обнови страницу для проверки. При очистке данных сайта черновик удалится.'],
 ['А если снова изменить текст?',
 'Допиши одну букву. Старая галочка должна сразу исчезнуть. Сохранённая версия осталась на месте, но на экране уже другой текст.',
 'Запрети хранение данных сайта и повтори попытку. Оставь черновик на экране и подскажи, как его скопировать. При сохранении через сеть проверь ответ сервера и убедись, что после отправки текст не менялся.']
 ],
 code:`<label>Draft <textarea></textarea></label>
<button type="button">Save locally</button>
<span hidden><svg width="20" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 12l5 5L20 6" fill="none" stroke="#14704d"
    stroke-width="3" pathLength="1" stroke-dasharray="1 1"/>
</svg></span>
<output role="status"></output>
<script>
const field = document.querySelector('textarea')
const tick = document.querySelector('span')
const message = document.querySelector('output')
const key = 'sl-check-demo-v1'
try { field.value = localStorage.getItem(key) ?? '' }
catch { message.textContent = 'Storage unavailable.' }
field.oninput = () => {
  tick.hidden = true
  message.textContent = 'Unsaved changes'
}
document.querySelector('button').onclick = () => {
  try { localStorage.setItem(key, field.value) }
  catch {
    tick.hidden = true
    message.textContent = 'Save failed. Copy the draft before closing.'
    return
  }
  tick.hidden = false
  message.textContent = 'Draft saved on this device.'
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tick.querySelector('path').animate(
      {strokeDashoffset:['1','0']}, {duration:260}
    )
  }
}
</script>`
}
]
