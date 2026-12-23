const {chromium}=require('playwright')
const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const url=pathToFileURL(resolve('output/联宝领导端/联宝领导端.html')).href
let browser
before(async()=>{browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||fs.globSync(process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell').sort().at(-1)})})
after(async()=>{await browser?.close()})
async function launch(t,width,height){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(4000)
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  await page.goto(url)
  await page.locator('#leader-app').waitFor()
  return page
}
const screenshot=(page,name)=>page.screenshot({animations:'disabled',path:`output/联宝领导端/验收/${name}.png`})
const heading=(page,name)=>page.getByRole('heading',{name,exact:true})

test('从经营总览点击网格进度后，顶部导航仍与原位置左对齐',async t=>{
  const page=await launch(t,1440,900)
  const nav=page.getByRole('navigation',{name:'领导端页面导航'})
  const overview=await nav.boundingBox()

  await nav.getByRole('button',{name:'网格进度',exact:true}).click()
  await page.getByRole('button',{name:'返回经营总览',exact:true}).waitFor()
  const grid=await nav.boundingBox()

  assert.ok(Math.abs(grid.x-overview.x)<1,`导航左边距从 ${overview.x}px 变为 ${grid.x}px`)
})

test('1440 × 900 从经营总览进入网格地图、列表和项目明细',async t=>{
  fs.mkdirSync('output/联宝领导端/验收',{recursive:true})
  const page=await launch(t,1440,900)
  await page.locator('.leader-overview-summary').waitFor()
  assert.equal(await page.locator('.leader-topbar-title').count(),0)
  assert.equal(await heading(page,'本月经营总览').count(),0)
  assert.equal(await heading(page,'四项核心指标').count(),0)
  assert.equal(await page.locator('.leader-metric-card').count(),4)
  assert.ok((await page.evaluate(()=>({w:document.documentElement.scrollWidth,i:innerWidth}))).w<=1440)
  await screenshot(page,'1440-经营总览')
  await page.locator('[data-action="metric"][data-metric="signing"]').click()
  await page.locator('.leader-grid-layout').waitFor()
  assert.equal(await heading(page,'算网签约 · 网格进度分析').count(),0)
  assert.equal(await page.locator('.leader-map-region').count(),3)
  await screenshot(page,'1440-网格地图')
  await page.locator('.leader-grid-detail [data-page="projects"]').click()
  await page.locator('.leader-project-summary').waitFor()
  assert.equal(await heading(page,'园区网格 · 项目明细').count(),0)
  assert.equal(await page.locator('.project-table tbody tr').count(),6)
  await page.locator('.project-table tbody tr').first().click()
  await page.getByRole('dialog',{name:'项目详情'}).waitFor()
  await page.getByRole('button',{name:'返回项目列表',exact:true}).click()
  assert.equal(await page.getByRole('dialog',{name:'项目详情'}).count(),0)
  await page.locator('.leader-quick-nav [data-page="grid"]').click()
  await page.getByRole('button',{name:'列表视图',exact:true}).click()
  assert.equal(await page.locator('.leader-list-card .leader-table tbody tr').count(),3)
  await screenshot(page,'1440-网格列表')
})

test('1920 × 1080 视图保持宽屏结构，地图区域、排序和关注事项可用',async t=>{
  const page=await launch(t,1920,1080)
  await page.locator('.leader-overview-summary').waitFor()
  assert.ok((await page.evaluate(()=>({w:document.documentElement.scrollWidth,i:innerWidth}))).w<=1920)
  await page.locator('.leader-quick-nav [data-page="grid"]').click()
  await page.locator('.leader-grid-layout').waitFor()
  assert.equal(await heading(page,'算网签约 · 网格进度分析').count(),0)
  await page.locator('.leader-map-region[data-grid="制造网格"]').click()
  await page.getByRole('button',{name:'列表视图',exact:true}).click()
  await page.locator('#grid-sort').selectOption('gap')
  await page.locator('.leader-quick-nav [data-page="projects"]').click()
  await page.locator('.leader-project-summary').waitFor()
  assert.equal(await heading(page,'制造网格 · 项目明细').count(),0)
  await page.locator('#project-filter').selectOption('risk')
  assert.ok(await page.locator('.project-table tbody tr').count()>=1)
  await page.locator('.leader-quick-nav [data-page="focus"]').click()
  await page.locator('.leader-focus-table').waitFor()
  assert.equal(await heading(page,'待我关注').count(),0)
  assert.ok(await page.getByText('今日需要协调',{exact:true}).count()>=1)
  await screenshot(page,'1920-待我关注')
})

test('状态演示支持加载中、无数据、异常和待确认',async t=>{
  const page=await launch(t,1440,900)
  const demo=page.locator('#demo-state')
  for(const [value,text] of [['loading','正在加载经营数据'],['empty','暂无经营数据'],['error','经营数据暂时不可用'],['incomplete','部分口径仍待确认']]){
    await demo.selectOption(value)
    await page.getByRole('heading',{name:text,exact:true}).waitFor()
  }
  await demo.selectOption('normal')
  await page.locator('.leader-overview-summary').waitFor()
})

test('共享模拟数据可核算，金额、数量和网格汇总一致',async t=>{
  const page=await launch(t,1440,900)
  const result=await page.evaluate(()=>{
    const d=window.LEADER_DATA
    return d.metrics.map(m=>({name:m.name,target:m.target,actual:m.actual,targetSum:m.grids.reduce((n,g)=>n+g.target,0),actualSum:m.grids.reduce((n,g)=>n+g.actual,0)}))
  })
  for(const row of result){assert.equal(row.target,row.targetSum,row.name);assert.equal(row.actual,row.actualSum,row.name)}
})

test('街道切片连续，地图、差额卡、排名、筛选和项目选择联动',async t=>{
  const page=await launch(t,1440,900)
  const tileRequests=[]
  page.on('request',req=>{if(req.url().endsWith('.png'))tileRequests.push(req.url())})
  await page.locator('[data-metric=signing]').click()
  const tiles=page.locator('.leader-map-tile')
  await tiles.evaluateAll(list=>Promise.all(list.map(img=>img.decode())))
  const order=await tiles.evaluateAll(list=>list.map(img=>{
    const {x,y}=img.getBoundingClientRect()
    return {x,y,file:img.src.split('/').pop()}
  }).sort((a,b)=>a.y-b.y||a.x-b.x).map(img=>img.file))
  assert.deepEqual(order,['3339-1624.png','3340-1624.png','3341-1624.png',
    '3339-1625.png','3340-1625.png','3341-1625.png','3339-1626.png','3340-1626.png','3341-1626.png'])
  assert.deepEqual(await page.locator('.map-cards small').allTextContents(),['缺口 68 万元','缺口 21 万元','缺口 31 万元'])
  const detail=page.locator('.leader-grid-detail h3')
  const mark=page.getByRole('button',{name:'制造网格 43% 预警',exact:true})
  await mark.hover()
  assert.match(await page.getByRole('tooltip').innerText(),/52 \/ 120 万元.*68 万元/)
  assert.equal(await detail.innerText(),'园区网格')
  await mark.click()
  assert.equal(await detail.innerText(),'制造网格')
  await page.locator('.map-cards [data-grid="行业网格"]').click()
  assert.equal(await page.locator('.leader-rank-row[aria-pressed=true]').getAttribute('data-grid'),'行业网格')
  await page.getByRole('button',{name:/预警.*1 个网格/}).click()
  assert.equal(await page.locator('.map-area:visible').count(),1)
  assert.equal(await page.locator('.leader-rank-row:visible').count(),1)
  assert.equal(await detail.innerText(),'制造网格')
  await page.getByRole('button',{name:/显示全部网格/}).click()
  const before=await mark.boundingBox()
  await page.getByRole('button',{name:'放大地图'}).click()
  const enlarged=await mark.boundingBox()
  assert.ok(enlarged.x<before.x-40)
  assert.ok(Math.abs(enlarged.width-before.width)<1)
  await page.getByRole('button',{name:'恢复全图'}).click()
  assert.ok(Math.abs((await mark.boundingBox()).x-before.x)<1)
  assert.equal(tileRequests.length,9)
  await page.locator('.leader-rank-row[data-grid="园区网格"]').click()
  assert.equal(await detail.innerText(),'园区网格')
  await page.locator('.leader-grid-detail [data-page="projects"]').click()
  assert.equal(await page.locator('.project-table tbody tr').count(),6)
})

test('320 和 390 像素宽下地图和差额卡不溢出，标签不相交，列表可返回',async t=>{
  const page=await launch(t,390,844)
  await page.locator('.leader-quick-nav [data-page="grid"]').click()
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844})
    const layout=await page.evaluate(()=>{
      const boxes=[...document.querySelectorAll('.leader-map-region,.map-layers,.map-zoom')].map(n=>n.getBoundingClientRect())
      const overlap=boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))
      return {overflow:document.documentElement.scrollWidth>innerWidth,overlap,count:boxes.length}
    })
    assert.deepEqual(layout,{overflow:false,overlap:false,count:5})
    await page.locator('.map-cards [data-grid="制造网格"]').click()
    assert.equal(await page.locator('.leader-grid-detail h3').innerText(),'制造网格')
    await screenshot(page,width+'-网格地图')
    await page.getByRole('button',{name:'列表视图',exact:true}).click()
    const tab=page.getByRole('button',{name:'地图视图',exact:true})
    const box=await tab.boundingBox()
    assert.ok(box.x>=0&&box.x+box.width<=width)
    await tab.click()
  }
})

