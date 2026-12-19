import { chromium } from 'playwright-core'
import fs from 'node:fs/promises'
const b = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' },
)
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
  p.on('pageerror', console.error)
  await p.goto(new URL('dist/index.html', import.meta.url).href)
  await fs.mkdir('docs', { recursive: true })
  await p.waitForTimeout(1200)
  await p.screenshot({ path: 'docs/cover.png' })
  if (await p.locator('[data-a=pocket]').count()) {
    await p.click('[data-a=pocket]')
    await p.waitForTimeout(700)
    console.log(
      'Pocket window',
      await p.evaluate(
        () => window.documentPictureInPicture.window?.document.body.innerText,
      ),
    )
    await p.click('[data-a=pocket]')
  }
  for (let i of [1, 2, 3]) {
    await p.click('[data-a=scene]')
    await p.click('[data-a=line-' + i + ']')
    await p.waitForTimeout(750)
    await p.screenshot({ path: 'docs/route-' + i + '.png' })
  }
} finally {
  await b.close()
}
