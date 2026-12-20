import http from 'node:http'
import fs from 'node:fs'
const app=fs.readFileSync('dist/FogBell.html')
http.createServer((req,res)=>{
  if(req.url!=='/') return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(app)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