test('网格状态按原始比例分档，边界按名称配对，无数据和异常值不会填成零',async t=>{
  const page=await launch(t,1440,900)
  await page.locator('.leader-quick-nav [data-page="grid"]').click()
  // Replace only the in-memory history of this isolated browser page.
  await page.evaluate(()=>{
    const m=window.LEADER_DATA.history['2026-11'].metrics.signing
    m.grids.reverse()
    m.grids.forEach((g,i)=>{g.target=100;g.actual=[40,60,80][i]})
    m.actual=180
  })
  const month=page.locator('#grid-month')
  await month.selectOption('2026-11')
  const labels=page.locator('.leader-map-region')
  assert.deepEqual(await labels.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label'))),['行业网格 40% 预警','园区网格 60% 正常','制造网格 80% 领先'])
  const west=await page.locator('.leader-map-region[data-grid="制造网格"]').boundingBox()
  const east=await page.locator('.leader-map-region[data-grid="园区网格"]').boundingBox()
  assert.ok(west.x<east.x)
  await page.evaluate(()=>{
    const m=window.LEADER_DATA.metrics[0]
    m.grids[0].actual=30
    m.actual=158
  })
  await month.selectOption('2026-12')
  await page.getByRole('button',{name:'制造网格 25% 落后',exact:true}).waitFor()
  await page.evaluate(()=>{window.LEADER_DATA.history['2026-11'].metrics.signing.grids=[]})
  await month.selectOption('2026-11')
  await heading(page,'暂无经营数据').waitFor()
  await page.evaluate(()=>{window.LEADER_DATA.metrics[0].grids[0].target=0})
  await month.selectOption('2026-12')
  await heading(page,'经营数据暂时不可用').waitFor()
  assert.equal(await labels.count(),0)
})
