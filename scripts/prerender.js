// fills dist/index.html with the server rendered page so crawlers and link previews see the content
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const { prerender } = await import(pathToFileURL('dist-ssr/entry-server.js').href)
const { head, body } = prerender()
const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
if (!html.includes('<div id="app"></div>')) throw new Error('app root not found')
// fonts are found late (css, then the canvases), so the ones the hero shows are fetched with the html; mono only appears further down
const fonts = readdirSync('dist/assets').filter((f) => /^(icons|ibm-plex-sans-latin-(400|600)-normal)-.*\.woff2$/.test(f))
const preload = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`).join('')
writeFileSync(file, html.replace('</head>', `${preload}${head}</head>`).replace('<div id="app"></div>', `<div id="app">${body}</div>`))
rmSync('dist-ssr', { recursive: true, force: true })
