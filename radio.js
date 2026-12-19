// File objects and object URLs never leave this tab.
const player = new Audio()
let files = [],
  current = 0,
  sleepAt = 0,
  loudness = 0.6,
  music = 0.55,
  live = false,
  fade = 1,
  notify
export function connectRadio(message) {
  notify = message
}
function select(n) {
  if (!files.length) return
  current = (n + files.length) % files.length
  if (player.src) URL.revokeObjectURL(player.src)
  player.src = URL.createObjectURL(files[current])
  sync()
}
function sync() {
  player.volume = music * loudness * fade
  if (live && files.length && player.paused)
    player.play().catch((e) => {
      if (e.name !== 'AbortError') notify('无法播放该文件，请换一首')
    })
  if (!live) player.pause()
  const name = document.querySelector('#song')
  if (name)
    name.textContent = files.length
      ? current + 1 + ' / ' + files.length + '　' + files[current].name
      : '添加本地音乐，可多选，关页后清空'
}
player.onended = () => select(current + 1)
export function radioUI(button, range) {
  return (
    '<hr><h3>随身听</h3><small id="song"></small><div class="row tracks">' +
    button('files', '选音乐', 'soft') +
    button('backtrack', '上一首', 'soft') +
    button('skip', '下一首', 'soft') +
    button('clear', '移除', 'soft') +
    '</div><input hidden type="file" id="songs" accept="audio/*" multiple><label>音乐音量' +
    range('music', music * 100) +
    '</label><label>定时淡出<select id="sleep">' +
    [0, 5, 15, 30, 45, 60, 90]
      .map(
        (n) =>
          '<option value="' +
          n +
          '">' +
          (n ? n + ' 分钟' : '关闭') +
          '</option>',
      )
      .join('') +
    '</select></label><small id="sleepInfo"></small>'
  )
}
export function attachRadio(start) {
  sync()
  document.querySelector('#songs').onchange = (e) => {
    if (!e.target.files.length) return
    files = Array.from(e.target.files)
    select(0)
    start()
  }
  const menu = document.querySelector('#sleep')
  if (sleepAt) menu.add(new Option('倒计时中', 'running', true, true))
  menu.onchange = () => {
    sleepAt = +menu.value ? Date.now() + Number(menu.value) * 60000 : 0
    fade = 1
    if (sleepAt) start()
  }
}
export function radioAct(k) {
  if (k === 'files') document.querySelector('#songs').click()
  if (k === 'skip' || k === 'backtrack')
    select(current + (k === 'skip' ? 1 : -1))
  if (k === 'clear') {
    player.pause()
    URL.revokeObjectURL(player.src)
    player.removeAttribute('src')
    files = []
    sync()
  }
}
export function musicLevel(n) {
  music = n / 100
  sync()
}
export function radioVolume(on, v) {
  live = on
  loudness = v / 100
  sync()
  return v * fade
}
export function sleepTick(update) {
  if (!sleepAt) return
  const time = sleepAt - Date.now(),
    label = document.querySelector('#sleepInfo')
  if (label)
    label.textContent =
      '剩余 ' +
      Math.max(0, Math.ceil(time / 60000)) +
      ' 分钟，最后 30 秒逐渐静音'
  if (time <= 0) {
    sleepAt = 0
    fade = 1
    update(false)
    if (label) {
      label.textContent = '播放已结束'
      document.querySelector('#sleep').value = '0'
    }
  } else if (time < 30000) {
    fade = time / 30000
    update(true)
  }
}
