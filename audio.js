export const names = ['铁轨轻响', '窗外细雨', '潮汐', '壁炉', '虫鸣', '八音盒']
let ac,
  bus,
  channels = [],
  beat = 0
function tone(dest, f, d, v, when = 0) {
  const s = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + when
  s.frequency.value = f
  s.connect(g).connect(dest)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(v, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  s.start(t)
  s.stop(t + d + 0.02)
}
export function init() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume()
    return
  }
  ac = new AudioContext()
  bus = ac.createGain()
  bus.gain.value = 0
  bus.connect(ac.destination)
  let buffer = ac.createBuffer(2, ac.sampleRate * 9, ac.sampleRate)
  for (let c = 0; c < 2; c++) {
    let data = buffer.getChannelData(c)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  for (let i = 0; i < 6; i++) {
    let g = ac.createGain()
    g.gain.value = 0
    g.connect(bus)
    channels.push(g)
    if (i > 3) continue
    let s = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      amp = ac.createGain()
    s.buffer = buffer
    s.loop = true
    s.connect(filter).connect(amp).connect(g)
    filter.type = 'lowpass'
    filter.frequency.value = [135, 3600, 720, 410][i]
    amp.gain.value = [1.8, 0.26, 0.65, 0.52][i]
    s.start(0, i * 1.8)
    if (i === 2) {
      let l = ac.createOscillator(),
        m = ac.createGain()
      l.frequency.value = 0.103
      m.gain.value = 0.48
      l.connect(m).connect(amp.gain)
      l.start()
    }
  }
  setInterval(() => {
    if (bus.gain.value < 0.001) return
    if (channels[0].gain.value > 0.001 && beat % 6 === 0)
      for (let d of [0, 0.135]) {
        tone(channels[0], 81, 0.16, 0.19, d)
        tone(channels[0], 182, 0.056, 0.045, d)
      }
    if (channels[3].gain.value > 0.001 && Math.random() < 0.43)
      tone(
        channels[3],
        300 + Math.random() * 1100,
        0.022,
        0.065 * Math.random(),
      )
    if (channels[4].gain.value > 0.001 && beat % 17 === 0)
      for (let i = 0; i < 4; i++)
        tone(channels[4], 3210 + i * 7, 0.088, 0.021, i * 0.103)
    if (channels[5].gain.value > 0.001 && beat % 8 === 0) {
      let f =
        220 *
        2 **
          ([0, 7, 14, 19, 16, 7, 12, 4, -3, 4, 12, 16, 14, 9, 7, 4][
            (beat / 8) % 16
          ] /
            12)
      tone(channels[5], f, 3.8, 0.16)
      tone(channels[5], f * 2.003, 1.3, 0.034)
    }
    beat++
  }, 120)
}
export function mix(levels, on, master) {
  if (on) init()
  if (!ac) return
  bus.gain.setTargetAtTime(on ? master / 100 : 0, ac.currentTime, 0.09)
  levels.forEach((v, i) =>
    channels[i].gain.setTargetAtTime(v / 100, ac.currentTime, 0.075),
  )
}
export function bell() {
  if (ac)
    [523, 659, 784, 1046].forEach((v, i) =>
      tone(ac.destination, v, 1.8, 0.085, i * 0.19),
    )
}
