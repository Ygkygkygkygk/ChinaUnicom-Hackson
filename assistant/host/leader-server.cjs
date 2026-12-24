'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {Readable}=require('node:stream')
const {pipeline}=require('node:stream/promises')

const mapOrigin='https://tiles.openfreemap.org'
const mapResources=/^\/(?:styles\/(?:liberty|positron)$|planet(?:\/|$)|fonts\/|sprites\/|natural_earth\/)/
const mime={'.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.txt':'text/plain; charset=utf-8'}

async function serveMap(pathname,res){
  const upstream=new URL(mapOrigin)
  upstream.pathname=pathname.slice('/map'.length)
  if(!mapResources.test(upstream.pathname)){
    res.writeHead(404).end('Not found')
    return
  }
  const client=new AbortController()
  res.on('close',()=>client.abort())
  try{
    const source=await fetch(upstream,{redirect:'error',signal:AbortSignal.any([client.signal,AbortSignal.timeout(12000)])})
    if(!source.ok){
      res.writeHead(source.status).end('Map resource unavailable')
      await source.body?.cancel()
      return
    }
    res.setHeader('Content-Type',source.headers.get('content-type')||'application/octet-stream')
    res.setHeader('Cache-Control',source.headers.get('cache-control')||'public, max-age=300')
    await pipeline(Readable.fromWeb(source.body),res)
  }catch{
    if(res.destroyed)return
    if(res.headersSent)res.destroy()
    else res.writeHead(502).end('OpenFreeMap unavailable')
  }
}

const port=Number(process.env.PORT||4190)
const assistantPort=Number(process.env.ASSISTANT_PORT||4186)
async function serveCustomers(req,res){
  function send(status,body){
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body)
  }
  if(req.method!=='GET')return send(405,'{"error":"method"}')
  if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host)||req.headers['sec-fetch-site']==='cross-site')return send(403,'{"error":"origin"}')
  try{
    const source=await fetch(`http://127.0.0.1:${assistantPort}/api/customers`,{redirect:'error',signal:AbortSignal.timeout(4000)})
    if(!source.ok)throw Error('Customer host unavailable')
    send(200,await source.text())
  }catch{
    send(503,'{"error":"customers unavailable"}')
  }
}
http.createServer((req,res)=>{
  const pathname=(req.url||'/').split('?')[0]
  if(pathname==='/api/customers')return serveCustomers(req,res)
  if(req.method==='GET'&&pathname.startsWith('/map/'))return serveMap(pathname,res)
  let relative
  try{relative=decodeURIComponent(pathname).replace(/^\/+/, '')}catch{
    res.writeHead(400).end('Invalid path')
    return
  }
  const file=path.resolve(__dirname,relative||'联宝领导端.html')
  if(relative.includes('\0')||!file.startsWith(__dirname+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404).end('Not found')
    return
  }
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
  fs.createReadStream(file).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('联宝领导端 http://127.0.0.1:'+port+'/'))
