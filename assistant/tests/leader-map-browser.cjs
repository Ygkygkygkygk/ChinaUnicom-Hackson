'use strict'
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
// Optional acceptance run against the local server. The offline suite uses leader-flow.cjs.
const dir='output/联宝领导端/验收/地图对比'
fs.mkdirSync(dir,{recursive:true})
const url='http://127.0.0.1:4190/'
const official=fs.readFileSync('output/联宝领导端/联宝领导端.html')
const sha=b=>createHash('sha256').update(b).digest('hex')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const result={date:new Date().toISOString(),version:browser.version(),url,hash:sha(official),viewports:[],steps:[],errors:[],external:[],matrix:[]}
 const step=s=>{result.steps.push(s);console.log(s)}
 const launch=async options=>{
   const page=await browser.newPage(options)
   page.setDefaultTimeout(4500)
   page.on('pageerror',e=>result.errors.push(e.message))
   page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))result.external.push(r.url())})
   return page
 }
 const snap=async (page,n,fullPage=false)=>{
   await page.waitForTimeout(200)
   await page.screenshot({path:dir+'/正式版-'+n+'.png',animations:'disabled',fullPage})
 }
 try{
   const p=await launch({viewport:{width:1440,height:900}})
   const loc=s=>p.locator(s)
   const button=name=>p.getByRole('button',{name,exact:true})
   const detail=()=>loc('.leader-grid-detail h3').innerText()
   const res=await p.goto(url)
   assert.equal(sha(await res.body()),sha(official))
   const firstTile=p.waitForResponse(r=>r.ok()&&r.url().includes('/map/planet/')&&r.url().endsWith('.pbf'),{timeout:20000})
   await loc('[data-metric=signing]').click()
   await firstTile
   await p.getByRole('status').filter({hasText:/^模拟业务边界$/}).waitFor({timeout:20000})
   assert.ok(!await loc('.map-hint').isVisible())
   step('经营总览 → 算网签约，HTML 哈希与本机构建一致，本机 Host 返回郑州矢量瓦片')
   await p.mouse.move(0,0)
   for (const [width,height] of [[1440,900],[390,844],[1280,720],[1920,1080],[320,640],[980,800],[768,1024],[1024,850],[1180,810],[1366,768],[375,812],[430,932],[700,880],[701,900],[960,780],[961,780]]){
     await p.setViewportSize({width,height})
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
     const v=await p.evaluate(()=>{
       const q=s=>document.querySelector(s).getBoundingClientRect()
       const b=q('.leader-map-canvas'),rects=[...document.querySelectorAll('.map-zoom,.map-layers,.map-compass,.leader-map-region')].map(i=>i.getBoundingClientRect())
       const intersects=(a,c)=>a.left<c.right&&a.right>c.left&&a.top<c.bottom&&a.bottom>c.top
       const overlap=rects.some((a,i)=>rects.slice(i+1).some(c=>intersects(a,c)))
       const outsides=rects.filter(r=>r.left<b.left||r.right>b.right||r.top<b.top||r.bottom>b.bottom)
       const clipped=[...document.querySelectorAll('.map-cards button,.leader-legend,.map-cards,.leader-toolbar')].filter(n=>n.scrollWidth>n.clientWidth+1)
       return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,canvas:[b.width,b.height].map(Math.round),buttonBottom:Math.round(q('.leader-grid-detail button').bottom),overlap,outsides:outsides.length,clipped:clipped.length}
     })
     result.viewports.push(v)
     await snap(p,width)
     assert.ok(v.width===v.scrollWidth&&!v.overlap&&!v.outsides&&!v.clipped,JSON.stringify(v))
   }
   step('16 种视口，默认地图标签与控件无相交，卡片无溢出')
   await p.setViewportSize({width:1440,height:900})
   const mark=loc('.leader-map-region[data-grid="制造网格"]')
   await mark.hover()
   await loc('.map-hint').waitFor()
   assert.match(await loc('.map-hint').innerText(),/缺口 68 万元/)
   assert.equal(await detail(),'园区网格')
   await snap(p,'悬浮')
   await p.mouse.move(1,1)
   const marker=await mark.boundingBox()
   await p.mouse.click(marker.x+marker.width/2,marker.y+marker.height+15)
   assert.equal(await detail(),'制造网格')
   await snap(p,'点选区域')
   await loc('.map-cards [data-grid="园区网格"]').focus()
   await p.keyboard.press('Enter')
   assert.equal(await detail(),'园区网格')
   await loc('.leader-rank-row[data-grid="行业网格"]').click()
   assert.equal(await detail(),'行业网格')
   await loc('.leader-legend [data-level=warning]').click()
   assert.equal(await detail(),'制造网格')
   assert.equal(await loc('.leader-map-region:visible').count(),1)
   assert.equal(await loc('.leader-rank-row:visible').count(),1)
   await snap(p,'预警筛选')
   await loc('.map-cards [data-grid="行业网格"]').click()
   assert.equal(await loc('.leader-map-region:visible').count(),3)
   assert.equal(await detail(),'行业网格')
   step('悬浮提示、点击轮廓内部、键盘选卡、排名、筛选和跨状态选择通过')
   const east=loc('.leader-map-region[data-grid="园区网格"]')
   const distance=async()=>Math.abs((await east.boundingBox()).x-(await mark.boundingBox()).x)
   const initialDistance=await distance()
   await button('放大地图').click()
   assert.ok(await distance()>initialDistance+10)
   await button('顺时针旋转地图').click()
   await p.getByRole('button',{name:/恢复正北.*25°/}).waitFor()
   await button('恢复全图').click()
   assert.ok(Math.abs(await distance()-initialDistance)<1)
   for(const name of ['浅色','仅网格','街道']){
     if(name==='仅网格')await button(name).click()
     else{
       const style=name==='浅色'?'positron':'liberty'
       const [response]=await Promise.all([
         p.waitForResponse(r=>r.url().endsWith('/map/styles/'+style),{timeout:16000}),
         button(name).click()
       ])
       assert.ok(response.ok(),`${name}底图返回 HTTP ${response.status()}`)
     }
     assert.equal(await button(name).getAttribute('aria-pressed'),'true')
     await snap(p,name)
   }
   const buildingTile=p.waitForResponse(r=>r.ok()&&/\/14\/\d+\/\d+\.pbf$/.test(r.url()),{timeout:20000})
   await button('3D 建筑').click()
   await buildingTile
   await p.getByRole('status').filter({hasText:'3D 建筑已加载'}).waitFor({timeout:20000})
   assert.equal(await button('3D 建筑').getAttribute('aria-pressed'),'true')
   await snap(p,'3D建筑')
   await button('恢复全图').click()
   step('缩放、旋转、复位和三种底图通过，3D 建筑视角加载了更高层级矢量瓦片')
   const data=await p.evaluate(()=>window.LEADER_DATA)
   for(const month of [data.currentMonth,data.previousMonth]){
     await loc('#grid-month').selectOption(month)
     for(const metric of data.metrics){
       await loc('#grid-metric').selectOption(metric.id)
       const m=month===data.currentMonth?metric:data.history[month].metrics[metric.id]
       const row={month,metric:metric.name,values:[]}
       for(const g of m.grids){
         const card=loc(`.map-cards [data-grid="${g.name}"]`)
         const text=await card.innerText()
         const gap=g.target-g.actual,rate=Math.round(100*g.actual/g.target)+'%'
         assert.ok(text.includes(rate)&&text.includes(`缺口 ${gap} ${metric.unit}`),text)
         assert.equal(await loc(`.leader-map-region[data-grid="${g.name}"] strong`).innerText(),rate)
         await card.click()
         assert.equal(await detail(),g.name)
         assert.match(await loc('.grid-detail-meta').innerText(),new RegExp(gap+' '+metric.unit))
         row.values.push([g.name,rate,gap,metric.unit])
       }
       result.matrix.push(row)
       await button('列表视图').click()
       for(const [grid,rate,gap,unit] of row.values){
         const tr=loc('.leader-list-card tbody tr').filter({hasText:grid})
         assert.equal(await tr.locator('td').nth(3).innerText(),rate)
         assert.equal(await tr.locator('td').nth(4).innerText(),gap+' '+unit)
       }
       await button('地图视图').click()
     }
   }
   step('2 个月 × 4 指标 × 3 网格，卡片、地图、详情与列表 24 组数值一致')
   await loc('#grid-month').selectOption('2026-12')
   await loc('#grid-metric').selectOption('signing')
   for(const state of ['loading','empty','error','incomplete']){
     await loc('#demo-state').selectOption(state)
     await loc('.state-'+state).waitFor()
     assert.equal(await loc('.leader-map-region').count(),0)
     await snap(p,state)
     if(state!=='incomplete')await loc('[data-action=state-action]').click()
     else await loc('#demo-state').selectOption('normal')
     assert.equal(await loc('.leader-map-region').count(),3)
   }
   step('加载、空、异常、口径待确认与恢复通过')
   await mark.click()
   await p.reload()
   assert.equal(await detail(),'制造网格')
   await loc('.leader-grid-detail [data-page=projects]').click()
   assert.equal(await loc('.project-table tbody tr').count(),6)
   await loc('.project-table tbody tr').first().click()
   await p.getByRole('dialog').waitFor()
   await button('返回项目列表').click()
   step('网格选择刷新保留，进入制造网格 6 个项目并打开、关闭详情')
   for(const width of [320,390]){
     const t=await launch({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
     await t.goto(url)
     await t.getByRole('button',{name:'网格进度',exact:true}).tap()
     await t.locator('.leader-map-region[data-grid="制造网格"]').tap()
     assert.equal(await t.locator('.leader-grid-detail h3').innerText(),'制造网格')
     await t.getByRole('button',{name:'放大地图'}).tap()
     await t.getByRole('button',{name:'恢复全图'}).tap()
     await t.locator('.map-cards [data-grid="行业网格"]').tap()
     await t.getByRole('button',{name:'列表视图'}).tap()
     await t.getByRole('button',{name:'地图视图'}).tap()
     assert.equal(await t.locator('.leader-grid-detail h3').innerText(),'行业网格')
     await snap(t,'触控-'+width,true)
     await t.close()
   }
   step('Chrome 触控模拟 320 / 390 宽，点标记、缩放、选卡和往返列表通过')
   const q=await launch({viewport:{width:1440,height:900}})
   await q.route('**/map/styles/liberty',route=>route.abort())
   await q.goto(url)
   await q.locator('[data-metric=signing]').click()
   await q.getByText(/底图暂不可用/).waitFor()
   assert.equal(await q.getByRole('button',{name:'仅网格'}).getAttribute('aria-pressed'),'true')
   await q.locator('.leader-map-region[data-grid="制造网格"]').click()
   assert.equal(await q.locator('.leader-grid-detail h3').innerText(),'制造网格')
   await snap(q,'底图缺失回退')
   await q.locator('.leader-grid-detail [data-page=projects]').click()
   assert.equal(await q.locator('.project-table tbody tr').count(),6)
   step('底图服务断开，自动切至仅网格，点选与项目入口可用')
   assert.deepEqual(result.errors,[])
   assert.deepEqual(result.external,[])
   result.passed=true
 }finally{
   fs.writeFileSync(dir+'/Chrome实测.json',JSON.stringify(result,null,2))
   await browser.close()
 }
})()
