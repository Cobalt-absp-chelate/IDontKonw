import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' },
)
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('dialog', (d) => d.accept())
  const click = (a) =>
    p
      .locator('[data-a="' + a + '"]:visible')
      .last()
      .click()
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('evening-express-v1')))
  const close = () => click('close')
  const download = async (k) => {
    const [d] = await Promise.all([p.waitForEvent('download'), click(k)])
    const b = await fs.readFile(await d.path())
    assert.ok(b.length > 10)
    return b
  }
  await p.goto(new URL('dist/index.html', import.meta.url).href)
  if (await p.locator('[data-a=pocket]').count()) {
    await click('pocket')
    await p.waitForTimeout(600)
    const status = await p.evaluate(
      () =>
        window.documentPictureInPicture.window?.document.querySelector('b')
          ?.textContent,
    )
    console.log('Pocket', status)
    assert.equal(status, '25:00')
    await click('pocket')
  }
  await click('dice')
  await click('deck-复盘')
  await click('idea-note')
  assert.match(await p.inputValue('#note'), /[？。]/)
  await close()
  await click('tasks')
  await p.fill('#newtask', '整理 <书桌> & 笔记')
  await p.press('#newtask', 'Enter')
  await close()
  assert.match(await p.innerText('#target'), /整理/)
  await click('notes')
  await p.fill('#note', '今天的想法 <script>')
  assert.match((await download('md')).toString(), /想法/)
  await close()
  await click('settings')
  await p.locator('.num input').first().fill('1')
  await click('duration')
  assert.equal(await p.textContent('#time'), '01:00')
  await click('start')
  await p.waitForTimeout(1150)
  await click('start')
  let paused = await read()
  assert.ok(paused.left < 60 && paused.left > 50 && !paused.end)
  await p.reload()
  assert.equal(await p.textContent('#time'), '00:' + paused.left)
  await click('start')
  let running = await read()
  await p.reload()
  assert.equal((await read()).end, running.end)
  await p.evaluate(() => {
    let key = 'evening-express-v1',
      s = JSON.parse(localStorage.getItem(key))
    s.end = Date.now() - 200
    localStorage.setItem(key, JSON.stringify(s))
  })
  await p.reload()
  await p.waitForSelector('.ticket')
  assert.equal((await read()).log.length, 1)
  assert.equal((await download('postcard')).readUInt32BE(0), 0x89504e47)
  await close()
  await p.reload()
  assert.equal((await read()).log.length, 1)
  await click('stats')
  assert.match((await download('csv')).toString(), /书桌/)
  await close()
  console.log('PASS timer, reload, completed session, journal, PNG & CSV')
  await click('settings')
  const backup = await download('export')
  await close()
  for (let n of [1, 2, 3, 0]) {
    await click('scene')
    await click('weather-' + n)
    await click('line-' + n)
    assert.equal((await read()).scene, n)
  }
  await click('tasks')
  await p.locator('#newtask').evaluate((el) => {
    const data = new DataTransfer()
    data.setData('text/plain', '- alpha\n- beta')
    el.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    )
  })
  assert.equal((await read()).tasks.length, 3)
  await close()
  await click('scene')
  assert.ok((await download('photo')).length > 1000)
  await close()
  await click('dice')
  await p.fill('#options', '测试')
  await click('roll')
  assert.equal(await p.textContent('#result'), '测试')
  await close()
  await click('breathe')
  await click('breath')
  await p.waitForTimeout(400)
  assert.match(await p.innerText('#cue'), /吸气/)
  await close()
  await click('sound')
  await click('preset-1')
  await p.selectOption('#sleep', '5')
  const wav = Buffer.alloc(16044)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(8000, 24)
  wav.writeUInt32LE(16000, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(16000, 40)
  await p.setInputFiles('#songs', {
    name: 'tone.wav',
    mimeType: 'audio/wav',
    buffer: wav,
  })
  assert.match(await p.innerText('#song'), /tone.wav/)
  await click('skip')
  await click('clear')
  await p.evaluate(() => {
    const now = Date.now()
    Date.now = () => now + 301000
  })
  await p.waitForSelector('#mute[aria-label="播放环境音"]')
  await close()
  await click('settings')
  await p.setInputFiles('#backup', {
    name: 'restore.json',
    mimeType: 'application/json',
    buffer: backup,
  })
  await p.waitForSelector('dialog', { state: 'hidden' })
  assert.deepEqual((await read()).notes, JSON.parse(backup).notes)
  console.log(
    'PASS scenes, breathing, drawing lots, radio, sleep timer & restore',
  )
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [1024, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    for (const id of [
      '#time',
      '#dock',
      '#start',
      '#today',
      '#route',
      '#audio',
    ]) {
      let r = await p.locator(id).boundingBox()
      if (r)
        assert.ok(
          r.x >= -1 &&
            r.x + r.width <= width + 1 &&
            r.y >= 0 &&
            r.y + r.height <= height + 1,
          id + ' ' + width,
        )
    }
    for (const k of [
      'scene',
      'notes',
      'tasks',
      'dice',
      'sound',
      'breathe',
      'tickets',
      'settings',
      'stats',
    ]) {
      await click(k)
      assert.ok(
        await p
          .locator('#panel')
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
        k + ' overflow at ' + width,
      )
      await close()
    }
    console.log('PASS layout', width, height)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
