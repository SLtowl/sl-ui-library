// A pair has the same number of paragraphs in both languages so an active demo
// survives a language change. The standalone example comes from public/motion.
export const guides = [
{
 id:'press-wave', slug:'button-ripple-effect', related:['animated-buttons','like-button-animation'],
 reference:['Element.animate()', 'Web/API/Element/animate'],
 en:[
 'Button ripple effect from the click point in JavaScript',
 'Button ripple effect',
 'Start a ripple under the pointer, size it to the farthest corner and keep keyboard activation centered. Try Press Wave and copy a single-button example.',
 'To make a button ripple, center a circle on the click, expand it to the farthest corner and fade it out. Press a pad near the edge of this grid. The first pulse marks the point you hit. The smaller pulses travel to neighboring pads.',
 'Press another pad before the wave settles. Drag across the grid to move its source.',
 ['Where should a ripple start?',
 'Try the left edge of a wide button. If a circle starts in the middle, it can take a moment to reach your finger. Put the center of the circle where you pressed. For Enter or Space, start in the middle. A keyboard click has no useful pointer position.',
 'Read the button’s rectangle and subtract its left and top edges from the viewport coordinates. This works even if you clicked an icon inside the button. Measuring from the icon would move the wave every time the icon changes size.'],
 ['How large should the circle be?',
 'The wave needs to reach the farthest corner. Take the larger distance to either side, do the same for the top and bottom, and pass those two lengths to Math.hypot. That gives you the radius.',
 'For a 160 by 48 button pressed in the middle, the radius is about 84 pixels. Press the top left corner and it grows to about 167. A fixed 84-pixel wave leaves most of the second button untouched.'],
 ['Try it on one button',
 'Press Wave sends a pulse across several pads. This smaller example keeps it inside one button. Save it as an HTML file and compare a click on the label with a click against the edge.'],
 ['Try two quick clicks',
 'Each click cancels the previous animation and reuses the same circle. The button keeps its size and keyboard focus. You can press it ten times without leaving ten circles in the page.',
 'With reduced motion enabled, keep the change in background color while the button is held. The wave can disappear without taking the pressed state with it.']
 ],
 ru:[
 'Как сделать эффект волны от точки нажатия на кнопку',
 'Волна от точки нажатия',
 'Запусти волну от курсора, рассчитай радиус до дальнего угла и проверь клавиатуру. Внутри — Press Wave и код для одной кнопки.',
 'Чтобы получить волну на кнопке, поставь центр круга в точку нажатия, увеличь его до дальнего угла и плавно убери заливку. Нажми на крайнюю плитку в сетке. Первая волна покажет, куда ты попал, а следом откликнутся соседи.',
 'Нажми другую плитку, пока волна ещё идёт. Проведи по сетке, чтобы сдвинуть её источник.',
 ['Откуда начинать волну?',
 'Нажми у левого края широкой кнопки. Если круг растёт из середины, пройдёт время, прежде чем он доберётся до пальца. Начни с точки касания. Для Enter и пробела подойдёт центр кнопки. У клавиатурного нажатия нет координат курсора.',
 'Вычти из координат курсора отступы кнопки от левого и верхнего краёв окна. Даже если ты попал в иконку, начало отсчёта останется тем же. Если считать от иконки, положение волны будет зависеть от её размера.'],
 ['Как рассчитать радиус?',
 'Круг должен дойти до самого дальнего угла. Выбери большее из двух расстояний до боковых сторон, затем до верхнего и нижнего краёв. Передай обе длины в Math.hypot. Получится радиус.',
 'У кнопки 160 на 48 пикселей при нажатии в центре радиус составит примерно 84 пикселя. Нажми в левом верхнем углу, и понадобится уже 167. Круг радиусом 84 пикселя оставит дальнюю часть кнопки нетронутой.'],
 ['Попробуй на одной кнопке',
 'В Press Wave волна переходит на соседние плитки. В этом коротком примере она остаётся внутри кнопки. Сохрани код в HTML-файл и сравни нажатия по надписи и у края.'],
 ['Нажми два раза подряд',
 'Каждое нажатие останавливает предыдущую анимацию и заново использует тот же круг. Размер кнопки и фокус сохраняются. После десяти кликов на странице по-прежнему один круг.',
 'При уменьшенном движении оставь смену цвета фона, пока кнопка нажата. Волну можно убрать, а отклик под пальцем останется.']
 ],
 code:`<button type="button"><i></i>Preview</button>
<style>
button { position:relative; overflow:hidden; border:0;
  padding:16px 52px; background:#2254ce; color:white;
  border-radius:22px; font:16px system-ui }
button:active { background:#173993 }
i { position:absolute; border-radius:50%; background:#fff6;
  pointer-events:none; opacity:0 }
</style>
<script>
const button = document.querySelector('button')
const dot = button.querySelector('i')
let wave
button.onclick = e => {
  wave?.cancel()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const b = button.getBoundingClientRect()
  const x = e.detail ? e.clientX - b.left : b.width/2
  const y = e.detail ? e.clientY - b.top : b.height/2
  const r = Math.hypot(Math.max(x,b.width-x), Math.max(y,b.height-y))
  Object.assign(dot.style, {
    left:x-r+'px', top:y-r+'px', width:2*r+'px', height:2*r+'px'
  })
  wave = dot.animate([
    {transform:'scale(0)', opacity:1},
    {transform:'scale(1)', opacity:0}
  ], {duration:420, easing:'ease-out'})
}
</script>`
},
{
 id:'heart-sparks', slug:'like-button-animation', related:['toggle-checkbox-button','button-ripple-effect'],
 reference:['aria-pressed','Web/Accessibility/ARIA/Reference/Attributes/aria-pressed'],
 en:[
 'Like button animation with a reversible heart and aria-pressed',
 'A heart that stays selected',
 'Try Heart Sparks, then build a like button that keeps its selected state, handles a quick unlike and works with the keyboard.',
 'Tap the heart, wait for the sparks to disappear, then look away and back. Can you still tell which reaction you picked? A like button needs a lasting change in the heart itself. The burst only marks the moment you chose it.',
 'Pick two reactions, then tap the first one again. Watch which symbol stays selected.',
 ['What should stay after the burst?',
 'An outline can become a filled heart. A short pulse draws attention to that change, then gives the space back to the other controls. If the heart returns to its original outline after the burst, the next tap feels like a second attempt.',
 'Keep the button’s accessible name stable. With a name like “Like” and aria-pressed set to true, a screen reader can announce the selection. Changing the name to “Unlike” at the same time gives people two different ways to interpret the state.'],
 ['What happens on the second tap?',
 'Try removing a reaction halfway through its entrance. The fill should change immediately. Cancel the pulse on that heart and leave any other reaction running.',
 'One timer shared by all the hearts makes this surprisingly easy to get wrong. Tap a second reaction and the first timer can clear the latest selection. Keep a separate animation for each control.'],
 ['Build a single like button',
 'The demo offers several reactions. In this local example the pressed attribute controls the shape and the animation only changes its scale. Press Space twice while the button has focus.'],
 ['When a like needs to be saved',
 'Reload this example and the heart is empty again. To keep a like across visits, load the saved choice first. If you allow rapid changes, send the desired value along with the item ID and keep track of the latest request.',
 'Try turning the heart on, then off before a slow response arrives. An old success response should never fill the heart again. If the latest request fails, show the last confirmed choice and offer a retry.']
 ],
 ru:[
 'Анимация лайка на кнопке с сердцем и aria-pressed',
 'Как анимировать лайк',
 'Попробуй Heart Sparks и собери кнопку лайка, которая хранит выбор, сразу реагирует на отмену и работает с клавиатуры.',
 'Нажми на сердце, дождись, пока пропадут искры, и на секунду отведи взгляд. Видно, какую реакцию ты оставил? Выбор должна выдавать сама форма сердца. Искры нужны только в момент нажатия.',
 'Выбери две реакции и снова нажми на первую. Посмотри, какая останется выбранной.',
 ['Что останется после вспышки?',
 'Контур превращается в закрашенное сердце. Короткий импульс привлекает внимание к смене формы и затихает. Если после вспышки снова показать пустой контур, захочется нажать ещё раз.',
 'Оставь одно доступное имя кнопки, например «Нравится». При aria-pressed со значением true экранная читалка сможет сообщить о выборе. Если одновременно переименовать кнопку в «Убрать лайк», станет сложнее понять, что именно сейчас выбрано.'],
 ['Что делать со вторым нажатием?',
 'Сними реакцию, пока сердце ещё увеличивается. Заливка должна исчезнуть сразу. Останови импульс у этого сердца, а соседнюю реакцию оставь в покое.',
 'С одним таймером на все реакции легко ошибиться. Нажми на второй значок, и таймер от первого может сбросить последний выбор. Храни анимацию отдельно у каждой кнопки.'],
 ['Собери одну кнопку лайка',
 'В демо можно выбрать несколько реакций. В примере ниже атрибут нажатия задаёт форму одного сердца, а анимация меняет только масштаб. Перейди на кнопку клавишей Tab и дважды нажми пробел.'],
 ['Если лайк нужно сохранить',
 'Обнови страницу примера, и сердце снова станет пустым. Чтобы сохранить лайк между посещениями, сначала загрузи предыдущий выбор. При быстрых нажатиях отправляй желаемое состояние вместе с идентификатором записи и запоминай последний запрос.',
 'Поставь лайк и сними его до ответа сервера. Запоздавшее подтверждение первого запроса не должно заново закрасить сердце. Если последний запрос завершится ошибкой, верни подтверждённый выбор и предложи повторить действие.']
 ],
 code:`<button type="button" aria-label="Like" aria-pressed="false">
  <span aria-hidden="true"></span>
</button>
<style>
button { width:64px; height:64px; border:1px solid #ccd3dd;
  background:white; border-radius:50%; font:34px system-ui }
span { display:inline-block }
span::before { content:"♡" }
[aria-pressed=true] span::before { content:"♥"; color:#be1549 }
</style>
<script>
const like = document.querySelector('button')
let pulse
like.onclick = () => {
  const on = like.getAttribute('aria-pressed') !== 'true'
  like.setAttribute('aria-pressed', String(on))
  pulse?.cancel()
  if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  pulse = like.querySelector('span').animate(
    {transform:['scale(.8)','scale(1.25)','scale(1)']},
    {duration:280, easing:'ease-out'}
  )
}
</script>`
},
]
