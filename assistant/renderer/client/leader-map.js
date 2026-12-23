// Camera and filters are transient, so a new metric always opens at its full extent.
globalThis.createMapController=function(app,selectGrid){
  'use strict'
  const feature=globalThis.LeaderFeature
  const find=s=>app.querySelector(s)
  const all=s=>app.querySelectorAll(s)
  let canvas,plane,state,metric,observer,drag,frame,skipClick
  let hoverTarget
  let zoom=1,x=0,y=0,filter='all',failed=false
  const clamp=(v,max)=>Math.max(-max,Math.min(max,v))
  function hideHint(){
    hoverTarget?.removeAttribute('aria-describedby')
    hoverTarget=null
    const hint=find('.map-hint')
    if(hint)hint.hidden=true
    all('.map-hover').forEach(el=>el.classList.remove('map-hover'))
  }
  function highlight(el){
    hideHint()
    const id=el?.dataset.grid
    if(!canvas||!id)return
    const label=[...all('.leader-map-region')].find(b=>b.dataset.grid===id)
    if(!label||label.hidden)return
    all('[data-grid]').forEach(b=>b.classList.toggle('map-hover',b.dataset.grid===id))
    const hint=find('.map-hint')
    hoverTarget=el
    el.setAttribute('aria-describedby',hint.id)
    hint.textContent=label.dataset.hint
    hint.hidden=false
  }
  function paint(){
    frame=0
    if(!canvas)return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w)return
    x=clamp(x,Math.max(0,w*(zoom-1)/2))
    y=clamp(y,zoom===1?0:Math.max(0,(w*zoom-h)/2))
    plane.style.transform=`translate3d(${x}px,${y}px,0) scale(${zoom})`
    plane.style.setProperty('--inverse',1/zoom)
    canvas.classList.toggle('can-pan',zoom>1)
    find('[data-zoom="minus"]').disabled=zoom===1
    find('[data-zoom="plus"]').disabled=zoom===2.5
    // Approximate ground resolution at the centre of the local z12 tile set.
    const metres=40075017*Math.cos(34.8*Math.PI/180)*3/(4096*w*zoom)
    const km=[5,2,1,.5].find(n=>n*1000/metres<=84)||.5
    const scale=find('.map-scale')
    scale.style.width=km*1000/metres+'px'
    scale.textContent=km+' km'
  }
  function updateZoom(next,dx=0,dy=0){
    const z=Math.min(2.5,Math.max(1,next))
    x=dx-(dx-x)*z/zoom
    y=dy-(dy-y)*z/zoom
    zoom=z
    hideHint()
    paint()
  }
  function setLayer(next){
    const layer=failed?'none':next
    canvas.dataset.basemap=layer
    all('.map-layers button').forEach(b=>{
      b.setAttribute('aria-pressed',b.dataset.layer===layer)
      b.disabled=failed&&b.dataset.layer!=='none'
    })
    const mapped=new Set([...all('.leader-map-region')].map(b=>b.dataset.grid))
    const missing=metric.grids.filter(g=>!mapped.has(g.name))
    find('.map-source').classList.toggle('map-alert',failed||missing.length>0)
    find('.map-source').textContent=(failed?'底图不可用 · ':'')+'模拟业务边界'+(missing.length?' · '+missing.map(g=>g.name).join('、')+'暂无边界':'')
  }
  app.addEventListener('error',e=>{
    if(canvas?.contains(e.target)&&e.target.matches('.leader-map-tile')){
      failed=true
      setLayer('none')
    }
  },true)
  function sync(detail=true,center=false){
    hideHint()
    const id=state.gridId
    all('[data-action="map-filter"]').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.level))
    all('[data-action="grid"]').forEach(el=>{
      const selected=el.dataset.grid===id
      el.classList.toggle('selected',selected)
      if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',selected)
      const excluded=filter!=='all'&&el.dataset.level!==filter
      if(el.closest('.map-cards'))el.classList.toggle('muted',excluded)
      else el.toggleAttribute('hidden',excluded)
    })
    if(detail)find('.leader-grid-detail').outerHTML=feature.gridMap.detail(state,metric)
    const selectedArea=find('.map-area.selected')
    if(selectedArea&&selectedArea.nextElementSibling)selectedArea.parentElement.append(selectedArea)
    if(center&&zoom>1){
      const label=find('.leader-map-region.selected')
      if(!label)return
      x=(plane.offsetWidth/2-label.offsetLeft)*zoom
      y=(plane.offsetHeight/2-label.offsetTop)*zoom
      paint()
    }
  }
  function handle(el){
    if(!canvas)return false
    const a=el.dataset.action
    if(a==='grid'){
      if(filter!=='all'&&el.dataset.level!==filter)filter='all'
      selectGrid(el.dataset.grid)
      sync(true,!canvas.contains(el))
    }else if(a==='map-filter'){
      filter=filter===el.dataset.level?'all':el.dataset.level
      const rows=[...all('.leader-rank-row')].filter(b=>filter==='all'||b.dataset.level===filter)
      if(!rows.some(b=>b.dataset.grid===state.gridId))selectGrid(rows[0].dataset.grid)
      updateZoom(1)
      sync()
    }else if(a==='map-layer')setLayer(el.dataset.layer)
    else if(a==='map-zoom')updateZoom(el.dataset.zoom==='fit'?1:zoom+(el.dataset.zoom==='plus' ? .5 : -.5))
    else return false
    return true
  }
  function mount(current){
    observer?.disconnect()
    cancelAnimationFrame(frame)
    hoverTarget=null
    state=current
    canvas=find('.leader-map-canvas')
    plane=find('.map-plane')
    if(!canvas){metric=null;return}
    metric=feature.metric(state.metricId,state.month)
    drag=null
    skipClick=false
    zoom=1
    x=y=frame=0
    filter='all'
    failed=[...all('.leader-map-tile')].some(i=>i.complete&&!i.naturalWidth)
    setLayer('street')
    const needsSelection=!metric.grids.some(g=>g.name===state.gridId)
    if(needsSelection)selectGrid(metric.grids[0].name)
    sync(needsSelection)
    observer=new ResizeObserver(paint)
    observer.observe(canvas)
    paint()
    canvas.addEventListener('wheel',e=>{
      if(!e.ctrlKey&&!e.metaKey)return
      e.preventDefault()
      const r=canvas.getBoundingClientRect()
      updateZoom(zoom-Math.sign(e.deltaY)*.25,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
    },{passive:false})
    canvas.addEventListener('pointerdown',e=>{
      skipClick=false
      if(zoom===1||e.button!==0||!plane.contains(e.target))return
      drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x,y}
    })
    canvas.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY
      if(!skipClick&&Math.hypot(dx,dy)<5)return
      if(!skipClick){canvas.setPointerCapture(e.pointerId);hideHint();skipClick=true}
      x=drag.x+dx
      y=drag.y+dy
      if(!frame)frame=requestAnimationFrame(paint)
    })
    for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null})
    canvas.addEventListener('click',e=>{
      if(skipClick&&e.detail)e.stopPropagation()
      skipClick=false
    },true)
  }
  const target=e=>e.target.closest('.map-area,.leader-map-region,.leader-rank-row,.map-cards button')
  // A new page can put a card under a stationary pointer. Only movement previews a grid.
  app.addEventListener('pointermove',e=>{
    if(!canvas||drag||e.pointerType==='touch')return
    const el=target(e)
    if(el&&el!==hoverTarget)highlight(el)
  })
  app.addEventListener('pointerout',e=>{
    const el=target(e)
    if(canvas&&el&&el===hoverTarget&&!el.contains(e.relatedTarget))hideHint()
  })
  app.addEventListener('focusin',e=>{if(canvas&&target(e)?.matches(':focus-visible'))highlight(target(e))})
  app.addEventListener('focusout',()=>{if(canvas)hideHint()})
  app.addEventListener('keydown',e=>{if(e.key==='Escape')hideHint()})
  return {mount,handle}
}
