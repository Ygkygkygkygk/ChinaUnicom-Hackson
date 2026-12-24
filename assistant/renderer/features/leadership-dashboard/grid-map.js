// Simulated business boundaries georeferenced from the original Zhengzhou XYZ tile extent.
globalThis.createLeaderMap=function(helpers){
  'use strict'
  const {data,esc,fmt,pct,rate,bands,statusKey,statusLabel,select,managerForGrid,renderGridDetail,renderStatePanel}=helpers
  const shapes=new Map([
    ['制造网格',{anchor:[113.54404,34.79745],ring:[
        [113.49873,34.7921],[113.50903,34.79576],[113.50903,34.80591],[113.52104,34.80563],
        [113.52276,34.82085],[113.53615,34.82],[113.54233,34.8231],[113.55743,34.8231],
        [113.56258,34.8262],[113.57494,34.82564],[113.57563,34.8217],[113.59039,34.82282],
        [113.59554,34.81352],[113.59211,34.80535],[113.60241,34.79774],[113.59589,34.78928],
        [113.5928,34.78251],[113.58112,34.78336],[113.57563,34.77518],[113.56808,34.77264],
        [113.55984,34.77518],[113.54919,34.77292],[113.54473,34.7749],[113.52379,34.77264],
        [113.51555,34.77772],[113.50353,34.77715],[113.49873,34.7921]
      ]}],
    ['园区网格',{anchor:[113.64979,34.79633],ring:[
        [113.59039,34.82282],[113.61031,34.82677],[113.61717,34.82254],[113.63091,34.82395],
        [113.63537,34.82085],[113.64635,34.8217],[113.64704,34.8169],[113.66833,34.81803],
        [113.67451,34.81268],[113.68515,34.81268],[113.68927,34.80309],[113.69579,34.80027],
        [113.6903,34.79153],[113.69305,34.78195],[113.68103,34.77941],[113.68069,34.77264],
        [113.66798,34.77292],[113.6618,34.76756],[113.64807,34.76897],[113.64189,34.76559],
        [113.62507,34.76982],[113.61374,34.76841],[113.60069,34.77292],[113.5928,34.78251],
        [113.59589,34.78928],[113.60241,34.79774],[113.59211,34.80535],[113.59554,34.81352],
        [113.59039,34.82282]
      ]}],
    ['行业网格',{anchor:[113.59795,34.75036],ring:[
        [113.52379,34.77264],[113.54473,34.7749],[113.54919,34.77292],[113.55984,34.77518],
        [113.56808,34.77264],[113.57563,34.77518],[113.58112,34.78336],[113.5928,34.78251],
        [113.60069,34.77292],[113.61374,34.76841],[113.62507,34.76982],[113.64189,34.76559],
        [113.64807,34.76897],[113.65288,34.75995],[113.64944,34.75318],[113.65906,34.74359],
        [113.6515,34.73851],[113.63708,34.73879],[113.63365,34.73287],[113.61752,34.73343],
        [113.61168,34.72779],[113.60413,34.73089],[113.58696,34.72948],[113.57632,34.73484],
        [113.56636,34.73456],[113.56087,34.7402],[113.54954,34.7402],[113.54164,34.74641],
        [113.52791,34.74641],[113.52894,34.75628],[113.52104,34.76079],[113.52379,34.77264]
      ]}]
  ])
  const ranges=bands.map(([name,min],i)=>{
    const max=bands[i+1]?.[1]
    const range=!min?`低于 ${max*100}%`:max?`${min*100}% 至不足 ${max*100}%`:`${min*100}% 及以上`
    return {name,range}
  })
  const thresholds=ranges.map(({name,range})=>esc(statusLabel(name))+' '+range).join('　')
  const key=g=>statusKey(rate(g.actual,g.target))
  const percent=g=>pct(g.actual,g.target)+'%'
  const gap=g=>Math.max(0,g.target-g.actual)
  const icons={
    back:'M20 12H4m7-7-7 7 7 7',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6m-3-3v6',rotate:'M20 4v6h-6m6 0a8 8 0 1 0 0 5',
    map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
    alert:'M12 8v5m0 3h.01M10 4 2 18q-.5 2 2 2h16q2.5 0 2-2L14 4q-2-3-4 0Z',
    time:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z'
  }
  const icon=id=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`
  const back=()=>`<button class="map-back" data-action="page" data-page="overview">${icon('back')}返回经营总览</button>`
  function problem(m){
    if(!m||Array.isArray(m.grids)&&!m.grids.length)return 'empty'
    if(!Array.isArray(m.grids)||[m,...m.grids].some(g=>!g||!Number.isFinite(g.target)||g.target<=0||!Number.isFinite(g.actual)||g.actual<0))return 'error'
    if(m.grids.some(g=>typeof g.name!=='string'||!g.name.trim()))return 'error'
    if(new Set(m.grids.map(g=>g.name)).size!==m.grids.length||['target','actual'].some(k=>Math.abs(m.grids.reduce((s,g)=>s+g[k],0)-m[k])>1e-6))return 'error'
    return ''
  }
  function toolbar(state,m){
    const d=data(), date=state.month===d.currentMonth?d.snapshot:d.history?.[state.month]?.snapshot
    return `<div class="leader-toolbar">
      <div class="leader-filter-group">${select('grid-metric',d.metrics.map(x=>[x.id,x.name]),m?.id||state.metricId)}
      ${select('grid-month',[[d.currentMonth,'2026 年 12 月'],[d.previousMonth,'2026 年 11 月']],state.month)}
      <span class="map-date">${icon('time')}${date?'截至 '+esc(date):'时间待确认'}</span></div>
      <div class="leader-view-tabs"><button data-action="grid-view" data-view="map" class="active">${icon('map')}地图视图</button><button data-action="grid-view" data-view="list">${icon('list')}列表视图</button></div>
    </div>`
  }
  function legend(m){
    const one=({name:k,range})=>{
      const count=k==='all'?m.grids.length:m.grids.filter(g=>key(g)===k).length
      const name=k==='all'?'全部':statusLabel(k)
      const hint=k==='all'?'显示全部网格':name+' · '+range
      return `<button data-level="${k}" data-action="map-filter" title="${hint}" aria-label="${hint}，${count} 个网格" aria-pressed="${k==='all'}" ${count?'':'disabled'}>${k==='all'?'':'<i></i>'}${name}<b>${count}</b></button>`
    }
    return `<div class="leader-legend" role="group" aria-label="按完成率状态筛选">${one({name:'all'})}${ranges.map(one).join('')}</div>`
  }
  function summary(m){
    const unit=esc(m.unit)
    return `<div class="map-cards">${m.grids.map(g=>`<button data-action="grid" data-grid="${esc(g.name)}" data-level="${key(g)}">
        <span>${esc(g.name)}<em>${statusLabel(key(g))}</em></span><strong>${percent(g)}</strong>
        <small>缺口 <b>${fmt(gap(g))}</b> ${unit}</small><i style="--progress:${Math.min(pct(g.actual,g.target),100)}%"></i></button>`).join('')}</div>`
  }
  function mapLabel(g,m){
    const k=key(g), label=esc(g.name), manager='责任经理 '+esc(managerForGrid(g.name))
    const hint=`${label} · ${statusLabel(k)} · 完成 ${fmt(g.actual)} / ${fmt(g.target)} ${esc(m.unit)} · 缺口 ${fmt(gap(g))} ${esc(m.unit)} · ${manager}`
    return `<button class="leader-map-region" data-action="grid" data-grid="${label}" data-level="${k}" aria-label="${label} ${percent(g)} ${statusLabel(k)}" aria-description="${manager}" data-hint="${hint}">
      <span>${label}</span><strong>${percent(g)}</strong><em>${k==='warning'||k==='lagging'?icon('alert'):''}${statusLabel(k)}</em>
      <small>${manager}</small>
    </button>`
  }
  function canvas(m){
    const located=m.grids.filter(g=>shapes.has(g.name))
    const controls=[['plus','放大地图'],['minus','缩小地图'],['rotate','顺时针旋转地图'],['fit','恢复全图']]
    return `<div class="leader-map-canvas" role="region" aria-label="郑州市网格地图">
      <div class="map-surface"></div>
      <div class="map-labels" hidden>${located.map(g=>mapLabel(g,m)).join('')}</div>
      <div class="map-layers" role="group" aria-label="底图样式">${icon('layers')}${[['light','浅色'],['street','街道'],['none','仅网格']].map(([id,label])=>`<button data-action="map-layer" data-layer="${id}">${label}</button>`).join('')}
        <button data-action="map-3d" aria-pressed="false" title="倾斜并放大，查看有高度数据的建筑">3D 建筑</button>
      </div>
      <button class="map-compass" data-action="map-north" aria-label="恢复正北（当前方向 0°）"><b>N</b><svg width="18" height="19" viewBox="0 0 18 19" aria-hidden="true"><path d="M9 0 1 18 9 14Z" fill="#233448"/><path d="M9 0 17 18 9 14Z" fill="#98aabe"/></svg></button>
      <div class="map-zoom" role="group" aria-label="缩放地图">${controls.map(([id,title])=>`<button data-action="map-zoom" data-zoom="${id}" aria-label="${title}" title="${title}">${icon(id)}</button>`).join('')}</div>
      <div class="map-hint" id="grid-hint" role="tooltip" hidden></div>
    </div>
    <div class="map-foot"><span class="map-source" role="status">模拟业务边界</span><span class="map-threshold">${thresholds}</span></div>`
  }
  function ranking(m){
    const rows=[...m.grids].sort((a,b)=>rate(b.actual,b.target)-rate(a.actual,a.target))
    return `<section class="card leader-rank-card"><div class="leader-card-head"><h3>网格排名</h3><span class="leader-muted">按完成率排序</span></div>
      <div class="leader-rank-list">${rows.map((g,i)=>`<button class="leader-rank-row" data-grid="${esc(g.name)}" data-action="grid" data-level="${key(g)}">
        <span class="rank-num">${String(i+1).padStart(2,'0')}</span><span class="rank-main"><b>${esc(g.name)}</b><small>${fmt(g.actual)} / ${fmt(g.target)} ${esc(m.unit)}</small></span><strong>${percent(g)}</strong>
      </button>`).join('')}</div></section>`
  }
  function render(state,m){
    const issue=state.demoState==='normal'?problem(m):state.demoState
    const panel=()=>`<div class="leader-grid-layout">
      <section class="leader-map-card card">
        <div class="map-top"><h2>${icon('pin')}郑州市<span>网格完成率</span></h2>${legend(m)}</div>
        ${summary(m)}
        ${canvas(m)}
      </section>
      <div class="leader-grid-side">${ranking(m)}${renderGridDetail(state,m)}</div>
    </div>`
    return `<section class="leader-view grid-view">${toolbar(state,m)}${issue?renderStatePanel({...state,demoState:issue}):panel()}</section>`
  }
  return {back,render,problem,detail:renderGridDetail,geography:name=>shapes.get(name)}
}
