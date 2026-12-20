import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const read=name=>readFileSync(name,'utf8')
const b64=name=>readFileSync(name).toString('base64')
const cedar='node_modules/@cedar-policy/cedar-wasm/web/cedar_wasm'
const font='node_modules/@fontsource-variable/manrope/'
const wasm=gzipSync(readFileSync(cedar+'_bg.wasm'),{level:9}).toString('base64')
const boot=`
const cedar=await import('data:text/javascript;base64,${b64(cedar+'.js')}')
const raw=Uint8Array.from(atob('${wasm}'), c=>c.charCodeAt(0))
const bytes=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
await cedar.default({module_or_path:bytes})
`
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#10273e">
<title>FogBell • Station pickups</title>
<style>@font-face{font-family:Manrope;font-weight:200 800;src:url(data:font/woff2;base64,${b64(font+'files/manrope-latin-wght-normal.woff2')})}
${read('style.css')}</style></head>
<body><main id="app">Starting FogBell… Open in a recent Chrome, Edge, Firefox or Safari browser.</main>
<dialog id="modal" aria-labelledby="dialogTitle"></dialog><div role="status" id="notice"></div>
<template id="credits">AWS open-source Cedar WebAssembly 4.16.0 • https://github.com/cedar-policy/cedar
${read('Apache-2.0.txt')}
${read('QR-LICENSE.txt')}
${read(font+'LICENSE')}</template>
<script type="module">
${read('node_modules/qrcode-generator/qrcode.js')}
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']
${boot}
${read('planner.js')}
${read('scene.js')}
${read('app.js')}
</script></body></html>`
mkdirSync('dist',{recursive:true})
writeFileSync('dist/FogBell.html',html)
console.log('Open dist/FogBell.html in your browser')
