import { togglePocket, syncPocket } from './pocket.js'
import { decks } from './prompts.js'
import {
  PictureInPicture2,
  TrainFront,
  Settings,
  Maximize,
  Minimize,
  ChartNoAxesColumn,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  Map,
  NotebookPen,
  ListChecks,
  SlidersHorizontal,
  Ticket,
  Wind,
  Volume2,
  VolumeX,
  X,
  Check,
  Plus,
  Trash2,
  Circle,
  Download,
  Dices,
  Camera,
  Music2,
  Clock3,
  Pencil,
  ArrowRight,
  Mountain,
  CloudRain,
  Flame,
  Waves,
  Bug,
  Target,
  BookOpen,
} from 'lucide'
import { routes, landscape } from './landscape.js'
import {
  connectRadio,
  radioUI,
  radioAct,
  attachRadio,
  musicLevel,
  radioVolume,
  sleepTick,
} from './radio.js'
import { names, mix, bell, init } from './audio.js'
const $ = (s) => document.querySelector(s),
  panel = $('#panel'),
  paint = landscape($('#view'))
const icons = {
  pocket: PictureInPicture2,
  train: TrainFront,
  settings: Settings,
  full: Maximize,
  small: Minimize,
  stats: ChartNoAxesColumn,
  play: Play,
  pause: Pause,
  reset: RotateCcw,
  right: ChevronRight,
  down: ChevronDown,
  scene: Map,
  notes: NotebookPen,
  tasks: ListChecks,
  sound: SlidersHorizontal,
  tickets: Ticket,
  breathe: Wind,
  on: Volume2,
  off: VolumeX,
  x: X,
  check: Check,
  plus: Plus,
  trash: Trash2,
  circle: Circle,
  download: Download,
  dice: Dices,
  camera: Camera,
  music: Music2,
  clock: Clock3,
  edit: Pencil,
  arrow: ArrowRight,
  hill: Mountain,
  rain: CloudRain,
  fire: Flame,
  sea: Waves,
  bug: Bug,
  target: Target,
  book: BookOpen,
}
const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[k][2]
    .map(
      ([tag, a]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(a)
          .map(([n, v]) => n + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
document
  .querySelectorAll('[data-i]')
  .forEach((e) => (e.outerHTML = icon(e.dataset.i)))
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const pad = (n) => String(n).padStart(2, '0'),
  day = (d = new Date()) =>
    d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
let toastTimer
function toast(s) {
  $('#toast').textContent = s
  $('#toast').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000)
}
connectRadio((s) => (panel.open ? alert(s) : toast(s)))
const key = 'evening-express-v1',
  modes = ['专注', '短休息', '长休息']
let a = {
  mode: 0,
  mins: [25, 5, 15],
  left: 1500,
  end: 0,
  scene: 0,
  weather: 0,
  still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  levels: [60, 0, 23, 0, 18, 24],
  master: 60,
  chime: true,
  tasks: [],
  target: 0,
  notes: {},
  log: [],
  choices: '读十页书\n散步十分钟\n收拾桌面\n给朋友写几句话',
}
try {
  Object.assign(a, JSON.parse(localStorage.getItem(key) || '{}'))
} catch {
  toast('本次数据仅保存在内存中')
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(a))
  } catch {
    toast('无法写入本地存储，请导出备份')
  }
}
const pages = {
  scene: '线路',
  tasks: '清单',
  sound: '混音',
  notes: '手记',
  breathe: '呼吸',
  dice: '抽签',
  tickets: '车票',
  settings: '设置',
  stats: '旅程统计',
}
let page = '',
  on = false,
  noteDate = day(),
  idx = 0,
  breathStart = 0,
  lastDay = day()
const btn = (action, html, cls = '', label = '') =>
  '<button type="button" data-a="' +
  action +
  '" class="' +
  cls +
  '" ' +
  (label ? 'aria-label="' + label + '" title="' + label + '"' : '') +
  '>' +
  html +
  '</button>'
if (window.documentPictureInPicture)
  $('[data-a=settings]').insertAdjacentHTML(
    'beforebegin',
    btn('pocket', icon('pocket'), '', '悬浮小窗'),
  )
