import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'

copyFileSync('LICENSE', 'dist/LICENSE')

const fonts = ['barlow', 'barlow-condensed']
const licenses = fonts.map(font => {
  const name = '@fontsource/' + font
  return name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8')
})

writeFileSync('dist/FONT-LICENSES.txt', licenses.join('\n\n'))
