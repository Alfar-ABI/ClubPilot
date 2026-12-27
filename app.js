const el = (id) => document.getElementById(id)
let ru = navigator.language.startsWith('ru')
const t = (en, rus) => (ru ? rus : en)
const pad = (n) => String(n).padStart(2, '0')
const labels = () => ({
  idle: t('Free', 'Свободно'),
  busy: t('In use', 'Занято'),
  open: t('Check', 'Проверить'),
  done: t('Cleared', 'Готово'),
})
const scenes = [
  [
    'cup',
    'Cup left on the desk',
    'Стакан на столе',
    'Look beside the keyboard. Confirm cleanup or dismiss the finding if it is incorrect.',
    'Посмотри справа от клавиатуры. Подтверди уборку или отметь ошибку.',
  ],
  [
    'paper',
    'Paper near the mouse',
    'Бумага у мыши',
    'Check the edge of the mouse mat for a crumpled tissue.',
    'Проверь, не осталась ли у края коврика смятая салфетка.',
  ],
  [
    'bottle',
    'Bottle by the monitor',
    'Бутылка у монитора',
    'Check whether the previous player left a bottle at the station.',
    'Проверь, не оставил ли игрок бутылку у монитора.',
  ],
]
let desks, selected, history, minutes, onlyOpen
function reset() {
  desks = Array.from({ length: 12 }, (_, i) => ({
    number: i + 1,
    state: [1, 3, 5, 8, 9, 12].includes(i + 1) ? 'busy' : 'idle',
  }))
  history = []
  minutes = 18 * 60 + 32
  onlyOpen = false
  add(10, 1)
  add(4, 0)
  render()
}
function add(n, type) {
  Object.assign(desks[n - 1], { state: 'open', type })
  history.unshift({ n, type, state: 'open', minutes: minutes++ })
  selected = n
}
function next() {
  const free =
    desks.find((d) => d.state === 'idle') ||
    desks.find((d) => d.state === 'done')
  if (!free) return select(desks.find((d) => d.state === 'open').number)
  add(free.number, history.filter((v) => v.state === 'open').length % 3)
  render()
  focusDetail()
}
function closeTask(reason) {
  const d = desks[selected - 1]
  if (d.state !== 'open') return
  d.state = 'done'
  d.reason = reason
  history.unshift({ n: selected, state: 'done', reason, minutes: minutes++ })
  render()
}
function focusDetail() {
  if (innerWidth < 901) el('selected').scrollIntoView({ block: 'start' })
}
function select(n) {
  selected = n
  render()
  focusDetail()
}
function button(text, action, css = '') {
  const b = document.createElement('button')
  b.className = css
  b.textContent = text
  b.onclick = action
  return b
}
function caption(entry) {
  if (entry.state === 'open') return scenes[entry.type][ru ? 2 : 1]
  if (entry.state === 'done')
    return entry.reason === 'false'
      ? t('Dismissed as incorrect', 'Отмечено как ошибка')
      : t('Cleanup confirmed', 'Уборка подтверждена')
  return entry.state === 'busy'
    ? t('Session in progress', 'Идёт игровая сессия')
    : t('Ready for a player', 'Место готово к игре')
}
function render() {
  const dict = labels(),
    d = desks[selected - 1],
    open = desks.filter((x) => x.state === 'open').length
  document.documentElement.lang = ru ? 'ru' : 'en'
  const content = {
    lang: t('RU', 'EN'),
    reset: t('↻ Reset', '↻ Сброс'),
    kicker: t(
      'INTERACTIVE DEMO  /  EVENING SHIFT',
      'ДЕМОВЕРСИЯ  /  ВЕЧЕРНЯЯ СМЕНА',
    ),
    title: t('Club overview', 'Обзор зала'),
    lead: t(
      'Pick an amber desk, inspect the scene and close the task.',
      'Выбери оранжевый стол, проверь кадр и закрой задачу.',
    ),
    scan: t('＋ Simulate a finding', '＋ Добавить пример'),
    floor: t('Floor plan', 'Схема зала'),
    zone1: t('ROW A   /   01–06', 'РЯД А   /   01–06'),
    zone2: t('ROW B   /   07–12', 'РЯД Б   /   07–12'),
    aisle: t('CENTRAL AISLE', 'ЦЕНТРАЛЬНЫЙ ПРОХОД'),
    count: t(open + ' TO CHECK', 'ЗАДАЧИ · ' + open),
    selected: t('Desk ', 'Стол №') + pad(selected),
    status: dict[d.state],
    task: caption(d),
    reason:
      d.state === 'open'
        ? scenes[d.type][ru ? 4 : 3]
        : d.state === 'busy'
          ? t(
              'Cleanup checks are skipped while a player is using this desk.',
              'Во время сессии проверка уборки на этом месте пропускается.',
            )
          : t(
              'No open task for this desk. Choose another station or simulate a new finding.',
              'Открытых задач нет. Выбери другой стол или добавь пример.',
            ),
    logTitle: t('Shift log', 'Журнал смены'),
    filter: onlyOpen
      ? t('Show all', 'Все события')
      : t('Open tasks only', 'Только открытые'),
    disclaimer: t(
      'Simulated shift · Original illustrations · No cameras or personal data',
      'Симуляция смены · Иллюстрации вместо камер · Без персональных данных',
    ),
  }
  for (const [key, text] of Object.entries(content)) el(key).textContent = text
  el('status').className = d.state
  el('scan').disabled = open === 6
  el('legend').innerHTML = Object.entries(dict)
    .map(
      ([state, label]) =>
        '<span class="item ' +
        state +
        '"><i class="dot"></i>' +
        label +
        '</span>',
    )
    .join('')
  el('a').replaceChildren()
  el('b').replaceChildren()
  for (const x of desks) {
    const b = button(pad(x.number), () => select(x.number), 'desk ' + x.state)
    b.setAttribute('aria-pressed', String(x === d))
    b.setAttribute(
      'aria-label',
      t('Desk ', 'Стол ') + x.number + ' · ' + dict[x.state],
    )
    b.innerHTML =
      '<svg viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="2" width="36" height="22" rx="3"/><path d="M20 24v6m-9 0h18"/></svg>' +
      pad(x.number)
    el(x.number <= 6 ? 'a' : 'b').append(b)
  }
  el('scene').innerHTML = scene(d)
  const actions = el('actions')
  actions.replaceChildren()
  if (d.state === 'open')
    actions.append(
      button(t('Mark clean', 'Убрано'), () => closeTask('clean'), 'accent'),
      button(t('False alarm', 'Ошибка ИИ'), () => closeTask('false')),
    )
  else
    actions.append(
      button(
        open ? t('Next task →', 'К задаче →') : content.scan,
        () =>
          open ? select(desks.find((x) => x.state === 'open').number) : next(),
        'accent',
      ),
    )
  const log = el('log')
  log.replaceChildren()
  const entries = onlyOpen
    ? history.filter(
        (x) =>
          x.state === 'open' &&
          desks[x.n - 1].state === 'open' &&
          history.find((y) => y.n === x.n) === x,
      )
    : history.slice(0, 6)
  if (!entries.length)
    log.innerHTML =
      '<div class="entry">' +
      t('All caught up.', 'Все задачи закрыты.') +
      '</div>'
  for (const e of entries) {
    const row = document.createElement('div')
    row.className = 'entry'
    row.innerHTML =
      '<time>' +
      pad(Math.floor(e.minutes / 60) % 24) +
      ':' +
      pad(e.minutes % 60) +
      '</time><span>' +
      caption(e) +
      '</span><b class="' +
      e.state +
      '">' +
      dict[e.state] +
      '</b>'
    row.children[0].after(button('PC ' + pad(e.n), () => select(e.n)))
    log.append(row)
  }
  el('live').textContent = content.selected + ' · ' + content.task
}
function scene(d) {
  const item = d.state === 'open' ? scenes[d.type][0] : ''
  const objects = {
    cup: '<path fill="#e5d6be" d="M493 138h49l-6 65h-37z"/><path fill="#bc784a" d="M495 158h45l-2 25h-41z"/><ellipse cx="518" cy="138" rx="25" ry="8" fill="#543c31" stroke="#fff0d8" stroke-width="4"/>',
    paper:
      '<path fill="#e3edeb" d="m494 180 14-20 18 5 13-4 9 31-22 12-25-4z"/><path fill="#9eacae" d="m494 180 25 3-11-23 27 26-9 18-7-21-18 17z"/>',
    bottle:
      '<path d="M509 119h19v20l12 11v54h-43v-54l12-11z" fill="#69abac" stroke="#a8e5dc" stroke-width="3"/><path d="M497 161h43v22h-43zM507 113h23v10h-23z" fill="#e2c694"/>',
  }
  return `<svg viewBox="0 0 640 340" role="img" aria-label="${caption(d)}">
 <defs><linearGradient id="desk" x2="1" y2=".8"><stop stop-color="#344650"/><stop offset="1" stop-color="#19232b"/></linearGradient><linearGradient id="screen" x2="1" y2="1"><stop stop-color="#183846"/><stop offset="1" stop-color="#375b69"/></linearGradient><pattern id="keys" width="15" height="15" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="13" height="12" rx="2" fill="#435967"/><path d="M4 5h4" stroke="#a4bdc3"/></pattern></defs>
 <rect width="640" height="340" fill="#101719"/><path fill="url(#desk)" d="M0 36H640v271H0z"/>
 <path d="m289 63-54 65h146l-49-65" fill="#0b131a"/><rect x="151" y="-40" width="314" height="132" rx="9" fill="#0a1015"/><rect x="162" y="-20" width="292" height="100" fill="url(#screen)"/>
 <path d="m180 79 128-70-68 70m56 0 125-80-80 80" fill="#6cc9bb" opacity=".16"/>
 <rect x="72" y="144" width="387" height="137" rx="13" fill="#0e1920" stroke="#577279"/>
 <g transform="rotate(-4 221 210)"><rect x="99" y="174" width="244" height="87" rx="7" fill="#0b1216" stroke="#79afa8"/><rect x="105" y="180" width="232" height="75" fill="url(#keys)"/><rect x="152" y="240" width="98" height="14" rx="3" fill="#8ca4aa"/></g>
 <path d="M406 193Q374 122 475 97" fill="none" stroke="#08151a" stroke-width="4"/><rect x="386" y="181" width="40" height="64" rx="20" fill="#445966"/><path d="M406 182v21m-20 0h40" stroke="#142029" stroke-width="2"/><rect x="404" y="188" width="5" height="11" rx="2" fill="#96e1c2"/>
 ${item ? '<ellipse cx="529" cy="205" rx="31" ry="7" fill="#101a21"/>' + objects[item] + '<rect x="478" y="101" width="84" height="121" rx="6" fill="none" stroke="#ffb479" stroke-width="3"/>' : ''}
 <g font-family="monospace" font-size="16" fill="#c6d4d8"><text x="18" y="24">SIM / 0${d.number > 6 ? 2 : 1}</text><text x="558" y="329">PC ${pad(d.number)}</text></g></svg>`
}
el('lang').onclick = () => {
  ru = !ru
  render()
}
el('filter').onclick = () => {
  onlyOpen = !onlyOpen
  render()
}
el('scan').onclick = next
el('reset').onclick = reset
reset()
