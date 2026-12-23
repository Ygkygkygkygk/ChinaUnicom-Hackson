(function(){
  'use strict'
  const key='unicom.leader.dashboard.v1'
  const d=()=>globalThis.LEADER_DATA||{}
  const defaults=()=>({page:'overview',month:d().currentMonth||'2026-12',metricId:'signing',metricFilter:'all',gridId:'园区网格',gridView:'map',gridSort:'rate',projectFilter:'all',projectSort:'risk',demoState:'normal',drawer:null})
  let state=defaults()
  try{state={...state,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
  const app=document.getElementById('leader-app')
  const save=()=>{try{localStorage.setItem(key,JSON.stringify({...state,drawer:null}))}catch{}}
  const toast=message=>{const node=document.getElementById('leader-toast');if(!node)return;node.textContent=message;node.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('show'),2200)}
  const controller=globalThis.createMapController(app,id=>{state.gridId=id;save()})
  const draw=()=>{app.innerHTML=globalThis.LeaderFeature.render(state);controller.mount(state);save();window.scrollTo({top:0,behavior:'instant'})}
  const value=(el)=>el?.value||''
  function handleAction(el){
    const action=el.dataset.action
    if(!action||controller.handle(el))return
    if(action==='page'){state.page=el.dataset.page;state.drawer=null;draw();return}
    if(action==='metric'){state.metricId=el.dataset.metric;state.page='grid';state.gridView='map';state.demoState='normal';draw();return}
    if(action==='grid'){state.gridId=el.dataset.grid;state.demoState='normal';draw();return}
    if(action==='grid-view'){state.gridView=el.dataset.view;draw();return}
    if(action==='project-detail'){state.drawer=el.dataset.project;draw();return}
    if(action==='close-drawer'){state.drawer=null;draw();return}
    if(action==='toast'){toast(el.dataset.message||'已记录');return}
    if(action==='state-action'){
      if(state.page==='grid'&&el.closest('.state-empty')){
        state.metricId=d().metrics[0]?.id
        state.month=d().currentMonth
      }
      if(state.demoState==='incomplete')state.page='focus'
      state.demoState='normal'
      draw()
    }
  }
  app.addEventListener('click',event=>{
    const row=event.target.closest('[data-action]')
    if(!row)return
    if(row.classList.contains('leader-drawer-backdrop')&&event.target!==row)return
    handleAction(row)
  })
  app.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.closest('[data-action="project-detail"]')){event.preventDefault();handleAction(event.target.closest('[data-action="project-detail"]'))}})
  app.addEventListener('change',event=>{
    const el=event.target.closest('[data-action="select"]')
    if(!el)return
    const id=el.dataset.select, v=value(el)
    if(id==='month'||id==='grid-month'){state.month=v;state.demoState='normal'}
    else if(id==='metric-filter')state.metricFilter=v
    else if(id==='grid-metric'){state.metricId=v;state.gridView='map';state.demoState='normal'}
    else if(id==='grid-sort')state.gridSort=v
    else if(id==='project-filter')state.projectFilter=v
    else if(id==='project-sort')state.projectSort=v
    else if(id==='demo-state')state.demoState=v
    draw()
  })
  draw()
})()
