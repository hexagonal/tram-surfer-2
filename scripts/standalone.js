import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const read = name => readFileSync(join('dist', name), 'utf8')
function embed(name, mime) {
  const data = readFileSync(join('dist', name)).toString('base64')
  return 'data:' + mime + ';base64,' + data
}

// Vite emits one module and one stylesheet. Fail if the entry points
// change so an incomplete offline game never passes the build.
const page = read('index.html')
const [script, js] = page.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/) ?? []
const [style, css] = page.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/) ?? []
assert.ok(js && css, 'Expected a Vite module and stylesheet')
const styles = read(css).replace(/url\(["']?([^"')]+\.(woff2?))["']?\)/g,
  (_, file, format) => 'url(' + embed(join(dirname(css), file), 'font/' + format) + ')')
assert.doesNotMatch(styles, /url\((?!data:)/, 'Unbundled stylesheet asset')
const html = page
  .replace(style, () => '<style>' + styles + '</style>')
  .replaceAll('./title.webp', embed('title.webp', 'image/webp'))
  .replace(script, '')
assert.doesNotMatch(html, /(?:src|href)="(?!data:|#)/, 'Unbundled page asset')

// Keep the full copyright and license text in the single-file distribution.
const license = file => read(file).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const module = read(js).replaceAll(/<\/script/gi, '<\\/script')
const output = html.replace('</body>', () =>
  '<pre hidden id="game-license">' + license('LICENSE') + '</pre>\n' +
  '<pre hidden id="font-licenses">' + license('FONT-LICENSES.txt') + '</pre>\n' +
  '<script type="module">' + module + '</script>\n</body>')

mkdirSync('offline', {recursive: true})
writeFileSync('offline/Tram-Surfer-2.html', output)
console.log('Built offline/Tram-Surfer-2.html')
