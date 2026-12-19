// Document picture-in-picture mirrors the same timer instead of running a second one.
let win,
  state = ''
export async function togglePocket(scene, controls, report) {
  if (win && !win.closed) {
    win.close()
    return
  }
  try {
    win = await window.documentPictureInPicture.requestWindow({
      width: 336,
      height: 198,
    })
    const doc = win.document
    doc.title = '晚风号'
    doc.body.innerHTML = `<style>
 body{background:#171b36;color:#fff9e9;margin:0;display:grid;place-content:center;justify-items:center;height:100vh;overflow:hidden;font:14px system-ui}
 canvas,.veil{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated;z-index:-2}
 .veil{background:linear-gradient(#14162b66,#24132966);z-index:-1}
 b{font:500 min(34vh,21vw)/1.16 system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.04em}
 div{display:flex;align-items:center;gap:9px}
 button{border:0;background:#ffdd94;color:#211d34;padding:7px 19px;border-radius:30px;cursor:pointer}
 span{max-width:85vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 progress{position:fixed;bottom:0;width:100%;height:4px;accent-color:#ffdb8c}
 </style><canvas></canvas><div class="veil"></div><span></span><b></b><div><button></button><button></button></div><progress max="1"></progress>`
    const c = doc.querySelector('canvas')
    function draw() {
      if (c.width !== scene.width || c.height !== scene.height) {
        c.width = scene.width
        c.height = scene.height
      }
      c.getContext('2d').drawImage(scene, 0, 0)
    }
    draw()
    const refresh = setInterval(draw, 500)
    doc
      .querySelectorAll('button')
      .forEach((b, i) => (b.onclick = () => controls(i ? 'mute' : 'start')))
    win.addEventListener(
      'pagehide',
      () => {
        clearInterval(refresh)
        win = null
      },
      { once: true },
    )
    state = ''
  } catch {
    report('小窗未能打开，请在支持画中画的桌面浏览器中使用。')
  }
}
export function syncPocket(time, label, running, sound, progress) {
  if (!win || win.closed) return
  const next = [time, label, running, sound, progress].join('/')
  if (next === state) return
  state = next
  const doc = win.document
  doc.querySelector('b').textContent = time
  doc.querySelector('span').textContent = label
  doc.querySelector('progress').value = progress
  const [a, b] = doc.querySelectorAll('button')
  a.textContent = running ? '暂停' : '开始'
  b.textContent = sound ? '静音' : '声音'
}
