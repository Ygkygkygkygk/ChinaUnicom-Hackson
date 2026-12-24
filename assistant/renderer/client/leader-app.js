(function(){
  'use strict'
  const key='unicom.leader.dashboard.v1'
  const workbench=globalThis.LeaderFeature.workbench
  const customers=globalThis.LeaderFeature.customers
  const d=()=>globalThis.LEADER_DATA||{}
  const defaults=()=>({page:'overview',month:d().currentMonth||'2026-12',metricId:'signing',metricFilter:'all',gridId:'园区网格',gridView:'map',gridSort:'rate',projectFilter:'all',projectSort:'risk',demoState:'normal',drawer:null})
  let state=defaults()
  try{state={...state,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
  const work=state.workbench={...workbench.initialState(),...state.workbench,panel:null,briefDraft:null}
  const customerData=state.customerData={records:null,error:false,query:'',filters:{region:'',manager:''}}
  const app=document.getElementById('leader-app')
  const save=()=>{try{const {customerData,...preferences}=state;localStorage.setItem(key,JSON.stringify({...preferences,drawer:null,workbench:{...work,panel:null,briefDraft:null}}))}catch{}}
  const toast=message=>{const node=document.getElementById('leader-toast');if(!node)return;node.textContent=message;node.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('show'),2200)}
  const controller=globalThis.createMapController(app,id=>{state.gridId=id;save()})
  const draw=(scroll=true)=>{app.innerHTML=globalThis.LeaderFeature.render(state);controller.mount(state);save();if(scroll)window.scrollTo({top:0,behavior:'instant'})}
  const value=(el)=>el?.value||''
  let customerLoading=false,customerTimer=null,customerSnapshot=''
  let selectedCustomer='',customerDetailMarkup=''
  function drawCustomerRows(){
    const list=app.querySelector('#customer-rows')
    if(list)list.innerHTML=customers.rows(customerData)
  }
  function drawCustomerDetail(focus=false){
    const mount=app.querySelector('#customer-detail')
    if(!mount)return
    const markup=customers.detail(customerData.records?.find(c=>c.id===selectedCustomer))
    if(markup===customerDetailMarkup)return
    customerDetailMarkup=markup
    const scroll=mount.querySelector('.leader-drawer-body')?.scrollTop||0
    const restoreFocus=focus||mount.contains(document.activeElement)
    mount.innerHTML=markup
    if(markup){
      mount.querySelector('.leader-drawer-body').scrollTop=scroll
      if(restoreFocus)mount.querySelector('.leader-close').focus()
    }
  }
  function closeCustomer(){
    const target=app.querySelector(`[data-action="open-customer"][data-id="${CSS.escape(selectedCustomer)}"]`)
    selectedCustomer=''
    drawCustomerDetail()
    target?.focus()
  }
  async function refreshCustomers(){
    clearTimeout(customerTimer)
    if(state.page!=='customers'||customerLoading)return
    customerLoading=true
    const previousError=customerData.error
    let changed=false
    try{
      if(location.protocol==='file:')throw Error('Local server required')
      const response=await fetch('/api/customers',{signal:AbortSignal.timeout(5000)})
      if(!response.ok)throw Error('Customer load failed')
      const snapshot=await response.text()
      if(snapshot!==customerSnapshot){
        customerData.records=JSON.parse(snapshot).customers
        customerSnapshot=snapshot
        changed=true
      }
      customerData.error=false
    }catch{customerData.error=true}
    finally{customerLoading=false}
    if(changed||previousError!==customerData.error)drawCustomerRows()
    if(changed){
      for(const el of app.querySelectorAll('[data-customer-filter]')){
        const options=customers.filterOptions(customerData,el.dataset.customerFilter)
        if(el.innerHTML!==options)el.innerHTML=options
      }
      if(selectedCustomer)drawCustomerDetail()
    }
    if(state.page==='customers'&&!document.hidden&&location.protocol!=='file:')customerTimer=setTimeout(refreshCustomers,2000)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)clearTimeout(customerTimer)
    else refreshCustomers()
  })
  function download(name,content,type){
    const url=URL.createObjectURL(new Blob([content],{type}))
    const link=document.createElement('a')
    link.href=url
    link.download=name
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function handleAction(el){
    const action=el.dataset.action
    if(!action||controller.handle(el))return
    if(action==='page'){state.page=el.dataset.page;state.drawer=null;work.panel=null;work.briefDraft=null;selectedCustomer='';customerDetailMarkup='';draw();refreshCustomers();return}
    if(action==='refresh-customers'){refreshCustomers();return}
    if(action==='open-customer'){selectedCustomer=el.dataset.id;drawCustomerDetail(true);return}
    if(action==='close-customer'){closeCustomer();return}
    if(action==='work-open-project'){work.panel={kind:'project',id:el.dataset.id};draw(false);return}
    if(action==='work-open-task'){work.panel={kind:'task',id:el.dataset.id};draw(false);return}
    if(action==='work-task-filter'){work.taskFilter=el.dataset.id;draw(false);return}
    if(action==='work-plan-task'){work.panel=workbench.plan(el.dataset.id);draw(false);return}
    if(action==='work-edit-task'){
      const task=workbench.task(work,el.dataset.id)
      if(task&&workbench.openTask(task)){work.panel=workbench.plan(task.projectId,task.id);draw(false)}
      return
    }
    if(action==='work-close'){work.panel=null;draw(false);return}
    if(action==='work-generate-brief'){work.briefDraft=workbench.briefing(work);draw(false);return}
    if(action==='work-export-brief'){download('模拟周会简报.txt',value(app.querySelector('[name="brief"]')),'text/plain;charset=utf-8');return}
    if(action==='work-export-projects'){
      const csvCell=value=>'"'+String(value).replace(/^\s*[=+\-@\t\r]/,match=>"'"+match).replaceAll('"','""')+'"'
      const csv=workbench.projectExport(work).map(row=>row.map(csvCell).join(',')).join('\r\n')
      download('模拟项目清单.csv','\ufeff'+csv,'text/csv;charset=utf-8')
      return
    }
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
  app.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&selectedCustomer){event.preventDefault();closeCustomer();return}
    if((event.key==='Enter'||event.key===' ')&&event.target.closest('[data-action="project-detail"]')){event.preventDefault();handleAction(event.target.closest('[data-action="project-detail"]'))}
  })
  app.addEventListener('input',event=>{
    if(event.target.matches('[data-customer-search]')){
      customerData.query=event.target.value
      drawCustomerRows()
      return
    }
    if(!event.target.matches('[data-work-search]'))return
    work.query=event.target.value
    app.querySelector('#work-project-rows').innerHTML=workbench.projectRows(work)
    save()
  })
  function recordTask(task,action,event,evidence){
    const project=workbench.project(task.projectId)
    work.events.push({projectId:project.id,date:workbench.day,action,event,stage:project.stage,evidence})
  }
  function submitPlan(form,values){
    const p=workbench.project(work.panel.id)
    const action=values.get('action')?.trim(),expected=values.get('expected')?.trim(),due=values.get('due'),priority=values.get('priority')
    if(!p||!action||!expected||!due||due<=workbench.snapshot.slice(0,16)){
      toast('请填写交办内容、反馈要求和有效的截止时间。')
      return
    }
    const existing=workbench.task(work,form.dataset.id)
    if(form.dataset.id&&(!existing||!workbench.openTask(existing)))return
    const task=existing||workbench.makeTask(p)
    Object.assign(task,{action,expected,due:due.slice(0,16)+':00+08:00',priority,scheduled:workbench.snapshot})
    if(existing)task.logs.push('更新要求　'+action)
    else work.tasks.unshift(task)
    recordTask(task,existing?'调整任务':'领导交办',action+'　'+workbench.dated(due)+' 前','经营负责人')
    work.panel=null
    work.taskFilter=''
    state.page='tasks'
    draw()
    toast('已保存'+p.owner+'的交办任务。')
  }
  function submitFeedback(form,values,outcome){
    const task=workbench.task(work,form.dataset.id),result=values.get('result')?.trim()
    if(!task||!result){toast('请填写本次处理结果。');return}
    const review=form.dataset.workForm==='review'
    if(review){
      if(task.state!=='待复核'||!['已退回','已办结'].includes(outcome))return
      task.review=result
      task.state=outcome
      if(outcome==='已退回')task.scheduled=workbench.day+'T10:00:00+08:00'
    }else{
      if(!workbench.openTask(task))return
      task.feedback=result
      task.state=task.source==='领导'?'待复核':'已完成'
    }
    const evidence=review?'经营负责人':task.owner
    task.logs.push(evidence+' / '+task.state+'　'+result)
    recordTask(task,task.state,result,evidence)
    work.panel=null
    draw(false)
    toast(task.state)
  }
  app.addEventListener('submit',event=>{
    const form=event.target
    if(!form.matches('[data-work-form]'))return
    event.preventDefault()
    const values=new FormData(form)
    if(form.dataset.workForm==='plan')submitPlan(form,values)
    else if(form.dataset.workForm==='brief'){
      const text=values.get('brief')
      if(!text?.trim()){toast('请填写简报。');return}
      work.brief=text
      work.briefDraft=null
      draw(false)
      toast('已保存到周会简报。')
    }else submitFeedback(form,values,event.submitter?.value)
  })
  app.addEventListener('change',event=>{
    const customerFilter=event.target.dataset.customerFilter
    if(customerFilter){
      customerData.filters[customerFilter]=event.target.value
      drawCustomerRows()
      return
    }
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
    else if(id==='work-route')work.route=v
    else if(id==='work-project-filter')work.projectFilter=v
    else if(id==='work-task-project'){work.panel=workbench.plan(v);draw(false);return}
    draw()
  })
  draw()
  refreshCustomers()
})()
