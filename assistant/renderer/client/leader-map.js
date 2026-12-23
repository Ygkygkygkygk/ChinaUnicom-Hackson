globalThis.createMapController=function(app,selectGrid){
  'use strict'
  const feature=globalThis.LeaderFeature
  const gl=globalThis.maplibregl
  const origin='https://tiles.openfreemap.org'
  const styles={street:'liberty',light:'positron'}
  const find=s=>app.querySelector(s)
  const all=s=>[...app.querySelectorAll(s)]
  const emptyStyle=()=>({version:8,sources:{},layers:[]})
  const hostUrl=path=>new URL('/map'+path,location.href).href
  let canvas,map,state,metric,bounds,observer,styleRequest,hoverTarget
  let markers=new Map(),filter='all',layer='none',showBuildings=false,atFullExtent=true

  function transformRequest(url){
    if(url.startsWith(origin+'/'))return {url:hostUrl(url.slice(origin.length))}
    if(/^https?:\/\//.test(url)&&new URL(url).origin!==location.origin)return {url:hostUrl('/unavailable')}
    return {url}
  }
  function describe(message=''){
    const missing=metric.grids.filter(grid=>!feature.gridMap.geography(grid.name))
    const source=find('.map-source')
    source.classList.toggle('map-alert',!!message||missing.length>0)
    source.textContent=[message,'模拟业务边界',missing.length?missing.map(g=>g.name).join('、')+'暂无边界':''].filter(Boolean).join(' · ')
  }
  function hideHint(){
    hoverTarget?.removeAttribute('aria-describedby')
    hoverTarget=null
    const hint=find('.map-hint')
    if(hint)hint.hidden=true
    all('.map-hover').forEach(el=>el.classList.remove('map-hover'))
  }
  function highlight(el){
    hideHint()
    const label=markers.get(el.dataset.grid)?.element
    if(!label||label.hidden)return
    all('[data-grid]').forEach(b=>b.classList.toggle('map-hover',b.dataset.grid===el.dataset.grid))
    const hint=find('.map-hint')
    hoverTarget=el
    el.setAttribute('aria-describedby',hint.id)
    hint.textContent=label.dataset.hint
    hint.hidden=false
  }
  function geometry(){
    return {type:'FeatureCollection',features:[...markers].flatMap(([name,{element,ring,color}])=>
      element.hidden?[]:[{
        type:'Feature',properties:{name,color,selected:name===state.gridId},
        geometry:{type:'Polygon',coordinates:[ring]}
      }]
    )}
  }
  function sync(detail=true){
    hideHint()
    all('[data-action="map-filter"]').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.level))
    all('[data-action="grid"]').forEach(el=>{
      const selected=el.dataset.grid===state.gridId
      const excluded=filter!=='all'&&el.dataset.level!==filter
      el.classList.toggle('selected',selected)
      el.setAttribute('aria-pressed',selected)
      if(el.closest('.map-cards'))el.classList.toggle('muted',excluded)
      else el.toggleAttribute('hidden',excluded)
    })
    map?.getSource('business-grids')?.setData(geometry())
    if(detail)find('.leader-grid-detail').outerHTML=feature.gridMap.detail(state,metric)
  }
  function updateControls(){
    const bearing=(Math.round(map.getBearing())+360)%360
    const compass=find('.map-compass')
    compass.setAttribute('aria-label','恢复正北（当前方向 '+bearing+'°）')
    compass.querySelector('svg').style.transform='rotate('+(-bearing)+'deg)'
    find('[data-zoom="minus"]').disabled=map.getZoom()<=map.getMinZoom()
    find('[data-zoom="plus"]').disabled=map.getZoom()>=map.getMaxZoom()
  }
  function fit(){
    atFullExtent=true
    const narrow=canvas.clientWidth<400
    const padding=narrow?{top:34,bottom:36,left:29,right:29}:{top:50,bottom:55,left:46,right:46}
    if(!bounds.isEmpty())map.fitBounds(bounds,{padding,maxZoom:13.5,bearing:0,pitch:0,duration:0})
  }
  function updateBuildings(){
    const supported=!!map.getLayer('building-3d')
    const control=find('[data-action="map-3d"]')
    control.disabled=!supported
    control.setAttribute('aria-pressed',supported&&showBuildings)
    if(supported)map.setLayoutProperty('building-3d','visibility',showBuildings?'visible':'none')
  }
  function addLayers(){
    if(map.getSource('openmaptiles')&&!map.getLayer('building-3d')){
      const label=map.getStyle().layers.find(item=>item.type==='symbol')
      map.addLayer({
        id:'building-3d',type:'fill-extrusion',source:'openmaptiles','source-layer':'building',minzoom:14,
        filter:['all',['has','render_height'],['!', ['has','hide_3d']]],
        paint:{
          'fill-extrusion-color':'#aebdce','fill-extrusion-height':['get','render_height'],
          'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':0.82
        }
      },label?.id)
    }
    updateBuildings()
    map.addSource('business-grids',{type:'geojson',data:geometry()})
    const label=map.getStyle().layers.find(item=>item.type==='symbol')
    map.addLayer({id:'business-grid-fill',type:'fill',source:'business-grids',paint:{
      'fill-color':['get','color'],'fill-opacity':['case',['get','selected'],0.24,0.14]
    }},label?.id)
    map.addLayer({id:'business-grid-border',type:'line',source:'business-grids',filter:['==',['get','selected'],false],paint:{
      'line-color':['get','color'],'line-width':2.2,'line-dasharray':[2,1.5]
    }},label?.id)
    map.addLayer({id:'business-grid-selection',type:'line',source:'business-grids',filter:['==',['get','selected'],true],paint:{
      'line-color':['get','color'],'line-width':3
    }},label?.id)
  }
  async function setLayer(next){
    styleRequest?.abort()
    layer=next
    const byLayer=all('[data-layer]')
    byLayer.forEach(button=>button.setAttribute('aria-pressed',button.dataset.layer===layer))
    if(next==='none'){
      showBuildings=false
      updateBuildings()
      map.setStyle(emptyStyle(),{diff:false})
      describe()
      return
    }
    const current=map
    const request=styleRequest=new AbortController()
    describe('正在加载郑州底图')
    try{
      const response=await fetch(hostUrl('/styles/'+styles[next]),{
        signal:AbortSignal.any([request.signal,AbortSignal.timeout(12000)])
      })
      if(!response.ok)throw new Error('底图样式不可用')
      const style=await response.json()
      if(request.signal.aborted||map!==current)return
      map.setStyle(style,{diff:false})
      map.once('idle',()=>{
        if(!request.signal.aborted&&map===current)describe()
      })
    }catch{
      if(request.signal.aborted||map!==current)return
      setLayer('none')
      describe('郑州底图暂不可用，可切换街道或浅色重试')
    }
  }
  function select(name,fromMap){
    const item=markers.get(name)
    if(filter!=='all'&&item?.element.dataset.level!==filter)filter='all'
    selectGrid(name)
    sync()
    if(!fromMap&&!atFullExtent&&item)map?.jumpTo({center:item.anchor})
  }
  function handle(el){
    if(!canvas)return false
    const action=el.dataset.action
    if(action==='grid')select(el.dataset.grid,canvas.contains(el))
    else if(action==='map-filter'){
      filter=filter===el.dataset.level?'all':el.dataset.level
      const rows=all('.leader-rank-row').filter(b=>filter==='all'||b.dataset.level===filter)
      if(!rows.some(b=>b.dataset.grid===state.gridId))selectGrid(rows[0].dataset.grid)
      sync()
    }else if(action==='map-layer')setLayer(el.dataset.layer)
    else if(action==='map-north')map.jumpTo({bearing:0})
    else if(action==='map-3d'){
      showBuildings=!showBuildings
      atFullExtent=false
      updateBuildings()
      describe(showBuildings?'正在加载 3D 建筑':'')
      if(showBuildings)map.once('idle',()=>{
        if(showBuildings&&map.getLayer('building-3d')){
          const visible=map.queryRenderedFeatures({layers:['building-3d']}).length>0
          describe(visible?'3D 建筑已加载':'当前视角暂无 3D 建筑数据')
        }
      })
      map.jumpTo(showBuildings?{
        center:markers.get(state.gridId)?.anchor||map.getCenter(),pitch:55,
        bearing:-20,zoom:Math.max(15,map.getZoom())
      }:{pitch:0})
    }else if(action==='map-zoom'){
      const direction=el.dataset.zoom
      if(direction==='fit'){
        showBuildings=false
        updateBuildings()
        describe()
        fit()
      }else{
        atFullExtent=false
        if(direction==='rotate')map.jumpTo({bearing:map.getBearing()+25})
        else map.jumpTo({zoom:map.getZoom()+(direction==='plus'?0.5:-0.5)})
      }
    }else return false
    return true
  }
  function mount(current){
    styleRequest?.abort()
    observer?.disconnect()
    map?.remove()
    map=null
    canvas=find('.leader-map-canvas')
    if(!canvas)return
    state=current
    metric=feature.metric(state.metricId,state.month)
    markers=new Map()
    hoverTarget=null
    filter='all'
    showBuildings=false
    atFullExtent=true
    try{
      map=new gl.Map({
        container:find('.map-surface'),style:emptyStyle(),center:[113.625,34.746],zoom:11,
        minZoom:5,maxZoom:20,maxPitch:65,renderWorldCopies:false,transformRequest
      })
    }catch{
      all('.map-layers button,.map-zoom button,.map-compass').forEach(button=>{button.disabled=true})
      describe('地图渲染不可用，仍可查看网格排名和详情')
      return
    }
    map.addControl(new gl.ScaleControl({maxWidth:78,unit:'metric'}))
    bounds=new gl.LngLatBounds()
    for(const element of all('.leader-map-region')){
      const name=element.dataset.grid
      const {anchor,ring}=feature.gridMap.geography(name)
      const color=getComputedStyle(element).getPropertyValue('--tone').trim()
      new gl.Marker({element,anchor:'center',pitchAlignment:'viewport',rotationAlignment:'viewport'}).setLngLat(anchor).addTo(map)
      markers.set(name,{element,anchor,ring,color})
      ring.forEach(coordinate=>bounds.extend(coordinate))
    }
    const needsSelection=!metric.grids.some(g=>g.name===state.gridId)
    if(needsSelection)selectGrid(metric.grids[0].name)
    sync(needsSelection)
    map.on('style.load',addLayers)
    map.on('move',updateControls)
    map.on('movestart',event=>{
      if(event.originalEvent)atFullExtent=false
      hideHint()
    })
    map.on('error',event=>{
      if(event.sourceId==='openmaptiles'&&layer!=='none')describe('部分郑州底图加载失败')
    })
    map.on('click',event=>{
      if(!map.getLayer('business-grid-fill'))return
      const grid=map.queryRenderedFeatures(event.point,{layers:['business-grid-fill']})[0]
      if(grid)select(grid.properties.name,true)
    })
    observer=new ResizeObserver(()=>{
      map.resize()
      if(atFullExtent)fit()
    })
    observer.observe(canvas)
    fit()
    updateControls()
    setLayer(location.protocol==='file:'?'none':'street')
  }
  const target=e=>e.target.closest('.leader-map-region,.leader-rank-row,.map-cards button')
  app.addEventListener('pointermove',e=>{
    if(!map||map.isMoving()||e.pointerType==='touch')return
    const el=target(e)
    if(el&&el!==hoverTarget)highlight(el)
  })
  app.addEventListener('pointerout',e=>{
    const el=target(e)
    if(map&&el&&el===hoverTarget&&!el.contains(e.relatedTarget))hideHint()
  })
  app.addEventListener('focusin',e=>{if(map&&target(e)?.matches(':focus-visible'))highlight(target(e))})
  app.addEventListener('focusout',()=>{if(map)hideHint()})
  app.addEventListener('keydown',e=>{if(e.key==='Escape'&&map)hideHint()})
  return {mount,handle}
}
