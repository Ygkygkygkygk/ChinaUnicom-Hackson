const {chromium}=require('playwright')
const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const net=require('node:net')
const os=require('node:os')
const path=require('node:path')

const servers=[]
const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'linbao-customers-'))
let browser,managerUrl,leaderUrl

async function start(script,env={}){
 const socket=net.createServer().listen(0,'127.0.0.1')
 await once(socket,'listening')
 const {port}=socket.address()
 await new Promise(resolve=>socket.close(resolve))
 const url=`http://127.0.0.1:${port}/`
 const child=spawn(process.execPath,[script],{env:{...process.env,PORT:String(port),...env},stdio:['ignore','pipe','inherit']})
 servers.push(child)
 await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(new Error(`${script} did not start`)),5000)
   child.once('error',reject)
   child.once('exit',code=>{clearTimeout(timer);reject(new Error(`${script} exited: ${code}`))})
   let output=''
   child.stdout.on('data',chunk=>{
     output+=chunk
     if(output.includes(url)){clearTimeout(timer);resolve()}
   })
 })
 return url
}

before(async()=>{
 managerUrl=await start('assistant/server.cjs',{ASSISTANT_OFFLINE:'1',ASSISTANT_CUSTOMERS_FILE:path.join(dataDir,'customers.json')})
 leaderUrl=await start('output/联宝领导端/server.cjs',{ASSISTANT_PORT:new URL(managerUrl).port})
 browser=await chromium.launch({headless:true,timeout:20000,executablePath:process.env.CHROME_BIN||fs.globSync(process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell').sort().at(-1)})
})
after(async()=>{
 await browser?.close()
 await Promise.all(servers.filter(child=>child.exitCode===null).map(async child=>{
   const exited=once(child,'exit')
   child.kill()
   await exited
 }))
 fs.rmSync(dataDir,{recursive:true,force:true})
})

const button=(page,name)=>page.getByRole('button',{name,exact:true})

test('两端共用原有四个客户和新增的十四个模拟客户',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:1440,height:900}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(manager,'客户').click()
 await button(leader,'客户数据').click()
 const table=leader.getByRole('table',{name:'客户资料清单'})
 await table.getByText('启禾智造设备公司',{exact:true}).waitFor({timeout:3000})
 assert.equal(await table.getByRole('row').count(),19)
 for(const name of ['巩义市某街道办','巩义某机械制造公司','巩义市某中学','郑州某连锁商贸公司']){
   await table.getByText(name,{exact:true}).waitFor()
 }
 await manager.getByText('18 位客户',{exact:true}).waitFor()
 await manager.getByText('启禾智造设备公司',{exact:true}).waitFor()
})

test('客户经理端与领导端可同时按地区和责任客户经理筛选',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:1440,height:900}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(manager,'客户').click()
 await button(leader,'客户数据').click()
 for(const page of [manager,leader]){
   await page.getByRole('combobox',{name:'地区',exact:true}).selectOption({label:'巩义市'},{timeout:2500})
   await page.getByRole('combobox',{name:'责任客户经理',exact:true}).selectOption({label:'梁津玮'})
   await page.getByText('启禾智造设备公司',{exact:true}).waitFor()
   await page.getByText('巩义某机械制造公司',{exact:true}).waitFor()
   assert.equal(await page.getByText('巩义市某中学',{exact:true}).count(),0)
   assert.equal(await page.getByText('月泉食品加工公司',{exact:true}).count(),0)
 }
 assert.equal(await leader.getByRole('table',{name:'客户资料清单'}).getByRole('row').count(),3)
 await manager.getByText('2 位客户',{exact:true}).waitFor()
})

test('两端按客户需求推荐后续服务，并随已保存的需求更新',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:1440,height:900}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(manager,'客户').click()
 await manager.getByText('启禾智造设备公司',{exact:true}).click()
 await button(leader,'客户数据').click()
 await button(leader,'启禾智造设备公司').click()
 const managerRecommendation=manager.getByRole('region',{name:'推荐后续服务'})
 const leaderRecommendation=leader.getByRole('region',{name:'推荐后续服务'})
 for(const region of [managerRecommendation,leaderRecommendation]){
   await region.getByText('MPLS VPN',{exact:true}).waitFor({timeout:3000})
   await region.getByText('推荐理由',{exact:true}).waitFor()
   await region.getByText('下一步建议',{exact:true}).waitFor()
   await region.getByText('列出所有节点所在城市和所需速率。',{exact:true}).waitFor()
   assert.equal(await region.getByText('互联网专线',{exact:true}).count(),0)
 }

 await button(manager,'编辑').click()
 await manager.getByLabel('需求摘要').fill('希望来电显示单位名称，避免通知电话被居民拒接。')
 await button(manager,'保存客户').click()
 await leaderRecommendation.getByText('企业名片',{exact:true}).waitFor({timeout:7000})
 assert.equal(await leaderRecommendation.getByText('MPLS VPN',{exact:true}).count(),0)
})

