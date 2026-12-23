// Grid shapes are schematic. Coordinates refer to the 768 × 768 local XYZ mosaic,
// never to administrative boundaries. Adjacent grids share the same edge vertices.
globalThis.createLeaderMap=function(helpers){
  'use strict'
  const {data,esc,fmt,pct,rate,bands,statusKey,statusLabel,select,renderGridDetail,renderStatePanel}=helpers
  const shapes=new Map([
    ['制造网格',{anchor:[225,314],path:'M 93 333 L 123 320 123 284 158 285 163 231 202 234 220 223 264 223 279 212 315 214 317 228 360 224 375 257 365 286 395 313 376 343 367 367 333 364 317 393 295 402 271 393 240 401 227 394 166 402 142 384 107 386 Z'}],
    ['园区网格',{anchor:[533,318],path:'M 360 224 L 418 210 438 225 478 220 491 231 523 228 525 245 587 241 605 260 636 260 648 294 667 304 651 335 659 369 624 378 623 402 586 401 568 420 528 415 510 427 461 412 428 417 390 401 367 367 376 343 395 313 365 286 375 257 Z'}],
    ['行业网格',{anchor:[382,481],path:'M 166 402 L 227 394 240 401 271 393 295 402 317 393 333 364 367 367 390 401 428 417 461 412 510 427 528 415 542 447 532 471 560 505 538 523 496 522 486 543 439 541 422 561 400 550 350 555 319 536 290 537 274 517 241 517 218 495 178 495 181 460 158 444 Z'}]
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
    plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6m-3-3v6',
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
  function tileLayer(){
    const tiles=[]
    for(let y=1624;y<=1626;y++)for(let x=3339;x<=3341;x++){
      tiles.push(`<img class="leader-map-tile" src="assets/zhengzhou/${x}-${y}.png" draggable="false" alt="">`)
    }
    return `<div class="leader-map-tiles" aria-hidden="true">${tiles.join('')}</div>`
  }
  function mapLabel(g,m){
    const [x,y]=shapes.get(g.name).anchor
    const k=key(g), label=esc(g.name), hint=`${label} · ${statusLabel(k)} · 完成 ${fmt(g.actual)} / ${fmt(g.target)} ${esc(m.unit)} · 缺口 ${fmt(gap(g))} ${esc(m.unit)}`
    return `<button class="leader-map-region" data-action="grid" data-grid="${label}" data-level="${k}" style="left:${100*x/768}%;top:${100*y/768}%" aria-label="${label} ${percent(g)} ${statusLabel(k)}" data-hint="${hint}">
      <span>${label}</span><strong>${percent(g)}</strong><em>${k==='warning'||k==='lagging'?icon('alert'):''}${statusLabel(k)}</em>
    </button>`
  }
  function canvas(m){
    const located=m.grids.filter(g=>shapes.has(g.name))
    const path=g=>`<path d="${shapes.get(g.name).path}" data-level="${key(g)}" data-grid="${esc(g.name)}" data-action="grid" class="map-area" vector-effect="non-scaling-stroke"/>`
    const controls=[['plus','放大地图'],['minus','缩小地图'],['fit','恢复全图']]
    return `<div class="leader-map-canvas" role="region" aria-label="郑州市网格地图">
      <div class="map-plane">${tileLayer()}
        <svg class="map-shapes" aria-hidden="true" viewBox="0 0 768 768" stroke-linejoin="round">${located.map(path).join('')}</svg>
        ${located.map(g=>mapLabel(g,m)).join('')}
      </div>
      <div class="map-layers" role="group" aria-label="底图样式">${icon('layers')}${[['light','浅色'],['street','街道'],['none','仅网格']].map(([id,label])=>`<button data-action="map-layer" data-layer="${id}">${label}</button>`).join('')}</div>
      <div class="map-compass" aria-label="上北"><b>N</b><svg width="18" height="19" viewBox="0 0 18 19" aria-hidden="true"><path d="M9 0 1 18 9 14Z" fill="#233448"/><path d="M9 0 17 18 9 14Z" fill="#98aabe"/></svg></div>
      <div class="map-zoom" role="group" aria-label="缩放地图">${controls.map(([id,title])=>`<button data-action="map-zoom" data-zoom="${id}" aria-label="${title}" title="${title}">${icon(id)}</button>`).join('')}</div>
      <div class="map-scale"></div><span class="leader-map-attribution">© OpenStreetMap contributors</span>
      <div class="map-hint" id="grid-hint" role="tooltip" hidden></div>
    </div>
    <div class="map-foot"><span class="map-source">模拟业务边界</span><span class="map-threshold">${thresholds}</span></div>`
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
  return {back,render,problem,detail:renderGridDetail}
}
