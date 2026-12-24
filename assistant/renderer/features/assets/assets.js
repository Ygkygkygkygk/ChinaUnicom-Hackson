const stages=['初步接触','需求确认','方案推荐','报价/商务','合同签署','交付实施','已完成','暂停','失败']
const customerFields={name:'单位名称',industry:'行业',region:'地区',manager:'责任客户经理',person:'联系人',role:'职位',phone:'联系电话',pain:'客户痛点',need:'需求摘要',budget:'预算范围',time:'计划时间',next:'下一步动作',tags:'标签',services:'已办业务'}
const cust=id=>db.customers.find(c=>c.id===id),proj=id=>db.projects.find(p=>p.id===id)
const projectsOf=id=>db.projects.filter(p=>p.cid===id).sort((a,b)=>b.at-a.at)
const findTurn=id=>thread().turns.find(t=>t.id===id)
const stamp=ts=>new Date(ts).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
function seed(){
 const now=Date.now()
 const defaults=customerSeed.map((customer,i)=>({...customer,at:now-(i?i*86400000:3600000)}))
 if(db.initialized){
  if(!sharedCustomers){
   for(const sample of defaults){
    const saved=cust(sample.id)
    if(saved){saved.region??=sample.region;saved.manager??=sample.manager}
    else db.customers.push(sample)
   }
  }
  return
 }
 db.customers=defaults
 db.projects=[
  {id:'p1',cid:'street',name:'政务通信与远程监控',stage:1,progress:'初步了解政务来电和现场巡查需求。'},
  {id:'p2',cid:'factory',name:'双厂区网络互联',stage:3,progress:'已发送两地互联的参考报价，等待客户反馈。'},
  {id:'p3',cid:'school',name:'校园烟感改造',stage:0,progress:'总务处正在统计各楼层点位。'},
  {id:'p4',cid:'retail',name:'门店日常调度',stage:6,progress:'终端已签收，门店完成对讲测试。'}
 ].map((p,i)=>({...p,at:db.customers[i].at}))
 db.initialized=true
}
function phase(text,base){
 const rules=[/初步接触|初次拜访|首次沟通/,/已确认需求|需求确认|需求已确认/,/方案推荐|已发方案|已推荐|方案已发|已提交方案/,/报价[\/／]商务|已报价|商务谈判|报价已发|发了报价|进入报价|报价阶段|正在报价|报过价|已发.*报价/,/合同签署|已签约|已签合同|合同已签|签完合同|已签署|签了合同/,/交付实施|正在安装|已开工|施工中|开始实施|已进场|正在交付|已装机/,/已完成|验收通过|已验收|已交付|项目完成|已竣工|已完工/,/暂停|搁置|暂缓/,/失败|丢单|未中标|流标|客户放弃/]
 const clean=text.replace(/(?:尚未|没有|还没|计划|未能|并未|预计|还未|准备|打算|明天|下周)[^，。；\n]*/g,'')
 for(let i=8;i>=0;i--)if(rules[i].test(clean))return i
 return base
}
const labels={card:'政务通信',camera:'远程监控',record:'通话管理',location:'人员定位',video:'视频名片',dashboard:'数据看板',control:'呼叫管理',aidata:'通话分析',aiassistant:'录音查询',mobile:'移动通信',ftto:'办公组网',line:'互联网专线',sec:'专线安全',vpn:'组网互联',cloud:'云联网',smoke:'烟感告警',radio:'人员调度',cpe:'无线宽带',dongle:'随意连',wifi:'移动办公'}
function tokens(s){return (s||'').split(/[\s、,，;；]+/).filter(Boolean)}
const combine=(a,b)=>[...new Set([...tokens(a),...tokens(b)])].join('、')
function extract(t){
 const raw=t.text+' '+(t.extra||'')
 const first=rx=>raw.match(rx)?.[1]?.trim()||''
 const candidate=db.customers.filter(c=>raw.includes(c.name))
 const knownProject=db.projects.filter(p=>raw.includes(p.name))
 const match=knownProject.length===1?knownProject[0]:null
 const guess=first(/(?:单位|客户|公司)\s*(?:名称|名字)?[是叫：:\s]+([^，,。；\s]{2,24})/)||first(/(?:^|[，。\s,])(?:今天拜访了?|拜访了?|帮|给|新增客户|记录一下|客户是|客户)?([\u4e00-\u9fa5A-Za-z\d]{2,20}?(?:街道办事处|街道办|有限公司|公司|学校|中学|小学|医院|集团|工厂|机械厂|酒店|超市|村委会|物业|银行))/)
 const short=guess.replace(/^(?:新增|记录|客户|帮我|整理|跟进|今天|拜访了?)+/,'')
 const byName=candidate.length===1?candidate[0]:db.customers.find(c=>short===c.name)
 const contactMatches=db.customers.filter(c=>(c.person?.length>=2&&raw.includes(c.person))||(c.phone?.length>=7&&raw.includes(c.phone)))
 const byContact=contactMatches.length===1?contactMatches[0]:null
 const cid=candidate.length>1?'':byName?.id||(!short?(match?.cid||byContact?.id||(!contactMatches.length?t.hint?.cid:'')):'')||''
 const options=projectsOf(cid)
 const pname=first(/项目(?:名称|名)?(?:为|叫|是|：|:)\s*([^，,。；\s]{2,30})/)
 const picked=options.find(p=>p.id===match?.id||p.id===t.hint?.pid||p.name===pname)
 const project=picked||(!pname&&options.length===1&&options[0].stage!==6&&options[0].stage!==8&&!/新项目/.test(raw)?options[0]:null)
 const focus=t.mode==='client'?'client':t.mode==='project'?'project':'both'
 const p={name:project?.name||pname||'',progress:raw.trim(),stage:phase(raw,project?.stage??(t.ids.length?1:0))}
 const m=t.meta||{}
 const c={name:cust(cid)?.name||short||'',person:first(/(?:联系人|对接人|负责人)(?:改为|换成|是|为|叫|[:：])?\s*([\u4e00-\u9fa5]{1,4}(?:经理|主任|老师|先生|女士|总监|总)?)(?=[，。,、\s\d]|$)/)||first(/([\u4e00-\u9fa5]{1,2}(?:主任|经理|老师|先生|女士|总监))(?=[，。\s,、\d]|$)/),
   phone:first(/(1[3-9]\d{9})/),role:first(/(?:职位|职务)[为是：:\s]*([^，。\s,、]{2,15})/),
   industry:first(/(?:行业)[为是：:\s]*([^，。\s,、]{2,10})/),
   budget:first(/预算(?:约为|调整到|改为|为|是|约|在|有|：|:)?\s*((?:[0-9.一二三四五六七八九十百千万两]+\s*(?:[千万亿]元?|元|块)?)(?:左右|以内)?)/),
   time:first(/(?:计划|预计|打算|希望)(?:在|于)?\s*([^，。,；\n]{2,22})/),
   next:first(/(?:下一步|待办|后续)[是：:\s]*([^，。,；\n]{2,36})/)||first(/((?:下周[一二三四五六日天]?|明天|明早|下个月|周[一二三四五六日天])[^。；，,\n]{1,26})/),
   pain:first(/(?:痛点|问题)(?:是|为|：|:)\s*([^，。；,\n]{2,46})/)}
 if(byContact?.id===cid&&c.person.endsWith(byContact.person))c.person=byContact.person
 if(!c.industry&&!cust(cid)?.industry)c.industry=/街道办|政府/.test(c.name)?'政府机构':/学校|中学|小学/.test(c.name)?'教育':/医院/.test(c.name)?'医疗':''
 if(focus!=='project'){
   c.need=(t.text===sample?'政务来电身份展示、回访录音和无宽带点位远程监控':m.need)||first(/(?:需求|希望|想要|需要)(?:是|为|：|:)?\s*([^。；\n]{2,85})/)||(!cust(cid)?.need||focus==='both'?raw.trim():'')
   c.tags=combine(cust(cid)?.tags,first(/标签[为是：:\s]*([^。；\n]+)/)||t.ids.map(x=>labels[x]).join('、'))
   for(const k of ['industry','next','pain','budget','time'])if(!c[k]&&m[k]&&!(k==='industry'&&cust(cid)?.industry))c[k]=m[k]
 }
 if(t.ids.length&&focus==='both')p.progress='已梳理需求，备选产品为'+t.ids.map(i=>products[i].name).join('、')+'。'
 const d={cid,pid:focus==='client'?'':project?.id||'',focus,c,p,summary:raw.trim(),ts:t.ts}
 if(!cid||(!d.pid&&focus!=='client'))d.loose=true
 return d
}
function pairs(items){
 return '<dl>'+items.filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')+'</dl>'
}
function summary(d){
 const c=d.c
 return `${d.focus!=='project'?pairs([['客户名称',c.name||'待关联'],['行业',c.industry],['联系人',[c.person,c.role,c.phone].filter(Boolean).join(' · ')],['需求摘要',c.need],['痛点',c.pain],['预算',c.budget],['计划',c.time],['标签',c.tags],['下一步',c.next]]):''}
 ${d.focus!=='client'?pairs([['项目',d.p.name||'待关联'],['当前阶段',stages[d.p.stage]],['最新进展',d.p.progress]]):''}`
}
function assetTurn(t){
 if(t.state==='saved')return `<div class="notice"><div class="row">${icon('check')}<b>${t.loose?'已保存至未归档':'已确认并保存'}</b></div><small>${stamp(t.saved)} · ${esc(t.loose?'可稍后关联':t.label)}</small><div class="row">${t.loose?button('inbox','查看未归档','flat red'):button('viewC','查看客户','flat red',t.cid)+(t.pid?button('viewP','查看项目','flat red',t.pid):'')}</div></div>`
 const d=t.d
 const who=d.loose?'未归档，稍后再关联':[cust(d.cid)?.name,d.pid&&proj(d.pid)?.name].filter(Boolean).join(' / ')
 return `<div class="panel confirm">
 <div class="spread"><b class="red">${({client:'客户资料',project:'项目进展',both:'客户资料与项目进展'})[d.focus]} · 待确认</b>${button('correct','修改','flat',t.id)}</div>
 ${summary(d)}
 <div class="dest"><small>建议归属</small><p>${esc(who)}</p></div></div>
 ${button('commit',d.loose?'确认保存为未归档':'确认并保存','btn primary full space',t.id)}
 <div class="actions">${button('change','改绑','btn',t.id)}${button('skip','暂不保存','btn',t.id)}</div>`
}
function mergeRecord(d,now){
 const c=cust(d.cid),p=proj(d.pid)
 if(!c||(d.focus!=='client'&&(!p||p.cid!==c.id)))throw Error('请选择匹配的客户和项目')
 if(d.focus!=='project'){
   for(const k of Object.keys(customerFields)){
    if(k==='name'||!d.c[k])continue
    c[k]=k==='tags'?combine(c[k],d.c[k]):d.c[k]
   }
 }
 c.at=Math.max(now,c.at+1);c.summary=d.summary
 c.notes=[{at:now,text:d.summary},...(c.notes||[])].slice(0,30)
 markCustomerChanged(c)
 if(p&&d.focus!=='client'){
   p.history=[{at:p.at,progress:p.progress,stage:p.stage},...(p.history||[])]
   p.stage=d.p.stage;p.progress=d.p.progress;p.at=now
 }
}
function commit(t){
 if(t.state!=='confirm')return
 const d=t.d,now=Date.now()
 if(d.loose)db.inbox.push({...d,at:now,id:t.id})
 else {try{mergeRecord(d,now)}catch(e){return toast(e.message)}}
 Object.assign(t,{state:'saved',saved:now,cid:d.cid,pid:d.pid,loose:d.loose,label:[cust(d.cid)?.name,proj(d.pid)?.name].filter(Boolean).join(' / ')})
 render('end')
}
function assetsHTML(){
 const client=tab==='people',item=client?cust(detail):proj(detail)
 if(item)return client?customerHTML(item):projectHTML(item)
 const name=client?'客户':'项目'
 const query=client?customerView.query:''
 return `<div class="row"><label class="search grow">${icon('search',18)}<input id="filter" type="search" aria-label="搜索${name}" placeholder="${client?'搜索客户名称、单位或标签':'搜索项目、单位或进展'}" value="${esc(query)}"></label>${button('create',icon('plus',20),'circle',tab,'新建'+name)}</div>
 ${client?`<div class="customer-filters space">${Object.entries(customerFilterFields).map(([key,{label}])=>`<select class="field" data-customer-filter="${key}" aria-label="${label}">${options(customerFilterOptions(db.customers,key,customerView.filters[key]),customerView.filters[key])}</select>`).join('')}</div>`:''}
 <div class="spread space"><small id="count"></small>${button('inbox',icon('store',16)+' 未归档 '+db.inbox.length,'flat '+(db.inbox.length?'red':'sub'))}</div>
 <div id="entries" class="stack">${assetList(query)}</div>`
}
function assetList(query){
 const client=tab==='people',data=client?db.customers:db.projects
 const search=simple(query)
 const filtered=data.filter(x=>client
  ? matchesCustomerFilters(x,customerView.filters)&&simple([x.name,x.person,x.tags,x.industry,x.phone,x.region,x.manager].join(' ')).includes(search)
  : simple([x.name,cust(x.cid)?.name,x.progress,stages[x.stage]].join(' ')).includes(search)).sort((a,b)=>b.at-a.at)
 queueMicrotask(()=>{if($('#count'))$('#count').textContent=filtered.length+' '+(client?'位客户':'个项目')})
 if(!filtered.length)return '<p class="notice space">没有找到匹配项</p>'
 return filtered.map(x=>{
  if(!client)return projectTile(x)
  const p=projectsOf(x.id)[0]
  const assignment=[x.region,x.manager].filter(Boolean).join(' · ')
  return button('viewC',`<span class="avatar">${esc((x.person||x.name)[0])}</span><span class="grow"><strong>${esc(x.person||x.name)}</strong><small>${esc(x.person?x.name:(x.industry||'待补充联系人'))}</small>${assignment?`<small>${esc(assignment)}</small>`:''}</span>${p?badge(p.stage):'<small>暂无项目</small>'}${icon('chev',15)}`,'tile row contact',x.id)
 }).join('')
}
function badge(i){return `<span class="tag ${i<6?'active':''}">${stages[i]}</span>`}
function projectTile(p){return button('viewP',`<span class="spread"><strong>${esc(p.name)}</strong>${badge(p.stage)}</span><small>${esc(cust(p.cid).name)}</small><span class="clip">${esc(p.progress)}</span>`,'tile',p.id)}
function topItem(x,sub){
 return `<div class="row"><div class="grow"><h2>${esc(x.name)}</h2><small>${esc(sub)}</small></div>${button('edit',icon('edit',17)+' 编辑','flat red',x.id)}</div>`
}
function customerHTML(c){
 const recommended=recommendCustomerService(c,list)
 return `<div class="stack">
  <section class="panel focus">${topItem(c,[c.person,c.role,c.industry].filter(Boolean).join(' · '))}
   <div class="row wrap space">${tokens(c.tags).map(x=>'<span class="tag">'+esc(x)+'</span>').join('')}</div>
  </section>
  <section class="panel"><h3>基本资料</h3>${pairs([['地区',c.region||'未分配'],['责任客户经理',c.manager||'未分配'],['联系电话',c.phone||'待补充'],['客户痛点',c.pain],['需求摘要',c.need||'待补充'],['预算范围',c.budget||'待确认'],['计划时间',c.time||'待确认']])}</section>
  <section class="panel"><h3>已办业务</h3><p>${esc(c.services||'暂无已办业务')}</p></section>
  <section class="panel customer-recommendation" aria-label="推荐后续服务"><h3>推荐后续服务</h3>
   ${recommended.name?`<strong>${esc(recommended.name)}</strong>`:''}
   ${pairs([['推荐理由',recommended.reason],['下一步建议',recommended.next]])}
  </section>
  <div class="spread"><h3>关联项目</h3>${button('create','＋ 新建项目','flat red','folder')}</div>
  ${projectsOf(c.id).map(projectTile).join('')||'<small>暂无关联项目</small>'}
  <div class="ask"><b>最近对话摘要</b><p>${esc(c.summary||'暂无对话记录')}</p><small>${stamp(c.at)} 更新</small></div>
  <div class="panel"><h3>待办事项</h3><p>${esc(c.next||'暂无待办')}</p></div>
  ${button('update','用对话更新客户资料','btn primary',c.id)}${button('list','返回客户列表')}
 </div>`
}
function projectHTML(p){
 const c=cust(p.cid)
 return `<div class="stack">
 <section class="panel focus">${topItem(p,c.name)}<div class="spread space">${badge(p.stage)}<small>${stamp(p.at)} 更新</small></div></section>
 <div class="spread"><h3>阶段进度</h3>${button('stage','编辑当前阶段','flat red',p.id)}</div>
 <div class="progress">${stages.slice(0,7).map((s,i)=>`<div class="${p.stage<7&&p.stage>=i?'done':''}"><i></i>${s.replace('/','').slice(0,2)}<br>${s.replace('/','').slice(2)}</div>`).join('')}</div>
 <section class="panel"><h3>最新进展</h3><p>${esc(p.progress)}</p><small>${stamp(p.at)}</small></section>
 ${button('update','用对话更新项目进展','btn primary',p.id)}
 ${button('viewC','查看客户资料','btn',p.cid)}
 ${p.history?.length?`<details><summary>过往进展 · ${p.history.length}</summary>${p.history.map(h=>`<div class="notice space"><small>${stamp(h.at)} · ${stages[h.stage]}</small>${esc(h.progress)}</div>`).join('')}</details>`:''}
 ${button('list','返回项目列表','flat sub')}
 </div>`
}
function goDetail(target,id){tab=target;detail=id;render()}
function handleAssets(act,v){
 if(act==='draft'){
  const t=findTurn(v);t.d=t.d||extract(t);t.state='confirm';render('end')
 }else if(act==='commit')commit(findTurn(v))
 else if(act==='skip'){const t=findTurn(v);t.state=t.recommended?'result':'skipped';render('end');toast('未写入档案')}
 else if(act==='viewC'||act==='viewP')goDetail(act==='viewC'?'people':'folder',v)
 else if(act==='list')goDetail(tab,'')
 else if(act==='update'){
  const isC=tab==='people',p=isC?null:proj(v),c=cust(p?.cid||v)
  tab='chat';detail=''
  const type=isC?'client':'project'
  const reference={type,cid:c.id,pid:p?.id||'',name:p?.name||c.name}
  db.threads.unshift({...emptyThread(),mode:type,hint:reference,reference,referenceCleared:false});db.current=0
  render();message.focus()
 }else if(typeof handleForms==='function')handleForms(act,v)
}
function options(items,value,placeholder){
 return (placeholder?'<option value="">'+esc(placeholder)+'</option>':'')+items.map(x=>`<option value="${esc(x.id)}" ${String(x.id)===String(value)?'selected':''}>${esc(x.name)}</option>`).join('')
}
function field(label,key,html){return `<label class="control" for="${key}"><span>${esc(label)}</span>${html}</label>`}
function select(label,key,items,value,placeholder=''){
 return field(label,key,`<select class="field" name="${key}" id="${key}">${options(items,value,placeholder)}</select>`)
}
function binding(cid='',pid=''){
 return `<div class="stack">${select('归属客户','owner',db.customers,cid,'选择客户')}${select('归属项目','link',projectsOf(cid),pid,'仅关联客户')}</div>`
}
function bindChange(){
 $('#owner').onchange=()=>{$('#link').innerHTML=options(projectsOf($('#owner').value),'','仅关联客户')}
}
function inbox(){
 if(!db.inbox.length)return show('未归档','<p class="notice space">暂无未归档记录。没有明确归属时，可以先保存在这里。</p>')
 show('未归档',`<div class="spread space"><small>勾选属于同一客户的记录</small>${button('all','全选','flat red')}</div>
 <div class="stack records">${db.inbox.map(d=>`<label class="row panel"><input type="checkbox" value="${d.id}"><span class="grow"><b>${esc(d.c.name||d.p.name||'待关联')}</b><small>${stamp(d.at)}</small><span>${esc(d.summary)}</span></span></label>`).join('')}</div>
 <div class="space">${binding()}</div>
 <p class="sub space">项目进展需选择项目。按记录顺序写入，较新的内容会更新相同字段。</p>
 ${button('bindmany','确认关联 0 条','btn primary full space')}`,'inbox')
 bindChange()
 $('.records').onchange=refreshSelected;refreshSelected()
}
function refreshSelected(){
 const n=sheet.querySelectorAll('input:checked').length
 const b=$('[data-act="bindmany"]')
 b.disabled=!n;b.textContent='确认关联 '+n+' 条'
 $('[data-act="all"]').textContent=n===db.inbox.length?'取消全选':'全选'
}
function rebind(d,cid,pid){
 const next=structuredClone(d)
 if(!cid){next.loose=true;next.cid=next.pid='';return next}
 next.cid=cid;next.loose=false;next.c.name=cust(cid).name
 if(d.focus==='project'&&!pid)throw Error('请选择归属项目')
 if(pid&&proj(pid)?.cid!==cid)throw Error('客户和项目不匹配')
 next.pid=pid
 if(d.focus==='both'&&!pid){next.focus='client';next.canLinkProject=true}
 if(pid&&d.canLinkProject)next.focus='both'
 if(d.focus==='client'&&pid){next.canLinkProject=true;next.focus='both'}
 if(pid){
   next.p.name=proj(pid).name
   if(!d.phaseSet&&d.pid!==pid)next.p.stage=phase(d.summary,proj(pid).stage)
 }
 return next
}
function batch(){
 const ids=[...sheet.querySelectorAll('input:checked')].map(e=>e.value)
 const cid=$('#owner').value,pid=$('#link').value
 if(!cid)return toast('请选择归属客户')
 const records=db.inbox.filter(r=>ids.includes(r.id))
 if(!pid&&records.some(r=>r.focus!=='client'))return toast('请为进展记录选择归属项目')
 if(records.some(d=>d.c.name&&d.c.name!==cust(cid).name)&&!$('#acceptMove')?.checked){
  if(!$('#acceptMove'))$('[data-act="bindmany"]').insertAdjacentHTML('beforebegin','<label class="row space"><input type="checkbox" id="acceptMove">确认将不同单位的记录关联到所选客户</label>')
  return toast('请核对原单位与新归属')
 }
 try{
  const work=records.map(d=>rebind(d,cid,d.focus==='client'?'':pid))
  for(const d of work){
   if(d.pid&&!d.phaseSet)d.p.stage=phase(d.summary,proj(pid).stage)
   mergeRecord(d,Date.now())
   for(const h of db.threads){
    const t=h.turns.find(x=>x.id===d.id)
    if(t)Object.assign(t,{loose:false,cid,pid:d.pid,label:[cust(cid).name,proj(d.pid)?.name].filter(Boolean).join(' / ')})
   }
  }
  db.inbox=db.inbox.filter(d=>!ids.includes(d.id));hide();render('end');toast('已关联 '+ids.length+' 条记录')
 }catch(e){toast(e.message)}
}
function startThread(){
 hide();closeDrawer();tab='chat';detail=''
 db.current=0
 if(thread().turns.length||thread().input)db.threads.unshift(emptyThread())
 thread().mode='';thread().hint=null;render()
}
 function historySheet(){
 const items=db.threads.map((h,i)=>h.turns.length||h.input?button('resume',`<span class="clip">${esc(h.turns[0]?.text||h.input)}</span><small>${h.turns.length?stamp(h.turns.at(-1).ts):'草稿'} · ${h.turns.length} 条消息</small>`,'tile',i):'').join('')
 show('历史对话',`${hasModel()?`<div class="notice space"><div class="spread"><b>${db.offline?'联通产品库':'联宝智能分析'}</b>${button('toggle',db.offline?'启用智能分析':'使用产品库','flat red')}</div><small>对话内容会经过隐私遮盖后用于需求分析。</small></div>`:'<div class="notice space"><b>联宝业务助手</b><small>对话和客户档案会保存在当前工作台。</small></div>'}<div class="row space">${button('new',icon('plus',16)+' 新对话','btn grow')}${button('catalog',icon('grid',16)+' 产品分类','btn grow')}</div><div class="stack space">${items||'<small>还没有历史对话</small>'}</div>`,'history')
}
function handleForms(act,v){
 if(act==='retry')return finishTurn(findTurn(v))
 if(act==='attachments')return attachmentMenu()
 if(act==='pickImage')return chooseAttachment('image')
 if(act==='pickCamera')return chooseAttachment('camera')
 if(act==='pickFile')return chooseAttachment('file')
 if(act==='removeAttachment'){
  thread().attachments=(thread().attachments||[]).filter(item=>item.id!==v)
  const preview=attachmentPreviews.get(v)
  if(preview){URL.revokeObjectURL(preview);attachmentPreviews.delete(v)}
  render('keep');return
 }
 if(act==='toggle'){db.offline=!db.offline;save();historySheet();return}
 if(act==='new')return startThread()
 if(act==='tools'||act==='history'){openDrawer();return}
 if(act==='resume'){hide();closeDrawer();db.current=+v;drawerFilter='';render('end');return}
 if(act==='inbox')return inbox()
 if(act==='all'){
  const boxes=Array.from(sheet.querySelectorAll('.records input')),want=boxes.some(x=>!x.checked)
  boxes.forEach(x=>x.checked=want);refreshSelected();return
 }
 if(act==='bindmany')return batch()
 if(act==='change'){
  const d=findTurn(v).d
  show('调整归属',`<div class="space">${binding(d.cid,d.pid)}</div><p class="sub space">此处只调整建议，回到待确认卡片后再保存。</p>${button('useOwner','使用此归属','btn primary full space',v)}${button('loose','保留为未归档','btn full space',v)}`,'owner')
  bindChange();return
 }
 if(act==='loose'||act==='useOwner'){
  const t=findTurn(v),cid=$('#owner').value,pid=$('#link').value
  if(act==='useOwner'&&!cid)return toast('请选择归属客户')
  try{t.d=rebind(t.d,act==='loose'?'':cid,pid);hide();render('end')}catch(e){toast(e.message)}
  return
 }
 if(typeof editAction==='function')editAction(act,v)
}
const stagesForSelect=stages.map((name,id)=>({id,name}))
function inputField(k,label,value='',area=false,locked=false){
 const attrs=`class="field" id="${k}" name="${k}" maxlength="${area?2000:180}" ${locked?'readonly':''}`
 return field(label,k,area?`<textarea ${attrs}>${esc(value)}</textarea>`:`<input ${attrs} value="${esc(value)}" ${k==='phone'?'type="tel"':''}>`)
}
function cFields(c,draft=false){
 return Object.entries(customerFields).filter(([k])=>!draft||!['services','name','region','manager'].includes(k)).map(([k,label])=>inputField(k,label,c[k],['pain','need','next','services'].includes(k))).join('')
}
function pFields(p,draft=false){
 return (draft?'':inputField('pname','项目名称',p.name)+select('客户','cid',db.customers,p.cid,'选择客户'))+
 select('当前阶段','phase',stagesForSelect,p.stage??0)+inputField('progress','最新进展',p.progress,true)
}
function form(title,fields,cta,accept){
 show(title,`<form id="editor" class="stack space" autocomplete="off">${fields}<button type="submit" class="btn full primary">${cta}</button></form>`,'editor')
 $('#editor').onsubmit=e=>{
   e.preventDefault()
   const values=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]))
   accept(values)
 }
}
function editAction(act,v){
 if(act==='stage'){
   const p=proj(v)
   return show('编辑当前阶段',`<div class="stack space">${stages.map((s,i)=>button('setStage',s+(i===p.stage?icon('check'):''),'btn '+(i===p.stage?'primary':''),i)).join('')}</div>`,'stage')
 }
 if(act==='setStage'){
   const p=proj(detail)
   if(p.stage!==+v){
    p.history=[{at:p.at,stage:p.stage,progress:p.progress},...(p.history||[])]
   p.stage=+v
   const c=cust(p.cid)
   p.at=c.at=Math.max(Date.now(),c.at+1)
   markCustomerChanged(c)
   }
   hide();render();return
 }
 if(act==='correct'){
   const t=findTurn(v),d=t.d
   const fields=(d.focus!=='project'?(d.cid?'':inputField('name','单位名称',d.c.name))+cFields(d.c,true):'')+
     (d.focus!=='client'?(d.pid?'':inputField('pname','项目名称',d.p.name))+pFields(d.p,true):'')
   return form('修改待确认内容',fields,'更新卡片',values=>{
    for(const k of Object.keys(customerFields))if(k in values)d.c[k]=values[k]
    if('progress' in values){
     if(!values.progress)return toast('请补充进展')
     if(values.pname)d.p.name=values.pname
     d.p.progress=values.progress;d.p.stage=+values.phase;d.phaseSet=true
    }
    hide();render('end')
   })
 }
 if(act!=='create'&&act!=='edit')return
 const creating=act==='create',client=(creating?v:tab)==='people'
 if(client){
   return form(creating?'新建客户':'编辑客户',cFields(creating?{}:cust(v)),'保存客户',fields=>{
    const old=creating?null:cust(v)
    if(!fields.name)return toast('请填写单位名称')
    if(db.customers.some(c=>c.name===fields.name&&c.id!==old?.id))return toast('该单位已存在，请直接编辑')
    const c=old||{id:uid()}
    Object.assign(c,fields,{at:Math.max(Date.now(),(c.at||0)+1)})
    if(!old)db.customers.unshift(c)
    markCustomerChanged(c)
    hide();goDetail('people',c.id)
   })
 }
 const old=creating?null:proj(v)
 form(creating?'新建项目':'编辑项目',pFields(old||{cid:tab==='people'?detail:''}),'保存项目',fields=>{
   if(!fields.pname||!fields.cid)return toast('请填写项目名称并选择客户')
   if(projectsOf(fields.cid).some(p=>p.name===fields.pname&&p.id!==old?.id))return toast('这个客户已有同名项目')
   const p=old||{id:uid()}
   if(old&&(p.progress!==fields.progress||p.stage!==+fields.phase))p.history=[{at:p.at,stage:p.stage,progress:p.progress},...(p.history||[])]
   Object.assign(p,{name:fields.pname,progress:fields.progress||'暂无进展',stage:+fields.phase,cid:fields.cid,at:Date.now()})
   if(!old)db.projects.unshift(p)
   const c=cust(p.cid)
   c.at=Math.max(p.at,c.at+1)
   markCustomerChanged(c)
   hide();goDetail('folder',p.id)
 })
}