test('客户经理新增的客户会出现在已打开的领导端客户数据中',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:1440,height:900}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(leader,'客户数据').click({timeout:1800})
 const table=leader.getByRole('table',{name:'客户资料清单'})
 await table.getByText('巩义市某中学',{exact:true}).waitFor({timeout:5000})

 await button(manager,'客户').click()
 await button(manager,'新建客户').click()
 await manager.getByLabel('单位名称').fill('中原联调客户公司')
 await manager.getByLabel('联系人',{exact:true}).fill('高女士')
 await button(manager,'保存客户').click()
 await table.getByRole('row').filter({hasText:'中原联调客户公司'}).getByText('高女士',{exact:true}).waitFor({timeout:7000})
})

test('客户经理修改已有资料后，领导端打开的客户详情会更新，刷新后仍可查到',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:1440,height:900}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(leader,'客户数据').click()
 const search=leader.getByRole('searchbox',{name:'搜索客户资料'})
 await search.fill('某中学')
 await button(leader,'巩义市某中学').click({timeout:3500})
 const detail=leader.getByRole('dialog',{name:'巩义市某中学'})
 await detail.getByText('李老师',{exact:true}).waitFor()

 await button(manager,'客户').click()
 await manager.getByRole('button',{name:/李老师.*巩义市某中学/}).click()
 await button(manager,'编辑').click()
 await manager.getByLabel('联系人',{exact:true}).fill('刘老师')
 await manager.getByLabel('地区',{exact:true}).fill('惠济区')
 await manager.getByLabel('责任客户经理',{exact:true}).fill('陈川')
 await manager.getByLabel('需求摘要').fill('新增实验楼烟雾告警点位')
 await button(manager,'保存客户').click()
 await detail.getByText('刘老师',{exact:true}).waitFor({timeout:7000})
 await detail.getByText('惠济区',{exact:true}).waitFor()
 await detail.getByText('陈川',{exact:true}).waitFor()
 await detail.getByText('新增实验楼烟雾告警点位',{exact:true}).waitFor()
 await button(leader,'关闭客户详情').click()
 assert.equal(await search.inputValue(),'某中学')
 await leader.getByRole('combobox',{name:'地区',exact:true}).selectOption({label:'惠济区'})
 await button(leader,'巩义市某中学').waitFor()
 await leader.reload()
 await button(leader,'巩义市某中学').click()
 await detail.getByText('新增实验楼烟雾告警点位',{exact:true}).waitFor()
})

test('客户经理打开新版后，旧版浏览器中的客户资料也进入共享列表',async t=>{
 const manager=await browser.newPage({viewport:{width:393,height:852}})
 const leader=await browser.newPage({viewport:{width:390,height:844}})
 t.after(()=>Promise.all([manager.close(),leader.close()]))
 await manager.addInitScript(()=>{
   if(localStorage.getItem('unicom.assistant.v2'))return
   localStorage.setItem('unicom.assistant.v2',JSON.stringify({
     initialized:true,current:0,threads:[{id:'legacy',turns:[],input:''}],projects:[],inbox:[],
     customers:[{id:'old-account',name:'既有档案联调公司',person:'周经理',at:Date.now()-60000}]
   }))
 })
 await Promise.all([manager.goto(managerUrl),leader.goto(leaderUrl)])
 await button(manager,'客户').click()
 await manager.getByRole('button',{name:/周经理.*既有档案联调公司/}).waitFor()
 await button(leader,'客户数据').click()
 const row=leader.getByRole('row').filter({hasText:'既有档案联调公司'})
 await row.getByText('周经理',{exact:true}).waitFor({timeout:7000})
 assert.ok(await leader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
})
