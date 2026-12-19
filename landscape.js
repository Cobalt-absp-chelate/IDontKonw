// All scenery is painted on a small pixel grid. Distances measured in sky heights.
export const routes = [
  [
    '暮色湖畔',
    '霞浦',
    '星河湾',
    [
      '#141434',
      '#303064',
      '#765094',
      '#e67a94',
      '#ffaf78',
      '#ffe297',
      '#9d638a',
      '#604977',
      '#393766',
      '#242747',
      '#161931',
      '#ffbf72',
    ],
  ],
  [
    '极光雪原',
    '松林',
    '北极星',
    [
      '#040f27',
      '#0c2950',
      '#196083',
      '#389fa4',
      '#87d6c4',
      '#fbebcc',
      '#528197',
      '#31567c',
      '#20365c',
      '#152741',
      '#0b1328',
      '#afffea',
    ],
  ],
  [
    '晴空海岸',
    '风见町',
    '青空港',
    [
      '#14568e',
      '#247bb6',
      '#4aa7d6',
      '#75c8e0',
      '#b5e7e5',
      '#fff8cf',
      '#6cacc5',
      '#49889e',
      '#326780',
      '#20445a',
      '#0b273e',
      '#ffffce',
    ],
  ],
  [
    '雨夜灯火',
    '南桥',
    '雾都',
    [
      '#0b0d21',
      '#152143',
      '#30436a',
      '#716389',
      '#b0798c',
      '#f3ac91',
      '#595375',
      '#3b4265',
      '#242948',
      '#151d35',
      '#0b1123',
      '#ffbca0',
    ],
  ],
]
export function landscape(el) {
  let ctx = el.getContext('2d'),
    W,
    H = 500,
    back,
    front,
    seed,
    scene = 0,
    p,
    t = 0,
    last = 0,
    still = false,
    stars = [],
    lights = [],
    weather = 0
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const layer = () => {
    let c = document.createElement('canvas')
    c.width = W
    c.height = H
    return c
  }
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  const grad = (y, h, colors) => {
    let g = ctx.createLinearGradient(0, y, 0, y + h)
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
    box(0, y, W, h, g)
  }
  function glow(x, y, r, c) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, c)
    g.addColorStop(1, c.slice(0, 7) + '00')
    box(x - r, y - r, r * 2, r * 2, g)
  }
  function line(x, y, X, Y, c, w = 1) {
    let n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)))
    for (let i = 0; i <= n; i++)
      box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, w, w, c)
  }
  function tree(x, y, h, c) {
    box(x, y - h, 1, h, c)
    for (let a = 2; a < h * 0.94; a += 2) {
      let w = a * (0.09 + rand() * 0.14)
      box(x - w, y - h + a, w * 2, 2, c)
    }
  }
  function ridge(k, base, amp, col) {
    let r = rand() * 30,
      n = 0
    for (let x = 0; x < W; x++) {
      let u = x / W,
        rise = Math.abs(u - 0.54) * 1.8
      n = n * 0.88 + (rand() - 0.5) * 2.4
      let y =
        base -
        amp *
          (rise +
            0.23 * Math.sin(13 * u + r) +
            0.125 * Math.sin(27 * u + 3 * r) +
            0.065 * Math.sin(67 * u + r) +
            0.024 * Math.sin(x * 0.22)) -
        n
      box(x, y, 1, H - y, col)
      if (k === 1 && y < base - amp * 0.64)
        box(
          x,
          y,
          1,
          (base - amp * 0.64 - y) *
            (0.15 + 0.13 * Math.sin(x * 0.31) + rand() * 0.2),
          scene === 1 ? '#cbe8fa99' : '#ffd8c456',
        )
      if (k >= 2 && rand() < 0.34) tree(x, y + 2, 3 + rand() * k * 2, col)
    }
  }
  function build() {
    seed = 42 + scene * 331
    p = routes[scene][3]
    W = Math.round((H * innerWidth) / innerHeight)
    el.width = W
    el.height = H
    back = layer()
    ctx = back.getContext('2d')
    stars = []
    lights = []
    grad(0, 329, p.slice(0, 6))
    const mx = W * (W < 460 ? 0.854 : 0.78),
      my = W < 460 ? 73 : 104
    if (scene !== 2 && scene !== 3)
      for (let i = 0; i < W * 0.46; i++) {
        let x = rand() * W,
          y = rand() * 240
        box(
          x,
          y,
          1,
          1,
          '#ffffff' + (50 + Math.floor(rand() * 150)).toString(16),
        )
        if (i % 7 === 0) stars.push([x, y])
      }
    if (scene === 1)
      for (let x = 0; x < W; x++) {
        let y = 69 + 42 * Math.sin(x * 0.009) + 20 * Math.cos(x * 0.02)
        let g = ctx.createLinearGradient(0, y - 80, 0, y + 32)
        g.addColorStop(0, '#32ffd000')
        g.addColorStop(0.78, '#39ffc955')
        g.addColorStop(1, '#32ffd000')
        box(x, 0, 1, 230, g)
      }
    glow(mx, my, 76, '#fff4be38')
    for (let y = -18; y <= 18; y++)
      for (let x = -18; x <= 18; x++)
        if (
          x * x + y * y < 324 &&
          (scene !== 0 || (x - 7) ** 2 + (y + 6) ** 2 > 285)
        )
          box(mx + x, my + y, 1, 1, '#fff5cd')
    if (scene === 0) glow(W * 0.28, 306, 186, '#ff93369a')
    // Wind-stretched banks of clouds with illuminated lower edges
    for (let i = 0; i < 54; i++) {
      let x = rand() * W,
        y = 95 + rand() * 195,
        w = 14 + rand() * 110,
        h = (w / 9) * (rand() + 0.4)
      if (
        (Math.abs(x - W * 0.5) < W * 0.21 && y < 245) ||
        (Math.abs(x - mx) < w * 0.72 && Math.abs(y - my) < 30)
      )
        continue
      let c =
        scene === 2
          ? '#fffefa'
          : scene === 1
            ? '#9ed7ef'
            : y < 195
              ? '#cb81bb'
              : '#ffac9d'
      ctx.globalAlpha = 0.12 + rand() * 0.31
      for (let j = 0; j < 32; j++) {
        let s = rand(),
          a = Math.sin(s * Math.PI)
        box(
          x + (s - 0.5) * w,
          y - a * h * rand(),
          rand() * w * 0.35 + 2,
          1 + rand() * 3,
          c,
        )
      }
      box(x - w * 0.45, y, w * 0.94, 1, scene === 1 ? c : '#ffe4bc')
      ctx.globalAlpha = 1
    }
    ridge(1, 316, 79, p[6])
    ridge(2, 327, 62, p[7])
    ridge(3, 340, 46, p[8])
    for (let i = 0; i < W * 0.55; i++) {
      let x = rand() * W,
        h = 2 + rand() ** 3 * 19,
        y = 338 - h - (Math.abs(x / W - 0.55) * 12 + rand() * 3)
      box(x, y, 3 + rand() * 6, 338 - y, p[8])
      if (rand() < 0.47) box(x, y + 2, 2, 1, p[11])
      if (h > 16) box(x + 1, y - 4, 1, 5, p[8])
    }
    if (scene === 3) {
      // Distant apartment blocks, rooftop beacons and a lit lattice tower.
      for (let j = 0; j < 2; j++)
        for (let x = -4; x < W;) {
          let w = 6 + Math.floor(rand() * 16),
            h =
              10 +
              Math.floor(
                (1 - j * 0.35) *
                  (25 + rand() * 62) *
                  (0.3 + 1.6 * Math.abs(x / W - 0.5)),
              )
          let y = 338 - h,
            c = j ? '#1a1e3b' : '#353759'
          box(x, y, w, h, c)
          box(x + 2, y - 3, w * 0.4, 4, c)
          if (rand() > 0.64) {
            box(x + 3, y - 9, 1, 9, c)
            box(x + 3, y - 9, 1, 1, '#ff6d7e')
          }
          let light = ['#feab81', '#ffd39e', '#87c0dd', '#eb88bb'][
            Math.floor(rand() * 4)
          ]
          for (let b = 2; b < w - 1; b += 3)
            for (let z = y + 3; z < 337; z += 4)
              if (rand() > 0.56) box(x + b, z, 2, 1, light + (j ? 'ca' : '8a'))
          if (rand() < 0.2) {
            box(x, y, w, 1, light)
            glow(x + w / 2, y, 16, light + '55')
          }
          x += w + rand() * 5
        }
      const x = W * 0.79
      for (let y = 215; y <= 336; y++) {
        let w = 2 + Math.pow((y - 215) / 121, 2) * 24
        let c = y % 16 < 2 ? '#ffe899' : '#e17172'
        box(x - w, y, 2, 1, c)
        box(x + w, y, 2, 1, c)
        let f = (y % 15) / 15
        box(x - w + 2 * w * f, y, 1, 1, '#ffa07a')
        box(x + w - 2 * w * f, y, 1, 1, '#ffa07a')
      }
      box(x, 188, 1, 34, '#ff9e8c')
      box(x - 1, 203, 3, 14, '#ffbb9b')
      box(x - 6, 219, 14, 4, '#ffc782')
      box(x - 11, 255, 24, 8, p[9])
      box(x - 12, 256, 26, 3, '#ffbb82')
      glow(x, 256, 27, '#ff8a635c')
    }
    if (scene === 2) {
      let x = W * 0.18
      for (let y = 0; y < 62; y++) {
        let w = 5 + y * 0.078
        box(x - w, 259 + y, w * 2, 1, y % 26 < 12 ? '#ec6957' : '#fff3d6')
        box(x + w * 0.35, 259 + y, w * 0.65, 1, '#30507d55')
      }
      box(x - 8, 256, 17, 4, p[9])
      box(x - 5, 246, 11, 10, p[9])
      box(x - 4, 248, 9, 7, '#ffdc82')
      box(x, 247, 1, 9, p[9])
      for (let j = 0; j < 7; j++)
        box(x - 7 + j, 246 - j, 15 - 2 * j, 1, '#be5352')
      box(x, 237, 1, 4, p[9])
      box(x - 1, 277, 3, 5, p[9])
      for (let i = -65; i < 65; i++) {
        let h = 33 * Math.max(0, 1 - Math.abs(i) / 65) + rand() * 4
        box(x + i, 338 - h, 1, h, p[9])
      }
      glow(x, 251, 23, '#ffeebe88')
    }
    grad(338, 93, [p[6], p[7], p[9]])
    for (let i = 0; i < W * 2; i++) {
      let x = rand() * W,
        y = 338 + rand() * 75
      box(x, y, rand() * 17, 1, rand() < 0.5 ? '#ffffff20' : '#17152d27')
    }
    for (let i = 0; i < 95; i++) {
      let x = rand() * W
      box(x, 336 - rand() * 6, 2, 1, p[11])
      lights.push([x, rand() * 24])
    }
    // Near shore, scattered houses, silhouetted pines
    for (let x = 0; x < W; x++) {
      let y =
        405 -
        62 * Math.pow(Math.abs(x / W - 0.55) * 1.73, 2) +
        Math.sin(x * 0.034) * 4 +
        rand() * 3
      box(x, y, 1, 500 - y, p[9])
      if (rand() < 0.24) tree(x, y + 3, 5 + rand() * 20, p[9])
      if (rand() < 0.034) {
        let w = 6 + rand() * 10
        box(x, y - 8, w, 12, p[9])
        for (let a = 0; a < 5; a++) box(x + a, y - 8 - a, w - 2 * a, 1, p[9])
        box(x + 2, y - 6, 2, 2, p[11])
        box(x + 6, y - 6, 2, 2, p[11])
      }
    }
    front = layer()
    ctx = front.getContext('2d')
    box(0, 400, W, 7, p[10])
    box(0, 398, W, 1, p[6])
    box(0, 402, W, 1, p[8])
    for (let x = 0; x < W; x += 54) {
      box(x, 405, 7, 60, p[10])
      line(x, 423, x + 20, 405, p[10], 3)
      line(x, 423, x - 20, 405, p[10], 3)
    }
    for (let x = 0; x < W; x++) {
      let y =
        443 - 40 * Math.abs(x / W - 0.52) + rand() * 7 + 5 * Math.sin(x * 0.03)
      box(x, y, 1, 500 - y, p[10])
      if (rand() < 0.29) tree(x, y + 6, 5 + rand() * 31, p[10])
    }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < W * 0.112; i++) {
        let a = rand()
        tree(
          j ? W - a * W * 0.16 : a * W * 0.16,
          446,
          26 + (1 - a) ** 2 * rand() * 134,
          p[10],
        )
      }
    // Catenary cables and porcelain insulators
    for (let x = W * 0.141 - 270; x < W + 270; x += 270) {
      for (let i = 0; i < 270; i++) {
        let y = 350 + 11 * Math.sin((i / 270) * Math.PI)
        box(x + i, y, 1, 1, p[9])
        if (i % 45 === 0) box(x + i, y, 1, 363 - y, p[9])
      }
      box(x, 344, 3, 57, p[10])
      box(x - 5, 349, 17, 2, p[10])
      line(x, 360, x + 10, 350, p[10])
      box(x + 7, 346, 2, 4, p[9])
    }
    box(0, 363, W, 1, p[9])
    ctx = el.getContext('2d')
    draw()
  }
  function train(x) {
    let d = '#211d36',
      red = scene === 2 ? '#10778b' : '#bb4648'
    for (let j = 0; j < 4; j++) {
      let a = Math.floor(x + j * 76),
        y = 373
      box(a, y + 4, 75, 18, d)
      box(a + 2, y, 69, 2, '#4b4159')
      box(a + 9, y - 2, 13, 2, d)
      box(a + 4, y - 1, 62, 1, '#977783')
      box(a, y + 2, 73, 19, red)
      box(a, y + 4, 73, 11, '#ffce96')
      box(a, y + 16, 73, 1, '#ffbc80')
      for (let b = 4; b < 70; b += 8) {
        box(a + b, y + 5, 7, 8, d)
        box(a + b + 1, y + 6, 5, 6, (j + b) % 5 ? '#ffdc88' : '#865a54')
        if ((j + b) % 3 === 0) box(a + b + 2, y + 9, 2, 3, d)
      }
      for (let b of [11, 54]) {
        box(a + b, y + 3, 9, 17, red)
        box(a + b + 1, y + 5, 7, 8, d)
        box(a + b + 2, y + 6, 5, 6, '#ffa961')
        box(a + b + 4, y + 5, 1, 14, d)
      }
      box(a + 3, 394, 66, 2, d)
      box(a + 8, 396, 9, 2, d)
      box(a + 54, 396, 9, 2, d)
      if (j % 2) {
        line(a + 29, 372, a + 37, 364, d)
        line(a + 45, 372, a + 37, 364, d)
        box(a + 32, 364, 11, 1, d)
      }
    }
    box(x, 388, 3, 3, '#ffffcb')
    glow(x, 389, 22, '#ffad4577')
  }
  function draw() {
    ctx.drawImage(back, 0, 0)
    if (scene === 3) {
      glow(W * 0.79, 188, 9, '#ff6370a0')
      box(W * 0.79, 187, 2, 2, Math.cos(t * 3) > 0 ? '#ffdecf' : '#fa6573')
    }
    if (scene === 2)
      for (let i = 0; i < 7; i++) {
        let x = ((W * 0.12 + i * 17 + t * 6) % (W + 24)) - 12,
          y = 176 + Math.sin(i * 32) * 15 + Math.sin(t * 0.6 + i) * 6
        let flap = 2.4 * Math.sin(t * 3 + i)
        for (let d of [-1, 1]) {
          line(x, y, x + d * 3, y - 2 + flap, '#224568')
          line(x + d * 3, y - 2 + flap, x + d * 6, y - 1 + flap, '#224568')
        }
      }
    if (scene === 1) {
      for (let j = 0; j < 2; j++) {
        ctx.beginPath()
        ctx.moveTo(0, 0)
        for (let x = 0; x <= W + 4; x += 4)
          ctx.lineTo(
            x,
            88 +
              55 * Math.sin(x * 0.009 + t * 0.15 + j * 0.84) +
              17 * Math.cos(x * 0.017 - t * 0.13) +
              24 * j,
          )
        ctx.lineTo(W, 0)
        ctx.closePath()
        let g = ctx.createLinearGradient(0, 10, 0, 170)
        g.addColorStop(0, '#74fdd800')
        g.addColorStop(0.6, j ? '#8e81fc24' : '#44ffb82c')
        g.addColorStop(1, '#3bf8d40c')
        ctx.fillStyle = g
        ctx.fill()
      }
    }

    for (let [x, y] of stars) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.8 + x)
      box(x - 1, y, 3, 1, '#fffbd9')
      box(x, y - 1, 1, 3, '#fffbd9')
    }
    ctx.globalAlpha = 1
    if (scene !== 2 && scene !== 3 && t % 16 < 1.4 && !still) {
      let u = t % 16
      for (let i = 0; i < 38; i++) {
        ctx.globalAlpha = Math.sin(u * 2.24) * (1 - i / 38)
        box(W * 0.39 - u * 92 + i, 22 + u * 48 - i * 0.52, 2, 1, '#fffbd9')
      }
    }
    ctx.globalAlpha = 1
    for (let [x, a] of lights) {
      ctx.globalAlpha = 0.35 + 0.26 * Math.sin(t * 2 + a)
      box(x + Math.sin(t + a) * 2, 339 + a, 3, 1, p[11])
      box(x, 339 + a * 0.3, 2, 1, p[11])
    }
    ctx.globalAlpha = 1
    train(still ? W * 0.38 : W + 20 - ((t * 8 + W * 0.62 + 20) % (W + 340)))
    ctx.drawImage(front, 0, 0)
    for (let i = 0; i < 70; i++) {
      let x = (i * 149 + t * 4) % W,
        y = 391 + Math.sin(i * 78) * 82 + Math.cos(i + t * 0.6) * 8
      if (weather === 2 || (!weather && scene === 1)) {
        y = (i * 37 + t * 14) % H
        box(x, y, 1.5, 1.5, '#ffffffaa')
      } else if (scene === 0 && weather !== 1) {
        ctx.globalAlpha = 0.48 + 0.45 * Math.sin(i + t)
        glow(x, y, 5, '#ffb63670')
        box(x, y, 1.5, 1.5, '#ffdc6d')
        ctx.globalAlpha = 1
      }
    }
    if (weather === 1 || (!weather && scene === 3))
      for (let i = 0; i < W * 0.6; i++) {
        let x = (i * 173 - ((t * 57) % W) + W) % W,
          y = (i * 103 + t * 316) % 500
        line(x, y, x - 1, y + 6, '#e2eaff44')
      }
  }
  function loop(now) {
    if (now - last > 40) {
      if (!still && !document.hidden) {
        t += Math.min(0.1, (now - last) / 1000)
        draw()
      }
      last = now
    }
    requestAnimationFrame(loop)
  }
  build()
  requestAnimationFrame(loop)
  addEventListener('resize', build)
  return (s, m, w) => {
    scene = s
    still = m
    weather = w
    build()
  }
}
