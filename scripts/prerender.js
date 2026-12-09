// fills dist/index.html with the server rendered page so crawlers and link previews see the content
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const { prerender } = await import(pathToFileURL('dist-ssr/entry-server.js').href)
const { head, body } = prerender()
const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
if (!html.includes('<div id="app"></div>')) throw new Error('app root not found')
writeFileSync(file, html.replace('</head>', `${head}</head>`).replace('<div id="app"></div>', `<div id="app">${body}</div>`))
rmSync('dist-ssr', { recursive: true, force: true })
