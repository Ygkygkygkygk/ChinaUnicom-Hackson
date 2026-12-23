'use strict'
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../..')
const source=path.join(root,'assistant/renderer')
const output=path.join(root,'output/客户经理助手-H5/live2d-lab')
const copy=(from,to)=>{fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to)}
function build(){
  fs.mkdirSync(output,{recursive:true})
  copy(path.join(source,'entrypoints/h5/live2d-lab.html'),path.join(output,'index.html'))
  copy(path.join(source,'entrypoints/h5/live2d-lab.css'),path.join(output,'live2d-lab.css'))
  copy(path.join(source,'features/live2d-mascot/live2d.js'),path.join(output,'live2d.js'))
  copy(path.join(source,'features/live2d-mascot/vendor/l2d-widget.min.js'),path.join(output,'vendor/l2d-widget.min.js'))
  copy(path.join(source,'features/live2d-mascot/vendor/l2d-widget.LICENSE'),path.join(output,'vendor/l2d-widget.LICENSE'))
  copy(path.join(source,'features/live2d-mascot/vendor/l2d-widget.package.json'),path.join(output,'vendor/l2d-widget.package.json'))
  const modelRoot=path.join(source,'features/live2d-mascot/vendor/mao')
  const outModel=path.join(output,'model')
  const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const from=path.join(dir,entry.name);const rel=path.relative(modelRoot,from);const to=path.join(outModel,rel);entry.isDirectory()?walk(from):copy(from,to)}}
  walk(modelRoot)
  return {output,model:'Mao',runtime:'l2d-widget 0.1.2'}
}
if(require.main===module)console.log(JSON.stringify(build()))
module.exports={build}
