'use strict'
const fs=require('node:fs')
const path=require('node:path')

const projectRoot=path.resolve(__dirname,'../..')
const assistantRoot=path.join(projectRoot,'assistant')
const rendererRoot=path.join(assistantRoot,'renderer')
const outputRoot=path.join(projectRoot,'output/客户经理助手-H5')
const sharedCatalogRoot=path.join(projectRoot,'assistant/shared/catalog')
const read=relative=>fs.readFileSync(path.join(relative.startsWith('shared/')?assistantRoot:rendererRoot,relative),'utf8')
const logo=fs.readFileSync(path.join(rendererRoot,'entrypoints/h5/linbao-logo.svg'),'utf8').trim()
const sourceOrder=[
  'shared/catalog/prices.js',
  'shared/catalog/matching.js',
  'shared/customers/filters.js',
  'shared/customers/recommendations.js',
  'features/product-catalog/catalog.js',
  'features/assets/assets.js',
  'features/conversation/attachments.js',
  'features/conversation/voice.js',
  'features/conversation/chat.js',
  'client/customer-sync.js',
  'client/app.js',
]

const readProducts=()=>new Function(read('features/product-catalog/catalog.js')+'\nreturn products')()

function build(){
  const seed=JSON.stringify(JSON.parse(read('shared/customers/seed.json'))).replace(/</g,'\\u003c')
  const code=['const customerSeed='+seed,...sourceOrder.map(read)].join('\n')
  new Function(code)
  const shell=read('entrypoints/h5/shell.html')
  const style=read('entrypoints/h5/style.css')
  const html=shell.replace('/*STYLE*/',()=>style).replace('/*LOGO*/',()=>JSON.stringify(logo)).replace('/*APP*/',()=>code)
  fs.mkdirSync(outputRoot,{recursive:true})
  fs.writeFileSync(path.join(outputRoot,'客户经理助手.html'),html)
  fs.writeFileSync(path.join(projectRoot,'index.html'),html)
  const products=readProducts()
  const catalog='module.exports='+JSON.stringify(products,null,2)+'\n'
  fs.writeFileSync(path.join(sharedCatalogRoot,'catalog.cjs'),catalog)
  fs.writeFileSync(path.join(outputRoot,'catalog.cjs'),catalog)
  fs.copyFileSync(path.join(projectRoot,'assistant/host/server.cjs'),path.join(outputRoot,'server.cjs'))
  fs.copyFileSync(path.join(assistantRoot,'host/customers.cjs'),path.join(outputRoot,'customers.cjs'))
  fs.copyFileSync(path.join(assistantRoot,'shared/customers/seed.json'),path.join(outputRoot,'customers-seed.json'))
  return {htmlBytes:Buffer.byteLength(html),sourceOrder}
}

if(require.main===module)console.log(JSON.stringify(build()))
module.exports={build,readProducts}
