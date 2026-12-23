'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {readProducts}=require('./h5.cjs')
const projectRoot=path.resolve(__dirname,'../..')
const outputRoot=path.join(projectRoot,'output/联宝领导端')
const read=p=>fs.readFileSync(path.join(projectRoot,p),'utf8')
function build(){
  const maplibre=path.dirname(require.resolve('maplibre-gl'))
  const products=Object.values(readProducts()).map(({id,name,words,reason,check})=>({id,name,words,reason,check}))
  const html=read('assistant/renderer/entrypoints/leader/shell.html')
    .replace('/*STYLE*/',()=>['style.css','grid-map.css'].map(file=>read('assistant/renderer/entrypoints/leader/'+file)).join('\n'))
    .replace('/*APP*/',()=>[
      read('assistant/shared/catalog/matching.js'),
      read('assistant/shared/customers/filters.js'),
      read('assistant/shared/customers/recommendations.js'),
      'const leaderCustomerProducts='+JSON.stringify(products).replace(/</g,'\\u003c'),
      read('assistant/shared/leadership/leader-data.js'),
      'globalThis.LEADER_WORKBENCH_DATA='+JSON.stringify(JSON.parse(read('assistant/shared/leadership/workbench-data.json'))).replace(/</g,'\\u003c'),
      read('assistant/renderer/features/leadership-dashboard/grid-map.js'),
      read('assistant/renderer/features/leadership-dashboard/workbench.js'),
      read('assistant/renderer/features/leadership-dashboard/customers.js'),
      read('assistant/renderer/features/leadership-dashboard/dashboard.js'),
      read('assistant/renderer/client/leader-map.js'),
      read('assistant/renderer/client/leader-app.js')
    ].join('\n;\n'))
  const assets=path.join(outputRoot,'assets')
  fs.mkdirSync(assets,{recursive:true})
  fs.writeFileSync(path.join(outputRoot,'联宝领导端.html'),html)
  for(const file of ['maplibre-gl.js','maplibre-gl.css','LICENSE.txt']){
    fs.copyFileSync(path.join(maplibre,file),path.join(assets,file))
  }
  fs.copyFileSync(path.join(projectRoot,'assistant/renderer/entrypoints/h5/linbao-logo.svg'),path.join(assets,'linbao-logo.svg'))
  fs.copyFileSync(path.join(projectRoot,'assistant/host/leader-server.cjs'),path.join(outputRoot,'server.cjs'))
  return {htmlBytes:Buffer.byteLength(html),output:outputRoot}
}
if(require.main===module)console.log(JSON.stringify(build()))
module.exports={build}
