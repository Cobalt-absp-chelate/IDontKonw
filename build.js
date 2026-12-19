import { build } from 'esbuild'
import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs'
const str = (f) => read(f, 'utf8')
const js = (
  await build({
    entryPoints: ['app.js'],
    bundle: true,
    minify: true,
    write: false,
  })
).outputFiles[0].text
const font = read(
  'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
).toString('base64')
mkdirSync('dist', { recursive: true })
const licenses = ['lucide/LICENSE', '@fontsource-variable/outfit/LICENSE']
  .map((f) => str('node_modules/' + f))
  .join('\n')
writeFileSync(
  'dist/index.html',
  str('index.html')
    .replace('/*style*/', () => str('style.css').replace('FONTDATA', font))
    .replace('/*app*/', () => js.replaceAll('</script', '<\\/script')) +
    '<!--' +
    licenses.replaceAll('--', '—') +
    '-->',
)
