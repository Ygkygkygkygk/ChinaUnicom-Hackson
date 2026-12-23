'use strict'
const fs=require('node:fs')
const path=require('node:path')
const projectRoot=path.resolve(__dirname,'../..')
const outputRoot=path.join(projectRoot,'output/联宝领导端')
const read=p=>fs.readFileSync(path.join(projectRoot,p),'utf8')
const copyDir=(source,target)=>{
  fs.mkdirSync(target,{recursive:true})
  for(const entry of fs.readdirSync(source,{withFileTypes:true})){
    const from=path.join(source,entry.name),to=path.join(target,entry.name)
    if(entry.isDirectory())copyDir(from,to)
    else fs.copyFileSync(from,to)
  }
}
function build(){
  const html=read('assistant/renderer/entrypoints/leader/shell.html')
    .replace('/*STYLE*/',()=>['style.css','grid-map.css'].map(file=>read('assistant/renderer/entrypoints/leader/'+file)).join('\n'))
    .replace('/*APP*/',()=>[
      read('assistant/shared/leadership/leader-data.js'),
      read('assistant/renderer/features/leadership-dashboard/grid-map.js'),
      read('assistant/renderer/features/leadership-dashboard/dashboard.js'),
      read('assistant/renderer/client/leader-map.js'),
      read('assistant/renderer/client/leader-app.js')
    ].join('\n;\n'))
  fs.mkdirSync(outputRoot,{recursive:true})
  fs.writeFileSync(path.join(outputRoot,'联宝领导端.html'),html)
  copyDir(path.join(projectRoot,'assistant/renderer/entrypoints/leader/assets'),path.join(outputRoot,'assets'))
  fs.writeFileSync(path.join(outputRoot,'server.cjs'),`'use strict'\nconst http=require('node:http')\nconst fs=require('node:fs')\nconst path=require('node:path')\nconst root=__dirname\nconst mime={'.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'}\nconst safePath=url=>{const decoded=decodeURIComponent((url||'/').split('?')[0]);const relative=decoded==='/'?'联宝领导端.html':decoded.replace(/^\\/+/, '');const file=path.resolve(root,relative);return file.startsWith(root+path.sep)?file:null}\nconst port=Number(process.env.PORT||4190)\nhttp.createServer((req,res)=>{const file=safePath(req.url);if(!file||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res)}).listen(port,'127.0.0.1',()=>console.log('联宝领导端 http://127.0.0.1:'+port+'/'))\n`)
  return {htmlBytes:Buffer.byteLength(html),output:outputRoot}
}
if(require.main===module)console.log(JSON.stringify(build()))
module.exports={build}