$('#dock').innerHTML = Object.keys(pages)
  .slice(0, 7)
  .map((k) => btn(k, icon(k) + '<span>' + pages[k] + '</span>'))
  .join('')
const active = () => a.tasks.find((t) => t.id === a.target)
const minutes = (d) => a.log.reduce((s, v) => s + (v.day === d ? v.min : 0), 0)
function audioUI() {
  mix(a.levels, on, radioVolume(on, a.master))
  $('#mute').innerHTML = icon(on ? 'on' : 'off')
  $('#mute').ariaLabel = on ? '静音' : '播放环境音'
  $('#wave').className = on ? 'playing' : ''
  $('#wave').innerHTML = Array.from(
    { length: 17 },
    (_, i) =>
      '<b style="height:' +
      (4 + Math.abs(Math.sin(i * 43)) * 14) +
      'px;animation-delay:-' +
      i * 0.23 +
      's"></b>',
  ).join('')
}
function render() {
  if (a.mode === 0 && a.end && !a.focusTask) {
    a.focusTask = active()?.text || '自由专注'
    save()
  }
  $('#modes').innerHTML = modes
    .map((m, i) => btn('mode-' + i, m, a.mode === i ? 'sel' : ''))
    .join('')
  $('#today').innerHTML =
    icon('stats') + '今日专注 <strong>' + minutes(day()) + '</strong> 分钟'
  $('#target').innerHTML =
    icon(a.mode ? 'clock' : 'target') +
    '<span>' +
    esc(a.mode ? '放松一下' : a.focusTask || active()?.text || '选择专注任务') +
    '</span>' +
    icon('down')
  $('#target').disabled = !!a.mode
  $('#start').innerHTML =
    icon(a.end ? 'pause' : 'play') +
    (a.end
      ? '暂停'
      : a.left < a.mins[a.mode] * 60
        ? '继续'
        : a.mode
          ? '开始休息'
          : '开始专注')
  const r = routes[a.scene]
  $('#route').innerHTML =
    '<span class="routeNo">LINE 0' +
    (a.scene + 1) +
    '</span><span>' +
    r[0] +
    icon('right') +
    '</span>'
  document.body.classList.toggle('still', a.still)
  tick()
}
function reset(m = a.mode) {
  a.focusTask = ''
  a.mode = m
  a.left = a.mins[m] * 60
  a.end = 0
  save()
  render()
}
function tick() {
  let left = a.end
    ? Math.max(0, Math.ceil((a.end - Date.now()) / 1000))
    : a.left
  if (!left && a.end) {
    let focus = !a.mode,
      ended = new Date(a.end)
    if (focus) {
      a.log.unshift({
        day: day(ended),
        at: ended.getHours() + ':' + pad(ended.getMinutes()),
        min: a.mins[0],
        scene: a.scene,
        task: a.focusTask || active()?.text || '自由专注',
      })
      idx = 0
    }
    if (a.chime) bell()
    reset(
      focus
        ? a.log.filter((l) => l.day === day(ended)).length % 4 === 0
          ? 2
          : 1
        : 0,
    )
    if (focus) open('tickets')
    else toast('休息结束，准备好下一趟了吗？')
    return
  }
  let str = pad(Math.floor(left / 60)) + ':' + pad(left % 60)
  if ($('#time').dataset.time !== str) {
    $('#time').dataset.time = str
    $('#time').innerHTML = [...str]
      .map((v) => '<span>' + v + '</span>')
      .join('')
    $('#time').classList.toggle('long', str.length > 5)
  }
  syncPocket(
    str,
    modes[a.mode] +
      ' · ' +
      (a.mode ? '晚风号' : a.focusTask || active()?.text || '自由专注'),
    !!a.end,
    on,
    1 - left / (a.mins[a.mode] * 60),
  )
  document.title =
    (a.end ? str + ' · ' + modes[a.mode] + ' | ' : '') + '晚风号 · 专注列车'
  if (lastDay !== day()) {
    lastDay = day()
    render()
  }
  if (page === 'breathe' && breathStart) {
    const sec = (Date.now() - breathStart) / 1000,
      r = sec % 12
    if (sec >= 120) {
      breathStart = 0
      open('breathe')
      $('#cue').textContent = '练习完成'
      return
    }
    $('#cue').textContent =
      (r < 4 ? '吸气 ' : r < 6 ? '停留 ' : '呼气 ') +
      Math.ceil((r < 4 ? 4 : r < 6 ? 6 : 12) - r)
    $('#cycle').textContent = '第 ' + (1 + Math.floor(sec / 12)) + ' / 10 轮'
  }
}
const range = (id, val) =>
  '<input type="range" min="0" max="100" data-range="' +
  id +
  '" value="' +
  val +
  '">'
