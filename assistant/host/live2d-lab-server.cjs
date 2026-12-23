'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../../output/客户经理助手-H5/live2d-lab')
const port=Number(process.env.LIVE2D_PORT||4192)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.moc3':'application/octet-stream'}
const server=http.createServer((request,response)=>{
  const requestPath=decodeURIComponent(request.url.split('?')[0])
  const relative=requestPath==='/'?'/index.html':requestPath
  const file=path.resolve(root,'.'+relative)
  if(!file.startsWith(root+path.sep))return response.writeHead(403).end()
  fs.stat(file,(error,stat)=>{
    if(error||!stat.isFile())return response.writeHead(404).end('Not found')
    response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    fs.createReadStream(file).pipe(response)
  })
})
server.listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}/`))
