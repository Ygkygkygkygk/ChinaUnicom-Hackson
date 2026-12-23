'use strict'
const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const root=path.resolve(__dirname,'../..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const exists=file=>fs.existsSync(path.join(root,file))
const fail=[]
const manifest=JSON.parse(read('assistant/dune.manifest.json'))
const required=[
  'assistant/renderer/entrypoints/h5/shell.html',
  'assistant/renderer/entrypoints/h5/style.css',
  'assistant/renderer/client/app.js',
  'assistant/renderer/features/conversation/chat.js',
  'assistant/renderer/features/assets/assets.js',
  'assistant/renderer/features/product-catalog/catalog.js',
  'assistant/shared/catalog/prices.js',
  'assistant/shared/catalog/catalog.cjs',
  'assistant/shared/contracts/host-api.json',
  'assistant/host/server.cjs',
]
for(const file of required)if(!exists(file))fail.push('缺少 '+file)
for(const feature of manifest.features){
  const file=path.join('assistant',feature.path,'feature.json')
  if(!exists(file))fail.push('功能没有清单 '+file)
}
const rendererFiles=[]
function walk(dir){
  for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
    const rel=path.join(dir,entry.name)
    if(entry.isDirectory())walk(rel)
    else if(/\.(js|html)$/.test(entry.name))rendererFiles.push(rel)
  }
}
walk('assistant/renderer')
for(const file of rendererFiles){
  const text=read(file)
  if(/require\(|from ['"]node:|from ['"]fs['"]|from ['"]http['"]|fetch\(['"]https?:/.test(text))fail.push('Renderer 越过 Host 边界 '+file)
}
const featureFiles=manifest.features.map(x=>path.join('assistant',x.path))
for(const file of rendererFiles.filter(x=>x.includes('/features/'))){
  const text=read(file)
  for(const other of featureFiles){
    if(file.startsWith(other))continue
    const otherName=other.split(path.sep).at(-1)
    const escaped=otherName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
    if(new RegExp(`(?:from\\s+|require\\(\\s*|import\\s+)['\"][^'\"]*${escaped}(?:/|\\.js)(?:['\"]|/)`).test(text))fail.push('Feature 之间出现直接依赖 '+file+' -> '+other)
  }
}
const baseline=JSON.parse(read('assistant/checks/baseline.json'))
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')
const actual={indexHtml:hash('index.html'),h5Html:hash('output/客户经理助手-H5/客户经理助手.html')}
for(const key of Object.keys(baseline))if(actual[key]!==baseline[key])fail.push('交付基线变化 '+key+' '+actual[key])
if(fail.length){console.error(fail.map(x=>'✗ '+x).join('\n'));process.exit(1)}
console.log('架构检查通过')
console.log('入口 '+manifest.entrypoints[0].path)
console.log('功能 '+manifest.features.map(x=>x.name).join('、'))
console.log('Host '+manifest.host.entry)
console.log('交付基线 '+actual.h5Html)