const empty = (s) => '<p class="empty">' + s + '</p>'
function content(k) {
  switch (k) {
    case 'scene':
      return (
        '<div class="grid">' +
        routes
          .map(([name, u, v, p], i) =>
            btn(
              'line-' + i,
              '<div class="preview" style="background:linear-gradient(' +
                p[1] +
                ',' +
                p[4] +
                ');color:' +
                p[9] +
                '"><b>0' +
                (i + 1) +
                '</b></div><strong>' +
                name +
                '</strong><small>' +
                u +
                ' → ' +
                v +
                '</small>',
              a.scene === i ? 'chosen' : '',
            ),
          )
          .join('') +
        '</div><h3>窗外天气</h3><div class="row">' +
        ['随线路', '细雨', '飘雪', '晴朗']
          .map((s, i) =>
            btn('weather-' + i, s, i === a.weather ? 'gold' : 'soft'),
          )
          .join('') +
        '</div>' +
        btn('photo', icon('camera') + '保存窗外风景', 'wide soft')
      )
    case 'tasks':
      return (
        '<form><input maxlength="90" id="newtask" placeholder="输入任务，或粘贴多行清单" required>' +
        btn('add', icon('plus'), 'gold', '添加任务') +
        '</form><div class="list">' +
        (a.tasks.length
          ? a.tasks
              .map(
                (t) =>
                  '<div class="item ' +
                  (t.done ? 'done' : '') +
                  '">' +
                  btn(
                    'done-' + t.id,
                    icon(t.done ? 'check' : 'circle'),
                    '',
                    '切换完成状态',
                  ) +
                  btn(
                    'choose-' + t.id,
                    esc(t.text) + (a.target === t.id ? ' · 专注中' : ''),
                    'grow ' + (a.target === t.id ? 'accent' : ''),
                  ) +
                  btn('del-' + t.id, icon('trash'), '', '删除任务') +
                  '</div>',
              )
              .join('')
          : empty('添加一件小事，选中它就可以开始专注。')) +
        '</div>' +
        btn('choose-0', '自由专注', 'soft wide')
      )
    case 'sound':
      return (
        '<div class="row">' +
        ['夜行', '雨读', '海边', '炉火']
          .map((v, i) => btn('preset-' + i, v, 'soft'))
          .join('') +
        '</div>' +
        names
          .map(
            (v, i) =>
              '<label>' +
              icon(['train', 'rain', 'sea', 'fire', 'bug', 'music'][i]) +
              v +
              range(i, a.levels[i]) +
              '</label>',
          )
          .join('') +
        '<hr><label>' +
        icon('on') +
        '总音量' +
        range('master', a.master) +
        '</label>' +
        btn(
          'mute',
          icon(on ? 'pause' : 'play') + (on ? '暂停播放' : '播放混音'),
          'gold wide',
        ) +
        radioUI(btn, range)
      )
    case 'notes':
      return (
        '<div class="row"><input type="date" aria-label="日记日期" id="date" value="' +
        noteDate +
        '">' +
        btn('today', '今天', 'soft') +
        '</div><textarea maxlength="30000" id="note" placeholder="写下脑海里盘旋的事，或给明天的自己留句话。">' +
        esc(a.notes[noteDate] || '') +
        '</textarea><small id="count">本地自动保存 · ' +
        (a.notes[noteDate] || '').length +
        ' 字</small><div class="row wrap">' +
        Object.keys(a.notes)
          .sort()
          .reverse()
          .slice(0, 10)
          .map((d) => btn('date-' + d, d, 'soft'))
          .join('') +
        '</div>' +
        btn('md', icon('download') + '导出全部手记', 'wide soft')
      )
    case 'dice':
      return (
        '<div class="row decks">' +
        Object.keys(decks)
          .map((d) => btn('deck-' + d, d, 'soft'))
          .join('') +
        '</div><p>选一组灵感卡，或自己写选项，每行一项。</p><textarea id="options" maxlength="3000">' +
        esc(a.choices) +
        '</textarea><div id="result">✦</div>' +
        btn('roll', icon('dice') + '帮我选一个', 'gold wide') +
        '<div id="follow" class="row"></div>'
      )
    case 'breathe':
      return (
        '<div class="breath ' +
        (breathStart ? 'moving' : '') +
        '"><b id="cue">准备</b></div><p id="cycle">吸气 4 秒，停留 2 秒，呼气 6 秒</p>' +
        btn('breath', breathStart ? '结束练习' : '开始两分钟练习', 'gold wide')
      )
    case 'settings':
      return (
        '<h3>计时时长（分钟）</h3><div class="row">' +
        modes
          .map(
            (s, i) =>
              '<div class="num">' +
              s +
              '<input aria-label="' +
              s +
              '分钟" type="number" min="1" max="180" value="' +
              a.mins[i] +
              '"></div>',
          )
          .join('') +
        '</div>' +
        btn('duration', '应用时长并重置计时', 'soft wide') +
        '<label>减少动态效果<input id="still" type="checkbox" ' +
        (a.still ? 'checked' : '') +
        '></label><label>到站提示音<input id="chime" type="checkbox" ' +
        (a.chime ? 'checked' : '') +
        '></label><hr><small>空格开始或暂停 · F 全屏 · Esc 返回<br>数据只保留在本机当前浏览器中。</small>' +
        btn('export', icon('download') + '备份全部数据', 'soft wide') +
        btn('import', '恢复备份', 'soft wide') +
        '<input hidden type="file" id="backup" accept=".json">'
      )
    case 'stats': {
      const days = Array.from({ length: 7 }, (_, i) => {
          let d = new Date()
          d.setDate(d.getDate() + i - 6)
          return day(d)
        }),
        vals = days.map(minutes)
      return (
        '<h3>最近七天 · ' +
        vals.reduce((s, v) => s + v, 0) +
        ' 分钟</h3><div class="chart">' +
        days
          .map(
            (d, i) =>
              '<div>' +
              vals[i] +
              '<b style="height:' +
              (3 + (112 * vals[i]) / Math.max(1, ...vals)) +
              'px"></b>' +
              d.slice(5) +
              '</div>',
          )
          .join('') +
        '</div><p>累计 ' +
        a.log.length +
        ' 趟 · ' +
        a.log.reduce((s, v) => s + v.min, 0) +
        ' 分钟</p>' +
        btn('tickets', '查看车票', 'gold wide') +
        btn('csv', '导出专注记录 CSV', 'wide soft')
      )
    }
    case 'tickets': {
      let l = a.log[idx],
        r = l && routes[l.scene]
      return !l
        ? empty('完成一次专注，就会收到第一张纪念车票。')
        : '<div class="ticket"><small>晚风号　 /　 NO. ' +
            String(a.log.length - idx).padStart(5, '0') +
            '</small><h2>' +
            r[1] +
            icon('arrow') +
            r[2] +
            '</h2><p>' +
            esc(l.task) +
            '</p><hr>' +
            l.day +
            '　' +
            l.at +
            '　 ·　' +
            l.min +
            ' 分钟<div class="barcode"></div></div><div class="row">' +
            btn('prev', '上一张', 'soft') +
            '<small>' +
            (idx + 1) +
            ' / ' +
            a.log.length +
            '</small>' +
            btn('next', '下一张', 'soft') +
            '</div>' +
            btn('postcard', icon('download') + '保存风景车票', 'gold wide')
    }
  }
}
function open(k) {
  page = k
  if (k !== 'breathe') breathStart = 0
  panel.innerHTML =
    '<div class="heading">' +
    icon(k) +
    '<h2>' +
    pages[k] +
    '</h2>' +
    btn('close', icon('x'), '', '关闭') +
    '</div>' +
    content(k)
  if (k === 'sound')
    attachRadio(() => {
      on = true
      audioUI()
      let b = panel.querySelector('[data-a=mute]')
      b.innerHTML = icon('pause') + '暂停播放'
    })
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
panel.onclose = () => {
  if (!panel.open) {
    page = ''
    breathStart = 0
  }
}
panel.onclick = (e) => {
  if (e.target === panel) {
    let r = panel.getBoundingClientRect()
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      panel.close()
  }
}
function download(data, name, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([data], { type })),
    link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
function photo(ticket) {
  const c = document.createElement('canvas'),
    v = $('#view'),
    g = c.getContext('2d'),
    l = a.log[idx]
  if (ticket) paint(l.scene, true, 0)
  c.width = v.width * 2
  c.height = 1000 + (ticket ? 250 : 0)
  g.imageSmoothingEnabled = false
  g.drawImage(v, 0, 0, c.width, 1000)
  if (ticket) {
    paint(a.scene, a.still, a.weather)
    let r = routes[l.scene]
    g.fillStyle = '#fff1d5'
    g.fillRect(0, 1000, c.width, 250)
    g.fillStyle = '#28233b'
    ;[
      '晚风号   /   ' + r[1] + '  →  ' + r[2] + '    ·    ' + l.min + ' 分钟',
      l.task,
      l.day +
        '   ' +
        l.at +
        '     /     NO. ' +
        String(a.log.length - idx).padStart(5, '0'),
    ].forEach((s, i) => {
      g.font = (i === 0 ? 'bold 46' : '32') + 'px Microsoft YaHei, sans-serif'
      g.fillText(s, 36, 1072 + i * 65, c.width - 72)
    })
  }
  c.toBlob((b) =>
    download(b, '晚风号-' + (ticket ? '车票' : '风景') + '.png', 'image/png'),
  )
}
function valid(b) {
  const num = (x, m = 100, min = 0) =>
      Number.isSafeInteger(x) && x >= min && x <= m,
    arr = (x, n, m, min = 0) =>
      Array.isArray(x) && x.length === n && x.every((v) => num(v, m, min)),
    str = (x) => typeof x === 'string',
    date = (x) => str(x) && /^\d{4}-\d\d-\d\d$/.test(x)
  return (
    b &&
    arr(b.mins, 3, 180, 1) &&
    arr(b.levels, 6, 100) &&
    num(b.master) &&
    num(b.mode, 2) &&
    num(b.scene, 3) &&
    num(b.weather, 3) &&
    num(b.target, 1e15) &&
    typeof b.still === 'boolean' &&
    typeof b.chime === 'boolean' &&
    str(b.choices) &&
    (!b.focusTask || str(b.focusTask)) &&
    Array.isArray(b.tasks) &&
    b.tasks.every(
      (t) => num(t.id, 1e15) && str(t.text) && typeof t.done === 'boolean',
    ) &&
    Array.isArray(b.log) &&
    b.log.every(
      (l) =>
        date(l.day) &&
        num(l.min, 180, 1) &&
        num(l.scene, 3) &&
        str(l.task) &&
        /^\d\d?:\d\d$/.test(l.at),
    ) &&
    b.notes &&
    b.notes.constructor === Object &&
    Object.entries(b.notes).every(([d, s]) => date(d) && str(s))
  )
}
panel.oninput = (e) => {
  const t = e.target,
    r = t.dataset.range
  if (r !== undefined) {
    if (r === 'music') {
      musicLevel(+t.value)
      return
    }
    if (r === 'master') a.master = +t.value
    else a.levels[r] = +t.value
    mix(a.levels, on, radioVolume(on, a.master))
  }
  if (t.id === 'note') {
    if (t.value) a.notes[noteDate] = t.value
    else delete a.notes[noteDate]
    $('#count').textContent = '本地自动保存 · ' + t.value.length + ' 字'
  }
  if (t.id === 'options') {
    a.choices = t.value
    $('#follow').innerHTML = ''
    $('#result').textContent = '✦'
  }
  if (t.id === 'still') {
    a.still = t.checked
    paint(a.scene, a.still, a.weather)
    render()
  }
  if (t.id === 'chime') a.chime = t.checked
  save()
}
panel.onchange = async (e) => {
  const t = e.target
  if (t.id === 'date' && t.value) {
    noteDate = t.value
    open('notes')
  }
  if (t.id === 'backup' && t.files.length)
    try {
      let b = JSON.parse(await t.files[0].text())
      if (!valid(b)) throw Error()
      if (confirm('用这份备份替换当前数据并重置计时？')) {
        a = b
        idx = 0
        reset()
        paint(a.scene, a.still, a.weather)
        audioUI()
        panel.close()
        toast('备份已恢复')
      }
    } catch {
      alert('备份格式有误，原数据已保留。')
    }
}
panel.onpaste = (e) => {
  if (e.target.id !== 'newtask') return
  const lines = e.clipboardData
    .getData('text/plain')
    .split(/\r?\n/)
    .map((s) => s.replace(/^\s*(?:[-*•]|\d+[.)、])\s*(?:\[ \]\s*)?/, '').trim())
    .filter(Boolean)
  if (lines.length < 2) return
  e.preventDefault()
  if (lines.length > 300 || lines.some((s) => s.length > 90)) {
    alert('一次最多导入 300 行，每行最多 90 字。')
    return
  }
  if (!confirm('按行添加 ' + lines.length + ' 个任务？')) return
  const id = Date.now(),
    tasks = lines.map((text, i) => ({ id: id + i, text, done: false }))
  a.tasks.unshift(...tasks)
  if (!a.target && !a.end && !a.focusTask) a.target = id
  save()
  render()
  open('tasks')
}
panel.onsubmit = (e) => {
  e.preventDefault()
  act('add')
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-a]')
  if (b) act(b.dataset.a)
})
document.addEventListener('keydown', (e) => {
  if (panel.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
  if (
    e.code === 'Space' &&
    (!e.target.closest('button') ||
      e.target.id === 'start' ||
      !e.target.matches(':focus-visible'))
  ) {
    e.preventDefault()
    act('start')
  }
  if (e.code === 'KeyF') act('full')
})
document.onfullscreenchange = () => {
  $('[data-a=full]').innerHTML = icon(
    document.fullscreenElement ? 'small' : 'full',
  )
}
function act(action) {
  if (Object.hasOwn(pages, action)) {
    if (action === 'tickets') idx = 0
    if (action === 'notes') noteDate = day()
    open(action)
    return
  }
  const [k, val] = action.split('-'),
    n = +val
  switch (k) {
    case 'close':
      panel.close()
      return
    case 'pocket':
      togglePocket($('#view'), act, toast).then(tick)
      return
    case 'full':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast('当前浏览器不支持全屏'))
      return
    case 'start':
      if (a.chime) init()
      if (a.end) {
        if (Date.now() >= a.end) {
          tick()
          return
        }
        a.left = Math.ceil((a.end - Date.now()) / 1000)
        a.end = 0
      } else a.end = Date.now() + a.left * 1000
      break
    case 'mode':
    case 'reset':
      if (k === 'mode' && n === a.mode) return
      if (
        (a.end || a.left !== a.mins[a.mode] * 60) &&
        !confirm('放弃本次进度并重新计时？')
      )
        return
      reset(k === 'reset' ? a.mode : n)
      return
    case 'line':
    case 'weather':
      if (k === 'line') a.scene = n
      else a.weather = n
      if (!a.still)
        $('#view').animate([{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 650,
        })
      paint(a.scene, a.still, a.weather)
      if (k === 'line') panel.close()
      else open('scene')
      break
    case 'add': {
      let s = $('#newtask').value.trim()
      if (!s) return
      let id = Date.now()
      a.tasks.unshift({ id, text: s, done: false })
      if (!a.target && !a.end && !a.focusTask) a.target = id
      open('tasks')
      $('#newtask').focus()
      break
    }
    case 'done': {
      let t = a.tasks.find((v) => v.id === n)
      t.done = !t.done
      if (a.target === n) a.target = 0
      open('tasks')
      break
    }
    case 'del':
      a.tasks = a.tasks.filter((t) => t.id !== n)
      if (a.target === n) a.target = 0
      open('tasks')
      break
    case 'choose':
      a.target = n
      if (a.mode === 0 && (a.end || a.left !== a.mins[0] * 60))
        a.focusTask = active()?.text || '自由专注'
      if (n) active().done = false
      panel.close()
      break
    case 'files':
    case 'skip':
    case 'backtrack':
    case 'clear':
      radioAct(k)
      return
    case 'mute':
      on = !on
      audioUI()
      if (page === 'sound' && panel.open)
        panel.querySelector('[data-a=mute]').innerHTML =
          icon(on ? 'pause' : 'play') + (on ? '暂停播放' : '播放混音')
      break
    case 'preset':
      a.levels = [
        [65, 0, 0, 0, 22, 36],
        [16, 67, 0, 0, 0, 27],
        [0, 0, 82, 0, 14, 0],
        [0, 14, 0, 85, 0, 30],
      ][n]
      on = true
      audioUI()
      open('sound')
      break
    case 'today':
    case 'date':
      noteDate = k === 'today' ? day() : action.slice(5)
      open('notes')
      break
    case 'md':
      download(
        Object.keys(a.notes)
          .sort()
          .map((d) => '## ' + d + '\n\n' + a.notes[d])
          .join('\n\n'),
        '晚风手记.md',
      )
      return
    case 'breath':
      breathStart = breathStart ? 0 : Date.now()
      open('breathe')
      return
    case 'idea': {
      const text = $('#result').textContent
      if (val === 'note') {
        noteDate = day()
        a.notes[noteDate] = (
          (a.notes[noteDate] || '') +
          '\n\n' +
          text +
          '\n'
        ).trimStart()
        open('notes')
        $('#note').focus()
        $('#note').setSelectionRange(
          a.notes[noteDate].length,
          a.notes[noteDate].length,
        )
      } else {
        const id = Date.now()
        a.tasks.unshift({ text, id, done: false })
        if (!a.end && !a.focusTask) a.target = id
        open('tasks')
      }
      break
    }
    case 'deck':
    case 'roll': {
      if (k === 'deck') $('#options').value = decks[val].join('\n')
      let items = $('#options')
          .value.split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        r = $('#result')
      r.textContent =
        items[Math.floor(Math.random() * items.length)] || '先写下一个选项吧'
      $('#follow').innerHTML = items.length
        ? btn('idea-task', '加入清单', 'wide soft') +
          btn('idea-note', '写进手记', 'wide soft')
        : ''
      if (!a.still)
        r.animate(
          [
            { opacity: 0, transform: 'translateY(-12px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 380 },
        )
      return
    }
    case 'duration': {
      let m = [...document.querySelectorAll('.num input')].map(
        (el) => +el.value,
      )
      if (m.some((v) => !Number.isInteger(v) || v < 1 || v > 180)) {
        alert('请输入 1 到 180 的整数')
        return
      }
      if (
        (a.end || a.left !== a.mins[a.mode] * 60) &&
        !confirm('重置当前进度？')
      )
        return
      a.mins = m
      reset()
      panel.close()
      return
    }
    case 'prev':
    case 'next':
      idx = (idx + (k === 'prev' ? -1 : 1) + a.log.length) % a.log.length
      open('tickets')
      return
    case 'photo':
    case 'postcard':
      photo(k === 'postcard')
      return
    case 'export':
      download(
        JSON.stringify(a),
        '晚风号-' + day() + '.json',
        'application/json',
      )
      return
    case 'import':
      $('#backup').click()
      return
    case 'csv':
      download(
        '\ufeff日期,时间,分钟,线路,任务\r\n' +
          a.log
            .map((l) =>
              [
                l.day,
                l.at,
                l.min,
                routes[l.scene][0],
                '"' +
                  (/^[\s=+@-]/.test(l.task) ? "'" : '') +
                  l.task.replaceAll('"', '""') +
                  '"',
              ].join(','),
            )
            .join('\r\n'),
        '晚风号.csv',
        'text/csv',
      )
      return
  }
  save()
  render()
}
paint(a.scene, a.still, a.weather)
audioUI()
render()
setInterval(tick, 250)
setInterval(
  () =>
    sleepTick((fading) => {
      if (!fading) {
        on = false
        audioUI()
        if (page === 'sound') open('sound')
      } else mix(a.levels, on, radioVolume(on, a.master))
    }),
  500,
)
document.addEventListener('visibilitychange', tick)
window.addEventListener('storage', (e) => {
  if (e.key === key && e.newValue) {
    let b = JSON.parse(e.newValue)
    if (valid(b)) {
      a = b
      idx = 0
      paint(a.scene, a.still, a.weather)
      audioUI()
      render()
      if (panel.open && page !== 'notes') open(page)
    }
  }
})
