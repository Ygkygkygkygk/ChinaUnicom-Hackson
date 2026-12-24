(function(){
  'use strict'
  const data=()=>globalThis.LEADER_DATA||{metrics:[],grids:[],projects:[],followUps:[]}
  const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
  const fmt=n=>Number(n||0).toLocaleString('zh-CN')
  const pct=(actual,target)=>target?Math.round(actual/target*100):0
  const rate=(actual,target)=>target?actual/target:0
  const bands=[['lagging',0],['warning',.4],['normal',.6],['leading',.8]]
  const statusKey=r=>bands.reduce((key,[name,min])=>r>=min?name:key,'lagging')
  const statusLabel=k=>({leading:'领先',normal:'正常',warning:'预警',lagging:'落后'}[k]||'待确认')
  const statusClass=k=>`status-${k}`
  const metricMap=month=>{
    const d=data()
    if(month===d.currentMonth)return d.metrics.reduce((m,x)=>(m[x.id]=JSON.parse(JSON.stringify(x)),m),{})
    const history=d.history?.[month]?.metrics||{}
    return d.metrics.reduce((m,x)=>{
      const h=history[x.id]
      m[x.id]=h?{...x,...h,previousActual:x.actual,grids:h.grids}:null
      return m
    },{})
  }
  const metric= (id,month)=>metricMap(month)[id]||null
  const metricsFor=month=>Object.values(metricMap(month)).filter(Boolean)
  const selectedGrid=(state,month)=>{
    const m=metric(state.metricId,month)
    return m?.grids?.find(x=>x.name===state.gridId)||m?.grids?.[0]||null
  }
  const gridProjects=(state)=>data().projects.filter(p=>p.grid===state.gridId)
  const managerForGrid=grid=>data().projects.find(p=>p.grid===grid)?.manager||'待确认'
  const contribution=(project,metricId)=>Number(project.metricContributions?.[metricId]||0)
  const projectState=p=>{
    if(['待澄清','待支撑','待客户确认','待回访','待验收','待回款'].includes(p.status))return 'warning'
    if(['暂缓','已终止'].includes(p.status))return 'lagging'
    if(p.status==='已完结')return 'leading'
    return 'normal'
  }
  const icon=name=>`<span class="leader-icon" aria-hidden="true">${({overview:'◉',grid:'▦',projects:'▤',focus:'✓',back:'‹',arrow:'→',filter:'≡',close:'×',clock:'◷',refresh:'↻'}[name]||'•')}</span>`
  const pill=(text,kind='neutral')=>`<span class="leader-pill ${kind}">${esc(text)}</span>`
  const select=(id,options,value,cls='leader-select')=>`<select id="${id}" class="${cls}" data-action="select" data-select="${id}" aria-label="${esc(id)}">${options.map(([v,l])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select>`
  const workbench=globalThis.createLeaderWorkbench({esc,select})
  const customers=globalThis.createLeaderCustomers(esc,workbench)
  const sectionHead=(title,sub='')=>`<div class="leader-section-head"><div><h2>${esc(title)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div></div>`
  const onMap=state=>state.page==='grid'&&state.gridView==='map'
  const primaryPages=[
    ['overview','经营总览','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    ['key-projects','重点项目','M8 6V4h8v2M3 7h18v13H3zM3 12q9 5 18 0m-9 0v2'],
    ['tasks','任务督办','m3 6 2 2 3-4m3 3h10M3 13l2 2 3-4m3 3h10M3 20l2 2 3-4m3 3h10'],
    ['brief','周会简报','M3 4h18v12H3zM12 16v5m-5 0 5-5 5 5'],
    ['customers','客户数据','M3 20v-1.5C3 15.7 5.5 14 9 14s6 1.7 6 4.5V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7-7a3.5 3.5 0 0 1 0 7m2 3.5c2 .7 3 2 3 4V20']
  ]
  function renderSidebar(state){
    const current=primaryPages.some(([id])=>id===state.page)?state.page:'overview'
    const reviewCount=workbench.reviews(state.workbench).length
    return `<aside class="leader-sidebar">
      <div class="leader-brand"><img src="assets/linbao-logo.svg" alt="" width="34" height="34"><span>联宝</span></div>
      <nav class="leader-primary-nav" aria-label="领导端页面导航">${primaryPages.map(([id,title,path])=>`
      <button type="button" aria-label="${title}" data-action="page" data-page="${id}" ${id==='tasks'&&reviewCount?`data-count="${reviewCount}"`:''} ${id===current?'aria-current="page"':''}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${title}</span></button>`).join('')}</nav></aside>`
  }
  function renderHeader(state){
    const mapMode=onMap(state)
    const monthOptions=[[data().currentMonth,'2026 年 12 月'],[data().previousMonth,'2026 年 11 月']]
    const metricOptions=[['all','全部指标'],...data().metrics.map(m=>[m.id,m.name])]
    const statusOptions=[['normal','正常数据'],['loading','加载中'],['empty','无数据'],['error','数据异常'],['incomplete','口径待确认']]
    return `<header class="leader-topbar"><div class="leader-topbar-actions">
      ${mapMode?gridMap.back():''}
      ${mapMode?'':select('month',monthOptions,state.month)}
      ${state.page==='overview'?select('metric-filter',metricOptions,state.metricFilter):''}
      <label class="leader-demo-state">演示状态${select('demo-state',statusOptions,state.demoState)}</label>
      <span class="leader-avatar" aria-label="当前领导">周</span>
    </div></header>`
  }
  function renderStatePanel(state){
    const map={
      loading:{icon:'◌',title:'正在加载经营数据',text:'正在读取本月指标和网格台账，请稍候。',action:'稍后重试'},
      empty:{icon:'—',title:'暂无经营数据',text:'当前筛选条件没有可展示的指标，请调整月份或指标筛选。',action:'清除筛选'},
      error:{icon:'!',title:'经营数据暂时不可用',text:'数据服务没有返回完整结果。请检查更新时间后重试。',action:'重新加载'},
      incomplete:{icon:'?',title:'部分口径仍待确认',text:'当前页面保留示例数据，正式接入前需要确认指标口径或网格边界。',action:'查看待确认项'}
    }
    const x=map[state.demoState]||map.empty
    return `<section class="leader-state-panel card state-${state.demoState}"><div class="leader-state-icon">${x.icon}</div><h2>${x.title}</h2><p>${x.text}</p><button type="button" class="leader-btn primary" data-action="state-action">${x.action}</button></section>`
  }
  function renderMetricCard(m,month){
    const p=pct(m.actual,m.target), key=statusKey(rate(m.actual,m.target)), delta=m.previousActual==null?null:m.actual-m.previousActual
    return `<button type="button" class="leader-metric-card card" data-action="metric" data-metric="${esc(m.id)}" aria-label="${esc(m.name)} 完成率 ${p}%"><div class="metric-head"><b>${esc(m.name)}</b>${icon('arrow')}</div><div class="metric-number">${fmt(m.actual)}<small>${esc(m.unit)}</small></div><div class="metric-meta"><span>目标 ${fmt(m.target)} ${esc(m.unit)}</span><span class="metric-delta ${delta<0?'down':''}">${delta==null?'':`较上月 ${delta>=0?'+':''}${fmt(delta)} ${esc(m.unit)}`}</span></div><div class="leader-progress"><span style="width:${Math.min(100,p)}%"></span></div><div class="metric-foot"><span>完成率 ${p}%</span>${pill(statusLabel(key),key)}</div></button>`
  }
  function renderTrend(month,metricFilter){
    const ms=metricsFor(month).filter(m=>metricFilter==='all'||m.id===metricFilter)
    return `<section class="card leader-trend-card"><div class="leader-card-head"><div><h3>目标与完成趋势</h3><p>完成率和目标值保持同一口径</p></div><span class="leader-muted">${ms.length?`已选 ${ms.length} 项指标`:'暂无指标'}</span></div><div class="leader-chart"><div class="chart-guide"><i></i><i></i><i></i><i></i></div><div class="chart-bars">${ms.map(m=>`<div class="chart-group"><div class="chart-bars-pair"><span class="chart-bar actual" style="height:${Math.max(8,pct(m.actual,m.target))}%"><b>${pct(m.actual,m.target)}%</b></span><span class="chart-bar target" style="height:100%"><b>目标</b></span></div><small>${esc(m.name)}</small></div>`).join('')}</div></div><div class="chart-legend"><span><i class="legend-dot actual"></i>当前完成</span><span><i class="legend-dot target"></i>本月目标</span></div></section>`
  }
  function renderFocusPreview(){
    const d=data(), m=metric('signing',d.currentMonth), worst=[...m.grids].sort((a,b)=>rate(a.actual,a.target)-rate(b.actual,b.target))[0]
    const risk=d.projects.filter(p=>['待澄清','待支撑','待客户确认','待回访','待验收','待回款'].includes(p.status)).slice(0,3)
    return `<section class="card leader-focus-card"><div class="leader-card-head"><div><h3>需要优先关注</h3><p>从指标缺口和项目阻塞中生成</p></div><button class="leader-link" data-action="page" data-page="focus">查看全部　›</button></div><div class="focus-list"><div class="focus-row"><i></i><div><b>${esc(worst.name)} · ${esc(m.name)}</b><p>完成 ${fmt(worst.actual)} / ${fmt(worst.target)} ${esc(m.unit)}，缺口最大</p></div>${pill(`${pct(worst.actual,worst.target)}%`,'lagging')}</div>${risk.map(p=>`<div class="focus-row"><i></i><div><b>${esc(p.grid)} · ${esc(p.name)}</b><p>${esc(p.nextAction)}</p></div>${pill(p.status,projectState(p))}</div>`).join('')}</div></section>`
  }
  function renderOverview(state){
    const ms=metricsFor(state.month).filter(m=>state.metricFilter==='all'||m.id===state.metricFilter)
    const all=metricsFor(state.month)
    const totalActual=all.reduce((n,m)=>n+m.actual,0), totalTarget=all.reduce((n,m)=>n+m.target,0)
    return `<section class="leader-view overview-view">
      <div class="leader-overview-summary"><span class="leader-summary-dot"></span><b>本月进行中</b><span>四项指标合计完成率 ${pct(totalActual,totalTarget)}%</span><span>数据截至 ${esc(data().snapshot)}</span></div>
      <div class="leader-metric-grid">${ms.map(m=>renderMetricCard(m,state.month)).join('')||`<div class="leader-inline-empty">没有匹配指标</div>`}</div>
      <div class="leader-overview-row">${renderTrend(state.month,state.metricFilter)}${renderFocusPreview()}</div>
      <section class="leader-note-strip"><div><b>从总览进入项目明细</b><span>指标卡 → 网格分析 → 地图或列表 → 项目明细</span></div><button type="button" class="leader-btn" aria-label="网格进度" data-action="page" data-page="grid">进入网格进度　›</button></section>
    </section>`
  }
  function renderGridDetail(state,m){
    const g=m.grids.find(x=>x.name===state.gridId), key=g?statusKey(rate(g.actual,g.target)):'normal', projects=gridProjects(state)
    return `<section class="card leader-grid-detail" data-level="${key}"><div class="leader-card-head"><div><h3>${esc(g?.name||'请选择网格')}</h3><p>指标 ${esc(m.name)} · ${projects.length} 个项目</p></div>${g?pill(statusLabel(key),key):''}</div>${g?`<div class="grid-big-number">${fmt(g.actual)}<small>/ ${fmt(g.target)} ${esc(m.unit)}</small></div><div class="leader-progress large"><span style="width:${Math.min(100,pct(g.actual,g.target))}%"></span></div><div class="grid-detail-meta"><div><small>完成率</small><b>${pct(g.actual,g.target)}%</b></div><div><small>差额</small><b>${fmt(g.target-g.actual)} ${esc(m.unit)}</b></div><div><small>项目数</small><b>${projects.length} 个</b></div><div><small>责任经理</small><b>${esc(managerForGrid(state.gridId))}</b></div></div><div class="grid-risk-note">当前阻塞　${esc(projects.find(p=>['待澄清','待支撑','待客户确认','待回访','待验收','待回款'].includes(p.status))?.risk||'暂无明显阻塞')}</div><button type="button" class="leader-btn primary full" data-action="page" data-page="projects">查看 ${esc(g.name)} 项目　›</button>`:'<div class="leader-inline-empty">请选择一个网格</div>'}</section>`
  }
  function renderGridList(state,m){
    const sort=state.gridSort||'rate'
    const rows=[...m.grids].sort((a,b)=>sort==='gap'?(b.target-b.actual)-(a.target-a.actual):sort==='actual'?b.actual-a.actual:sort==='trend'?0:rate(b.actual,b.target)-rate(a.actual,a.target))
    return `<section class="card leader-list-card"><div class="leader-card-head"><div><h3>全部网格 · ${esc(m.name)}</h3><p>排序后可直接进入网格项目明细</p></div><div class="leader-filter-group">${select('grid-sort',[['rate','按完成率排序'],['actual','按完成金额排序'],['gap','按差额排序'],['trend','按趋势排序']],sort)}<button type="button" class="leader-btn" aria-label="项目明细" data-action="page" data-page="projects">查看项目明细</button></div></div><div class="leader-table-wrap"><table class="leader-table"><thead><tr><th>网格</th><th>目标</th><th>完成</th><th>完成率</th><th>差额</th><th>趋势</th><th>状态</th><th>操作</th></tr></thead><tbody>${rows.map(g=>{const key=statusKey(rate(g.actual,g.target));return `<tr><td><b>${esc(g.name)}</b><small>${esc(data().projects.filter(p=>p.grid===g.name).map(p=>p.manager).filter(Boolean)[0]||'待确认')}</small></td><td>${fmt(g.target)} ${esc(m.unit)}</td><td>${fmt(g.actual)} ${esc(m.unit)}</td><td><strong class="${statusClass(key)}">${pct(g.actual,g.target)}%</strong></td><td>${fmt(g.target-g.actual)} ${esc(m.unit)}</td><td class="trend-up">↑ ${g.name==='园区网格'?'12':'5'}%</td><td>${pill(statusLabel(key),key)}</td><td><button type="button" class="leader-link" data-action="grid" data-grid="${esc(g.name)}">查看　›</button></td></tr>`}).join('')}</tbody></table></div></section>`
  }
  const gridMap=globalThis.createLeaderMap({data,esc,fmt,pct,rate,bands,statusKey,statusLabel,select,managerForGrid,renderGridDetail,renderStatePanel})
  function renderGrid(state){
    if(onMap(state))return gridMap.render(state,metric(state.metricId,state.month))
    const m=metric(state.metricId,state.month)
    const issue=gridMap.problem(m)
    return `<section class="leader-view grid-view"><button type="button" class="leader-back" data-action="page" data-page="overview">${icon('back')} 返回经营总览</button>
      <div class="leader-toolbar"><div class="leader-filter-group">${select('grid-metric',data().metrics.map(x=>[x.id,x.name]),m?.id||'')}${select('grid-month',[[data().currentMonth,'2026 年 12 月'],[data().previousMonth,'2026 年 11 月']],state.month)}</div><div class="leader-view-tabs"><button type="button" data-action="grid-view" data-view="map" class="${state.gridView==='map'?'active':''}">地图视图</button><button type="button" data-action="grid-view" data-view="list" class="${state.gridView==='list'?'active':''}">列表视图</button></div></div>
      ${issue?renderStatePanel({...state,demoState:issue}):renderGridList(state,m)}
    </section>`
  }
  function renderProjectTable(state){
    let rows=gridProjects(state)
    if(state.projectFilter==='risk')rows=rows.filter(p=>projectState(p)==='warning'||projectState(p)==='lagging')
    if(state.projectFilter==='pending')rows=rows.filter(p=>p.status!=='正常'&&p.status!=='已完结'&&p.status!=='已终止')
    const sort=state.projectSort||'risk'
    rows=[...rows].sort((a,b)=>sort==='amount'?b.amount-a.amount:sort==='progress'?b.progress-a.progress:sort==='updated'?String(b.lastFollow).localeCompare(String(a.lastFollow)):Number(projectState(b)==='warning')-Number(projectState(a)==='warning'))
    return rows.length?`<div class="leader-table-wrap"><table class="leader-table project-table"><thead><tr><th>项目名称</th><th>客户经理</th><th>指标贡献</th><th>当前阶段</th><th>完成进度</th><th>最近跟进</th><th>下一步动作</th><th>风险 / 阻塞</th></tr></thead><tbody>${rows.map(p=>{const key=projectState(p);return `<tr tabindex="0" data-action="project-detail" data-project="${esc(p.id)}"><td><b>${esc(p.name)}</b><small>${esc(p.id)}</small></td><td>${esc(p.manager)}</td><td><b>${fmt(contribution(p,state.metricId))}</b> ${esc(metric(state.metricId,state.month)?.unit||'')}</td><td>${pill(p.stage,key)}</td><td><b>${fmt(p.progress)}%</b><div class="leader-progress tiny"><span style="width:${Math.min(100,p.progress)}%"></span></div></td><td>${esc(p.lastFollow||'—')}</td><td class="project-next">${esc(p.nextAction)}</td><td>${pill(p.status,key)}<small>${esc(p.risk)}</small></td></tr>`}).join('')}</tbody></table></div>`:`<div class="leader-inline-empty">当前筛选下没有项目</div>`
  }
  function renderProjects(state){
    const m=metric(state.metricId,state.month)||metricsFor(state.month)[0], g=selectedGrid(state,state.month), projects=gridProjects(state)
    return `<section class="leader-view projects-view"><button type="button" class="leader-back" aria-label="网格进度" data-action="page" data-page="grid">${icon('back')} 返回网格进度</button><div class="leader-toolbar"><span></span><button type="button" class="leader-btn" data-action="page" data-page="focus">查看待我关注</button></div>
      <div class="leader-project-summary card"><div><span class="leader-eyebrow">当前指标</span><b>${esc(m?.name||'')}</b><strong>${fmt(g?.actual||0)} <small>/ ${fmt(g?.target||0)} ${esc(m?.unit||'')}</small></strong></div><div><span class="leader-eyebrow">项目数</span><b>${projects.length} 个</b><span>责任经理　${esc(projects[0]?.manager||'待确认')}</span></div><div><span class="leader-eyebrow">需关注</span><b class="status-warning">${projects.filter(p=>projectState(p)==='warning').length} 个</b><span>存在推进或支撑阻塞</span></div><div><span class="leader-eyebrow">完成率</span><b>${g?pct(g.actual,g.target):0}%</b><span>差额 ${fmt((g?.target||0)-(g?.actual||0))} ${esc(m?.unit||'')}</span></div></div>
      <section class="card leader-project-card"><div class="leader-card-head"><div><h3>${esc(g?.name||state.gridId)} 项目列表</h3><p>点击项目行查看跟进记录和下一步动作</p></div><div class="leader-filter-group">${select('project-filter',[['all','全部项目'],['risk','仅看风险'],['pending','仅看待推进']],state.projectFilter||'all')}${select('project-sort',[['risk','按风险排序'],['progress','按进度排序'],['amount','按金额排序'],['updated','按更新时间排序']],state.projectSort||'risk')}</div></div>${renderProjectTable(state)}</section>
    </section>`
  }
  function renderFocus(state){
    const items=data().followUps||[], risks=data().projects.filter(p=>projectState(p)==='warning'||projectState(p)==='lagging')
    return `<section class="leader-view focus-view"><button type="button" class="leader-back" data-action="page" data-page="overview">${icon('back')} 返回经营总览</button>
      <div class="focus-summary-grid"><div class="card"><span class="leader-eyebrow">待处理任务</span><strong>${items.length}</strong><small>条</small><p>其中 ${items.filter(x=>x.priority==='紧急').length} 条紧急</p></div><div class="card"><span class="leader-eyebrow">风险项目</span><strong>${risks.length}</strong><small>个</small><p>来自三个网格</p></div><div class="card"><span class="leader-eyebrow">数据更新时间</span><strong class="date">${esc(data().snapshot)}</strong><p>模拟台账 · 仅用于原型</p></div></div>
      <section class="card leader-focus-table"><div class="leader-card-head"><div><h3>今日需要协调</h3><p>领导端交办与客户经理反馈的汇总</p></div>${pill(`${items.length} 项`,items.length?'warning':'normal')}</div><div class="leader-table-wrap"><table class="leader-table"><thead><tr><th>事项</th><th>项目 / 网格</th><th>负责人</th><th>优先级</th><th>截止时间</th><th>状态</th></tr></thead><tbody>${items.map(t=>{const p=data().projects.find(x=>x.id===t.projectId);return `<tr><td><b>${esc(t.action)}</b><small>${esc(p?.risk||'')}</small></td><td>${esc(p?.name||t.projectId)}<small>${esc(p?.grid||'')}</small></td><td>${esc(t.owner)}</td><td>${pill(t.priority,t.priority==='紧急'?'lagging':'warning')}</td><td>${esc(t.due)}</td><td>${pill(t.state,t.state==='待复核'?'warning':'normal')}</td></tr>`}).join('')}</tbody></table></div></section>
    </section>`
  }
  function renderDrawer(project){
    if(!project)return ''
    const d=data(), events=d.followUps.filter(x=>x.projectId===project.id)
    return `<div class="leader-drawer-backdrop" data-action="close-drawer"><aside class="leader-drawer" role="dialog" aria-label="项目详情"><div class="leader-drawer-head"><div><span class="leader-eyebrow">${esc(project.grid)}</span><h2>${esc(project.name)}</h2></div><button type="button" class="leader-close" data-action="close-drawer">×</button></div><div class="leader-drawer-body"><div class="drawer-stats"><div><small>项目金额</small><b>${project.amount?`${fmt(project.amount)} 万元`:'—'}</b></div><div><small>当前阶段</small><b>${esc(project.stage)}</b></div><div><small>客户经理</small><b>${esc(project.manager)}</b></div><div><small>完成进度</small><b>${fmt(project.progress)}%</b></div></div><div class="drawer-progress"><div class="leader-progress large"><span style="width:${Math.min(100,project.progress)}%"></span></div></div><div class="drawer-block"><h3>下一步动作</h3><p>${esc(project.nextAction)}</p></div><div class="drawer-block"><h3>风险或阻塞</h3><p class="drawer-risk">${esc(project.risk)}</p></div><div class="drawer-block"><h3>最近跟进</h3><p>${esc(project.lastFollow||'暂无记录')}</p></div><div class="drawer-block"><h3>领导端任务</h3>${events.length?events.map(e=>`<div class="drawer-task"><b>${esc(e.action)}</b><small>${esc(e.priority)} · ${esc(e.due)} · ${esc(e.state)}</small></div>`).join(''):'<p>暂无单独交办</p>'}</div></div><div class="leader-drawer-foot"><button type="button" class="leader-btn" data-action="close-drawer">返回项目列表</button><button type="button" class="leader-btn primary" data-action="toast" data-message="已记录后续动作（演示）">记录后续动作</button></div></aside></div>`
  }
  function render(state){
    if(state.page==='customers'){
      return `<div class="leader-shell workbench-page">${renderSidebar(state)}<main class="leader-main">${customers.render(state.customerData)}</main><div id="customer-detail"></div><div id="leader-toast" aria-live="polite"></div></div>`
    }
    if(workbench.isPage(state.page)){
      return `<div class="leader-shell workbench-page">${renderSidebar(state)}<main class="leader-main">${workbench.render(state.page,state.workbench)}</main>${workbench.renderPanel(state.workbench)}<div id="leader-toast" aria-live="polite"></div></div>`
    }
    const content=state.demoState==='normal'||onMap(state)?state.page==='overview'?renderOverview(state):state.page==='grid'?renderGrid(state):state.page==='projects'?renderProjects(state):renderFocus(state):renderStatePanel(state)
    return `<div class="leader-shell${onMap(state)?' map-page':''}">${renderSidebar(state)}<main class="leader-main">${renderHeader(state)}${content}</main>${state.drawer?renderDrawer(data().projects.find(p=>p.id===state.drawer)):''}<div id="leader-toast" aria-live="polite"></div></div>`
  }
  globalThis.LeaderFeature={render,gridMap,workbench,customers,metric,metricsFor,selectedGrid,statusKey,statusLabel,contribution}
})()
