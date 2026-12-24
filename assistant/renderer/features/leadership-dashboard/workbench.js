globalThis.createLeaderWorkbench=function(helpers){
  'use strict'
  const {esc,select}=helpers
  const seed=globalThis.LEADER_WORKBENCH_DATA
  const owners=[...new Set(seed.projects.map(p=>p.owner))]
  const day=seed.snapshot.slice(0,10)
  const active=p=>!['已完结','已终止','暂缓'].includes(p.status)
  const openTask=t=>['待执行','待反馈','已退回'].includes(t.state)
  const project=id=>seed.projects.find(p=>p.id===id)
  const task=(work,id)=>work.tasks.find(t=>t.id===id)
  const reviews=work=>work.tasks.filter(t=>t.state==='待复核')
  const dated=value=>value.slice(5,10).replace('-','/')+' '+value.slice(11,16)
  const money=n=>Number((n/10000).toFixed(2))
  const yuan=n=>n.toLocaleString('zh-CN')
  const cost=p=>p.productIds.reduce((sum,id)=>sum+seed.projectSetup[p.id].q[id]*seed.prices[id],0)
  const button=(label,action,id='',primary=false)=>`<button type="button" class="leader-btn${primary?' primary':''}" data-action="${action}"${id?` data-id="${esc(id)}"`:''}>${label}</button>`
  const badge=value=>`<span class="leader-pill ${/待澄清|紧急|逾期|退回/.test(value)?'lagging':/办结|完结|正常|已确认/.test(value)?'leading':/待|优先/.test(value)?'warning':'normal'}">${esc(value)}</span>`
  const title=(name,actions='')=>`<header class="workbench-heading"><h1>${name}</h1><div class="workbench-actions">${actions}</div></header>`
  const empty=label=>`<p class="leader-inline-empty">${label}</p>`
  const table=(name,columns,rows)=>`<div class="leader-table-wrap"><table class="leader-table" aria-label="${name}"><thead><tr>${columns.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.map(cells=>`<tr>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  const field=(label,value)=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`
  const paragraph=(label,value)=>`<section class="drawer-block"><h3>${label}</h3><p>${esc(value)}</p></section>`
  function drawer(name,body,actions='',closeAction='work-close',closeLabel='关闭'){
    return `<div class="leader-drawer-backdrop" data-action="${closeAction}"><aside class="leader-drawer" role="dialog" aria-modal="true" aria-label="${esc(name)}">
      <div class="leader-drawer-head"><h2>${esc(name)}</h2><button type="button" class="leader-close" data-action="${closeAction}" aria-label="${closeLabel}">×</button></div>
      <div class="leader-drawer-body workbench-drawer-body">${body}</div>
      ${actions?`<div class="leader-drawer-foot">${actions}</div>`:''}
    </aside></div>`
  }
  function projectsFor(work){
    return seed.projects.filter(p=>(!work.route||p.route===work.route)&&
      (!work.projectFilter||
        work.projectFilter==='live'&&active(p)||
        work.projectFilter==='risk'&&active(p)&&p.status!=='正常'||
        work.projectFilter==='close'&&!active(p)||
        p.owner===work.projectFilter)&&
      [p.client,p.title,p.owner,p.stage,p.status].join('').includes(work.query.trim()))
  }
  function projectRows(work){
    const projects=projectsFor(work)
    if(!projects.length)return empty('没有匹配的项目。')
    return table('重点项目清单',['客户 / 项目','当前环节','跟进状态','卡点及下一步','负责人','操作'],
      projects.map(p=>[
        `<button type="button" class="workbench-project-link" data-action="work-open-project" data-id="${p.id}">${esc(p.client)}</button><small>${esc(p.title)}</small>`,
        `<b>${esc(p.stage)}</b><small>${p.step} / ${p.total}</small>`,
        badge(p.status),
        `<div class="workbench-note">${esc(p.block)}<small>${esc(p.next)}</small></div>`,
        esc(p.owner),
        button('查看','work-open-project',p.id)
      ]))+`<div class="workbench-foot">共 ${projects.length} 个项目</div>`
  }
  function renderProjects(work){
    return title('重点项目',button('导出清单','work-export-projects')+button('安排任务','work-plan-task','',true))+`<section class="card workbench-card">
      <div class="workbench-actions">
        <input type="search" class="workbench-search" data-work-search aria-label="搜索客户、项目、责任人" placeholder="搜索客户、项目、责任人" value="${esc(work.query)}">
        ${select('work-route',[['','所有流程'],...Object.entries(seed.paths).map(([key,path])=>[key,path.name])],work.route)}
        ${select('work-project-filter',[['','全部项目'],['live','进行中'],['risk','需要协调'],['close','暂缓或归档'],...owners.map(owner=>[owner,owner])],work.projectFilter)}
      </div>
      <div id="work-project-rows">${projectRows(work)}</div>
    </section>`
  }
  function projectDrawer(work,p){
    const config=seed.projectSetup[p.id]
    const steps=seed.paths[p.route].steps
    const current=steps[p.step-1]
    const events=[...seed.events,...(work.events||[])].filter(event=>event.projectId===p.id).slice().reverse()
    return drawer(p.client+' '+p.title,`
      <dl class="workbench-facts">${field('项目编号',p.id)}${field('责任人',p.owner)}${field('所属网格',p.grid)}${field('流程类型',seed.paths[p.route].name)}${field('当前环节',p.stage+' · '+p.step+'/'+p.total)}${field('最近跟进',p.follow)}</dl>
      ${badge(p.status)}
      ${paragraph('目前卡点',p.block)}${paragraph('下一步',p.next)}${paragraph('最新进展',config.latest)}
      ${paragraph('初始需求',config.note)}
      <section class="drawer-block"><h3>各阶段完成条件</h3><ol class="workbench-stages">${steps.map(([name,condition,evidence,owner],index)=>`
        <li ${index===p.step-1?'aria-current="step"':''}><b>${esc(name)}</b><p>${esc(condition)}</p><small>${esc(evidence)} · ${esc(owner)}</small></li>`).join('')}</ol></section>
      <section class="drawer-block"><h3>当前环节所需材料</h3><p>${esc(current[2])} · ${esc(current[3])}</p></section>
      <section class="drawer-block"><h3>首年测算</h3><p><b>${money(cost(p))} 万元</b> · 预算 ${config.budget} 万元</p>
        ${p.productIds.map(id=>{const product=seed.products.find(item=>item.id===id);return `<p>${esc(product.name)} × ${config.q[id]} ${esc(product.unit)} · ¥${yuan(config.q[id]*seed.prices[id])}</p>`}).join('')}</section>
      <section class="drawer-block"><h3>项目动态</h3>${events.map(event=>`<div class="drawer-task"><b>${esc(event.action)}</b><p>${esc(event.event)}</p><small>${esc(event.date)} · ${esc(event.stage)} · ${esc(event.evidence)}</small></div>`).join('')||empty('暂无项目动态。')}</section>
      <section class="drawer-block"><h3>相关任务</h3>${work.tasks.filter(t=>t.projectId===p.id).map(t=>`<div class="workbench-linked-task">${button(esc(t.action),'work-open-task',t.id)}${badge(t.state)}</div>`).join('')||empty('暂无关联任务。')}</section>
    `,button('关闭详情','work-close')+button('安排任务','work-plan-task',p.id,true))
  }
  function projectExport(work){
    return [['编号','客户','项目','负责人','流程','当前阶段','状态','卡点','下一步','测算（元）'],
      ...projectsFor(work).map(p=>[p.id,p.client,p.title,p.owner,seed.paths[p.route].name,p.stage,p.status,p.block,p.next,cost(p)])]
  }
  function renderTasks(work){
    const filters=[['','全部交办'],['open','跟进中'],['待复核','待复核 '+reviews(work).length],['已办结','已办结']]
    const tasks=work.tasks.filter(t=>t.source==='领导'&&(!work.taskFilter||work.taskFilter==='open'&&openTask(t)||t.state===work.taskFilter))
    return title('任务督办',button('安排任务','work-plan-task','',true))+`<section class="card workbench-card">
      <div class="leader-view-tabs workbench-tabs" role="group" aria-label="督办状态">${filters.map(([id,label])=>`<button type="button" class="${work.taskFilter===id?'active':''}" aria-pressed="${work.taskFilter===id}" data-action="work-task-filter" data-id="${id}">${label}</button>`).join('')}</div>
      ${tasks.length?table('任务督办清单',['项目 / 负责人','任务与要求','截止时间','进度','最新反馈','操作'],tasks.map(t=>[
        `<b>${esc(project(t.projectId).client)}</b><small>${esc(t.owner)}</small>`,
        `<div class="workbench-note">${esc(t.action)}<small>${esc(t.expected)}</small></div>`,dated(t.due),badge(t.state),esc(t.feedback||'—'),button(t.state==='待复核'?'复核':'查看','work-open-task',t.id)
      ])):empty('暂无此类任务。')}
    </section>`
  }
  function taskDrawer(t){
    const p=project(t.projectId)
    const decision=seed.dispatch.find(record=>record.taskId===t.id)?.decision
    const review=t.state==='待复核'
    return drawer('任务详情 · '+p.client,`
      <dl class="workbench-facts">${field('任务编号',t.id)}${field('负责人',t.owner)}${field('联系人',t.contact)}${field('关联项目',p.title)}${field('来源',t.source)}${field('优先级',t.priority)}${field('计划时间',dated(t.scheduled))}${field('截止时间',dated(t.due))}</dl>
      <div class="workbench-actions">${badge(t.state)}${button('查看项目','work-open-project',p.id)}</div>
      ${paragraph('任务要求',t.action)}${paragraph('交办原因',t.reason)}${paragraph('建议沟通',t.prompt)}${paragraph('反馈要求',t.expected)}
      ${t.feedback?paragraph('最新反馈',t.feedback):''}${decision?paragraph('参考处理意见',decision):''}${t.review?paragraph('复核意见',t.review):''}
      ${t.logs.map(log=>`<small>${esc(log)}</small>`).join('')}
      ${review||openTask(t)?`<form class="workbench-form" data-work-form="${review?'review':'feedback'}" data-id="${t.id}">
        <label>${review?'复核意见':'跟进反馈'}<textarea class="workbench-field" name="result" rows="3" maxlength="5000" required></textarea></label>
        <div class="workbench-actions">${review?`<button class="leader-btn" name="outcome" value="已退回">退回补充</button><button class="leader-btn primary" name="outcome" value="已办结">确认办结</button>`:
        `${t.source==='领导'?button('调整安排','work-edit-task',t.id):''}<button class="leader-btn primary">提交反馈</button>`}</div>
      </form>`:''}
    `)
  }
  function planDrawer(work,id,taskId){
    const p=project(id), t=task(work,taskId)
    return drawer(t?'调整安排':'确认交办内容',`
      <form class="workbench-form" data-work-form="plan" data-id="${t?.id||''}">
        <label>当前项目${t?`<b>${esc(p.client)} · ${esc(p.title)}</b>`:select('work-task-project',seed.projects.map(row=>[row.id,row.client+' · '+row.title]),p.id)}</label>
        <dl class="workbench-facts">${field('责任人',p.owner)}${field('所属网格',p.grid)}</dl>
        <label>要做什么<textarea class="workbench-field" name="action" rows="2" maxlength="5000" required>${esc(t?.action||p.next)}</textarea></label>
        <label>反馈要求<textarea class="workbench-field" name="expected" rows="2" maxlength="5000" required>${esc(t?.expected||'反馈客户确认结果、相关依据及下一步日期。')}</textarea></label>
        <label>截止时间<input class="workbench-field" name="due" type="datetime-local" min="${day}T08:31" value="${esc((t?.due||day+'T17:00').slice(0,16))}" required></label>
        <label>优先级<select class="leader-select" name="priority">${['紧急','优先','常规'].map(priority=>`<option ${priority===(t?.priority||'优先')?'selected':''}>${priority}</option>`).join('')}</select></label>
        <div class="workbench-actions">${button('取消','work-close')}<button class="leader-btn primary">${t?'确认更新':'确认下发'}</button></div>
      </form>`)
  }
  function initialState(){
    const tasks=seed.tasks.map(t=>{
      const dispatch=seed.dispatch.find(item=>item.taskId===t.id)
      return {...t,action:dispatch?.order||t.reason,feedback:dispatch?.feedback||'',review:'',logs:[]}
    })
    return {query:'',route:'',projectFilter:'',taskFilter:'',panel:null,tasks,events:[],brief:'',briefDraft:null}
  }
  function briefing(work){
    const metricLines=seed.metrics.map(m=>{
      const actual=m.grids.reduce((total,g)=>total+g.actual,0)
      const target=m.grids.reduce((total,g)=>total+g.target,0)
      const worst=m.grids.reduce((a,b)=>b.target-b.actual>a.target-a.actual?b:a)
      const completion=Number((100*actual/target).toFixed(2))
      return m.name+'完成 '+actual+' / '+target+' '+m.unit+'（'+completion+'%），还差 '+(target-actual)+' '+m.unit+'。'+worst.name+'缺口最大，差 '+(worst.target-worst.actual)+' '+m.unit+'。'
    })
    const risks=seed.projects.filter(p=>active(p)&&p.status!=='正常').slice(0,5)
    const waiting=reviews(work)
    const following=work.tasks.filter(t=>t.source==='领导'&&openTask(t)).length
    return [
      '政企经营周会简报　｜　12 月 21 日 · 模拟',
      '一、经营进度（截至 12 月 20 日）',...metricLines,'',
      '二、建议协调',...risks.map(p=>p.owner+' · '+p.client+'　'+p.block+'　建议'+p.next+'。'),'',
      '三、任务反馈','待复核 '+waiting.length+' 项，领导交办跟进中 '+following+' 项。',
      ...waiting.map(t=>t.owner+' · '+project(t.projectId).client+'　'+t.feedback),
      '以上为独立模拟台账，项目估算不计入经营完成值。'
    ].join('\n')
  }
  function renderBrief(work){
    const text=work.briefDraft??(work.brief||briefing(work))
    return title('周会简报',button('重新生成','work-generate-brief'))+`<section class="card workbench-card">
      <form class="workbench-form" data-work-form="brief">
        <label>简报正文<textarea class="workbench-field workbench-brief" name="brief" rows="18" maxlength="5000" required>${esc(text)}</textarea></label>
        <div class="workbench-actions">${button('导出文本','work-export-brief')}<button class="leader-btn primary">确认保存</button></div>
      </form>
    </section>`
  }
  const isPage=page=>['key-projects','tasks','brief'].includes(page)
  const render=(page,work)=>({tasks:renderTasks,brief:renderBrief,'key-projects':renderProjects})[page](work)
  function renderPanel(work){
    const panel=work.panel
    if(panel?.kind==='project'&&project(panel.id))return projectDrawer(work,project(panel.id))
    if(panel?.kind==='task'&&task(work,panel.id))return taskDrawer(task(work,panel.id))
    if(panel?.kind==='plan'&&project(panel.id))return planDrawer(work,panel.id,panel.taskId)
    return ''
  }
  const plan=(id,taskId)=>({kind:'plan',id:id||seed.projects[0].id,taskId})
  function makeTask(p){
    const config=seed.projectSetup[p.id]
    const question=p.id==='P01'?'帽带识别是否纳入本期验收？可否请您书面明确？':seed.products.find(product=>product.id===p.productIds[0]).ask
    return {id:'T'+crypto.randomUUID(),owner:p.owner,projectId:p.id,state:'待执行',source:'领导',
      scheduled:seed.snapshot,contact:config.contact,reason:p.block,prompt:'您好，关于'+p.title+'，想进一步核实这件事。'+question,
      feedback:'',review:'',logs:[]}
  }
  return {initialState,isPage,render,renderPanel,projectRows,projectExport,project,task,plan,makeTask,openTask,reviews,briefing,day,snapshot:seed.snapshot,dated,drawer,field,paragraph}
}
