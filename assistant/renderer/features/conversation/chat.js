const modes={client:'输入客户资料或沟通纪要…',project:'输入项目名称和最新进展…',need:'描述客户的业务需求…',more:'补充本次需求…',knowledge:'咨询联通业务、产品或办理要点…'}
const sample='巩义市某街道办想提升政务通信和远程监控，通知电话常被拒接，回访需要录音，还想查看没有宽带的值守点。'
const knowledgeRules=[
 {match:/^(你好|您好|嗨|哈喽|在吗|早上好|下午好)/,type:'chat',title:'联宝客户经理助手',answer:'你好，我是联宝。可以陪你咨询联通业务、澄清客户需求、推荐产品，也能把沟通内容整理成客户和项目档案。',points:['先说客户场景，我会帮你拆解需求','推荐前可以逐项确认网络、数量和预算','确认后的信息会沉淀到客户与项目中']},
 {match:/(你能做什么|怎么使用|有哪些能力|介绍一下你)/,type:'chat',title:'联宝可以协助客户经理完成什么',answer:'我可以把一次客户沟通串成完整的跟进动作，从业务咨询到方案推荐，再到客户资料和项目进展沉淀。',points:['联通业务知识咨询','选择题式需求澄清','产品匹配与依据查看','客户、项目和下一步动作记录']},
 {match:/(什么是|介绍|能做什么|包含哪些|怎么用).*(云犀|云录音)|云犀(是什么|能做什么|包含哪些)/,title:'云犀业务知识',answer:'云犀是面向企业和政企服务团队的通话管理能力集合，可以围绕通话留痕、服务分析、呼叫控制和录音检索搭建一套可跟进的工作流程。',points:['云录音用于通话留痕和回访复盘','数据看板用于查看服务与通话指标','AI数析和 AI 云助理用于辅助分析和检索'],ids:['record','dashboard','aiassistant']},
 {match:/(什么是|介绍|怎么用|办理).*(企业名片)|企业名片(是什么|怎么用)/,title:'企业名片业务知识',answer:'企业名片会在联通号码外呼时展示单位身份，帮助居民识别政务或企业来电，适合通知触达、回访和服务外呼场景。',points:['支持主叫、被叫名片和通话后的短信','签名与正文需要按规范审核','办理前要核对号码类型和月通知量'],ids:['card']},
 {match:/(什么是|介绍|怎么用|适合什么).*(5G CPE|CPE)|5G CPE(是什么|适合什么)/,title:'5G CPE 业务知识',answer:'5G CPE 可以把移动网络转换为室内 Wi-Fi，适合临时办公、工地、展会和不便布线的多人上网场景。',points:['先确认现场 5G/4G 信号和预计并发','适合需要多人共享网络的临时场地','正式报价前建议完成现场网络实测'],ids:['cpe']},
 {match:/(互联网专线.*MPLS|MPLS.*互联网专线|专线和 VPN|专线与 VPN|区别.*专线)/,title:'专线与 VPN 业务知识',answer:'互联网专线主要解决稳定的办公出口和公网访问，MPLS VPN 更适合总部分支、门店或多地节点之间的内网互联。两者可以按客户的网络拓扑组合规划。',points:['固定公网地址和独享带宽优先评估互联网专线','总部与分支互联优先梳理 MPLS VPN 节点','报价前需要确认地址、带宽和节点数量'],ids:['line','vpn']}
]
function lookupKnowledge(text){
 const value=String(text||'').trim()
 return knowledgeRules.find(rule=>rule.match.test(value))||null
}
function intro(){
 return `<div class="intro">
 <div class="hi row"><span class="brand-logo">${logoSvg}</span><span>你好，我是联宝</span></div>
 <h1>把客户需求变成可跟进的联通方案。</h1>
 ${button('sample',`<span class="spread"><span>街道办想提升政务通信和远程监控</span>${icon('enter',17)}</span><span class="sub">试试这个例子，看看有哪些产品适合</span>`,'example')}
 <div class="subhead">快捷开始</div>
 <div class="quick">${[['need','chat','描述客户需求'],['knowledge','note','问联通业务'],['catalog','search','查找适合的产品'],['client','people','整理客户资料'],['project','folder','记录项目进展']].map(([id,i,label])=>button(id==='catalog'?id:'mode',icon(i,17)+label,'quicklink',id)).join('')}</div>
 </div>`
}
const questions=[
 {title:'这个客户更关注哪类问题？',items:[['政务身份展示与通知','card'],['通话记录、服务分析和回访','record,aidata,aiassistant'],['现场远程视频监控','camera']]},
 {title:'客户主要想解决什么问题？',items:[['电话接通与通话管理','card,record'],['手机套餐和办公网络','mobile,ftto'],['专线、异地互联或上云','line,vpn,cloud'],['远程监控、消防或调度','camera,smoke,radio'],['临时场地或出差上网','cpe,wifi']]},
 {title:'现场有哪些网络条件？',items:[['有固定宽带','ftto'],['没有宽带，有移动信号','cpe'],['网络情况还没确认','']]},
 {title:'还需要一起考虑哪些能力？',multi:true,items:[['固定公网地址','line'],['防护与清洗','sec'],['总部与分支互联','vpn'],['云资源互通','cloud'],['只考虑原需求','-']]},
 {title:'客户更看重哪一点？',items:[['先解决当前问题',''],['控制预算',''],['后续方便扩展','']]}
]
function askIndex(text,ids){
 if(!ids.length)return 1
 if(ids.some(x=>['card','record','video','control','aidata','aiassistant','dashboard'].includes(x)))return 0
 if(ids.some(x=>['line','vpn','sec','cloud'].includes(x)))return 3
 if(ids.some(x=>['camera','ftto','wifi','cpe','dongle','smoke'].includes(x)))return 2
 return 4
}
function choice(t){
 const q=questions[t.q]
 return `<div class="ask">${q.title}<small>可随时补充说明</small></div>
 <div class="sub">${q.multi?'可多选':'选择一项'}</div>
 <div class="stack options ${q.multi?'multi':''}">${[...q.items,['其他 / 补充说明']].map(([label],i)=>`<button class="opt" aria-pressed="${t.chosen.includes(i)}" data-act="option" data-v="${i}"><span class="ring"></span>${esc(label)}</button>`).join('')}
 ${t.other?`<textarea class="field" id="extra" placeholder="输入其他需求…" maxlength="600" aria-label="补充说明">${esc(t.extra)}</textarea>`:''}
 ${q.multi||t.other?button('proceed','下一步','btn primary full'):''}</div>`
}
function productRow(id,t){
 const p=quote(products[id],t?.text)
 return button('product',`<span class="grow"><strong>${esc(p.name)}</strong><span class="price">${esc(p.price)}</span></span><span class="details">查看详情${icon('chev',15)}</span>`,'product',id+'|'+(t?.id||''))
}
function productDetail(param){
 const [id,turnId]=param.split('|')
 const p=quote(products[id],findTurn(turnId)?.text); if(!p)return
 show(p.name,`<div class="red price">参考价　${esc(p.price)}</div>
 <h3 class="caption">推荐理由</h3><p>${esc(p.reason)}</p>
 <h3 class="caption">适用档位</h3><p>${esc(p.detail)}</p>
 <h3 class="caption">依据与限制</h3><p>${esc(p.limit)}</p>
 <div class="source">${p.page?'《巩义机构产业-产品梳理》 第 '+p.page+' 页':''}${p.page&&p.sheet?'<br>':''}${p.sheet?'《联网业务产品手册20261112》<br>'+esc(p.sheet):''}</div>
 <h3 class="caption">下一步</h3><p>${esc(p.check)}</p>${button('consult','在对话里问这款产品','btn full primary space',id)}`,'product')
}
function archiveActionLabel(t){
 if(t?.mode==='project')return '整理成项目档案'
 if(t?.mode==='client')return '整理成客户档案'
 return '存入档案'
}
function catalog(filter=''){
 catalogGroup=filter;catalogQuery=''
 show('产品分类',productCatalogHTML(catalogQuery,catalogGroup),'catalog')
}
function result(t){
 return `${t.answer?'<div class="reply">'+esc(t.answer)+'</div>':''}
 <div class="stack">${t.ids.map(id=>productRow(id,t)).join('')}</div>
 ${t.ids.length?`<div class="notice space"><b>还需要确认</b><small>${esc(t.gap||'预算、设备数量、预计办理时间')}</small></div>`:'<p class="notice">现有资料还无法匹配。请补充使用场景，或先记录客户需求。</p>'}
 <div class="spread">${button('catalog',icon('grid',16)+' 产品分类','flat sub')}<small>${t.via||'联通产品库'} · 依据可追溯</small></div>
 <div class="actions">${button('draft',archiveActionLabel(t),'btn primary',t.id)}${button('mode','继续追问','btn','more')}</div>`
}
function knowledgeTurn(t){
 const k=t.knowledge||{}
 return `<section class="knowledge-card"><div class="spread"><span class="knowledge-kicker">${k.type==='chat'?'联宝助手':'联通业务知识'}</span><span class="tag active">${k.type==='chat'?'在线':'已整理'}</span></div><h3>${esc(k.title||'业务知识')}</h3><p>${esc(k.answer||'')}</p>${k.points?.length?`<ul>${k.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>${k.ids?.length?`<div class="subhead space">相关产品</div><div class="stack">${k.ids.map(id=>productRow(id,t)).join('')}</div>`:''}<div class="actions">${button('mode','继续咨询','btn primary','knowledge')}${button('catalog',icon('grid',16)+' 产品库','btn')}</div>`
}
function turnHTML(t){
 return `<section class="turn"><div class="user">${esc(t.text||'请结合附件帮我分析')}${t.attachments?.length?attachmentTurnHTML(t.attachments):''}</div>${t.choice?'<div class="reply sub">'+esc(questions[t.q]?.title)+'</div><div class="user">'+esc(t.choice)+'</div>':''}
 ${t.state==='ask'?choice(t):t.state==='loading'?'<p class="notice" role="status">正在核对产品资料…</p>':t.state==='result'?result(t):t.state==='knowledge'?knowledgeTurn(t):t.state==='skipped'?'<small>未保存</small>':t.state==='retry'?button('retry','重新分析','btn',t.id):assetTurn(t)}</section>`
}
function sendText(text){
 const h=thread()
 if(last()?.state==='loading')return
 if(last()?.state==='ask'){last().extra=text;h.input='';message.blur();return resolveChoice(last())}
 const attachments=h.attachments||[]
 const t={id:uid(),text,attachments,mode:h.mode,hint:h.reference||h.hint,chosen:[],extra:'',state:'ask',ts:Date.now()}
 h.input='';h.hint=h.reference||null
 h.attachments=[]
 if(!h.reference)h.mode=''
 h.turns.push(t)
 const knowledge=lookupKnowledge(text)
 if(knowledge){t.knowledge=knowledge;t.ids=knowledge.ids||[];t.state='knowledge';save();render('end');return}
 t.ids=rank(text)
 t.q=askIndex(text,t.ids)
 message.blur()
 if(typeof prepareTurn==='function'&&prepareTurn(t,h))return
 render('end')
}
function resolveChoice(t){
 const q=questions[t.q]
 const picked=t.chosen.map(i=>q.items[i]).filter(Boolean)
 t.choice=[...picked.map(a=>a[0]),t.extra.trim()].filter(Boolean).join('，')
 if(!t.choice)return toast('请选择一项或补充说明')
 const add=picked.flatMap(a=>a[1].split(',')).filter(k=>products[k])
 if(t.q===2&&(t.ids.includes('camera')||t.ids.includes('wifi')))add.length=0
 const merged=[...new Set([...rank(t.extra),...add,...t.ids])]
 t.ids=merged.slice(0,3)
 if(t.q===0&&t.ids.includes('camera')&&t.ids.includes('record')&&t.ids.includes('card'))t.ids=[...new Set([...add,'card','record','camera'])].slice(0,3)
 return finishTurn(t)
}
function handleChat(act,v,b){
 if(act==='sample')return sendText(sample)
 if(act==='option'){
   const t=last(),q=questions[t.q],i=+v
   if(i===q.items.length){t.other=!t.other;if(!t.other)t.extra='';render('end');const f=$('#extra');if(f){f.focus();f.oninput=()=>{t.extra=f.value;save()}}return}
   if(!q.multi){t.chosen=[i];return resolveChoice(t)}
   const none=q.items.length-1
   t.chosen=t.chosen.includes(i)?t.chosen.filter(x=>x!==i):i===none?[i]:[...t.chosen.filter(x=>x!==none),i]
   document.querySelectorAll('.multi .opt').forEach((o,j)=>o.setAttribute('aria-pressed',t.chosen.includes(j)))
   save();return
 }
 if(act==='proceed')return resolveChoice(last())
 if(act==='catalog')return catalog(categories.includes(v)?v:'')
 if(act==='productGroup'){catalogGroup=categories.includes(v)?v:'';if(tab==='product'){render('keep');return}return catalog(catalogGroup)}
 if(act==='product')return productDetail(v)
 if(act==='mode'){thread().mode=v;render('end');message.focus();return}
 if(act==='consult'){hide();if(last()?.state==='ask')startThread();tab='chat';thread().input=products[v].name+'，';thread().mode='more';render('end');message.focus();return}
 return false
}
const hasModel=()=>document.body.dataset.model==='deepseek'
function mask(text,t){
 let value=text
 const d=extract(t)
 for(const name of [d.c.name,d.c.person,...db.customers.flatMap(c=>[c.name,c.person])].filter(x=>x?.length>=2)){
  value=value.split(name).join('某单位')
 }
 return value.replace(/(?:联系人|对接人|负责人|姓名)[是为：:\s]*[^\s,，。；]{1,10}/g,'联系人已隐去')
  .replace(/[\u4e00-\u9fa5]{1,2}(?:经理|主任|先生|女士|老师|总监)/g,'某联系人')
  .replace(/\d[\d\s-]{6,}\d/g,'[号码]').replace(/[a-zA-Z0-9._+-]+@[\w.-]+/g,'[邮箱]')
}
function prepareTurn(t,h){
 const prior=h.turns.at(-2)
 const asking=/推荐|怎么|选哪|能否|多少|如何|咨询|[?？]/.test(t.text)
 const progress=/项目|报价|合同|签约|交付|验收|施工|暂停|中标|阶段|进展|已发方案/.test(t.text)
 const note=/记一下|记一笔|记录一下|帮我记|记录项目|整理客户|更新|跟进了|联系人|已报价|已签|签约了|已完成|预算改为|约了|已提交|已发送|已交付|已验收|进入|暂缓|暂停|提交了|计划下周|安排了/.test(t.text)
 const assetsOnly=t.mode==='project'||t.mode==='client'||(!t.mode&&!asking&&(note||(!t.ids.length&&/预算|下一步|联系人|电话是|拜访|谈了/.test(t.text))))
 const prev=prior?.state==='saved'&&!prior.loose?prior:(prior?.state==='skipped'?null:prior?.d)
 if(!t.hint&&!h.referenceCleared&&prev?.cid&&!prev.loose&&(!t.ids.length||t.mode==='more')&&!/另一|新客户/.test(t.text)){
  t.hint={cid:prev.cid,pid:prev.pid}
 }
 if(assetsOnly){
   if(!t.mode)t.mode=progress&&/联系人|预算|行业/.test(t.text)?'both':progress?'project':'client'
   t.assetOnly=true
   finishTurn(t);return true
 }
 const direct=/多少钱|价格|资费|哪些限制|办理条件|怎么收费|收费标准|有什么区别|如何办理|介绍一下|包含什么|多少分钟/.test(t.text)
 if(t.mode==='more'||direct&&t.ids.length||prior?.ids?.length&&/^(那|如果|还有|是否|第[一二三]|它|这个|价格|哪个|能否|上面|需要什么|多少钱|给我比较)/.test(t.text)){
   if(prior?.ids?.length){
    t.previous=prior.text.slice(0,450)
    const nth='一二三'.indexOf(t.text.match(/第([一二三])/ )?.[1]||'无')
    if(!t.ids.length)t.ids=prior.ids[nth]?[prior.ids[nth]]:prior.ids.slice()
   }
   if(t.ids.length||t.previous){
    t.follow=true;finishTurn(t);return true
   }
 }
 return false
}
function finalise(t){
 t.d=extract(t)
 if(!t.assetOnly){
  t.recommended=true
  const first=t.ids.length?quote(products[t.ids[0]],t.text):null
  if(t.follow&&first){
   if(/资费|报价|多少钱|收费|价格|套餐|分钟/.test(t.text))t.answer=first.detail
   else if(/限制|条件|办理/.test(t.text))t.answer=first.limit
   else if(!t.answer)t.answer=first.reason
  }
  if(!t.gap&&first)t.gap=t.ids.length===1?first.check:'预算、数量和预计办理时间'
 }
 t.state=t.assetOnly?'confirm':'result'
 save()
 if(tab==='chat'&&thread().turns.includes(t))render('end')
}
async function finishTurn(t){
 if(!hasModel()||db.offline){t.via='联通产品库';return finalise(t)}
 t.state='loading';render('end')
 const context=t.previous?'上一问 '+t.previous+'\n':''
 const intent=t.assetOnly?'只整理跟进资料':'产品咨询'
 const attached=attachmentContext(t.attachments)
 const input=mask(intent+'\n'+context+'本次 '+t.text+(t.choice?'\n关注点 '+t.choice:'')+(attached?'\n'+attached:'')+'\n本地候选 '+t.ids.join(','),t)
 const ctl=new AbortController();const timeout=setTimeout(()=>ctl.abort(),15500)
 try{
   const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json','X-Assistant':'h5'},body:JSON.stringify({input}),signal:ctl.signal})
   if(!r.ok)throw Error()
   const m=await r.json()
   if(!Array.isArray(m.ids))throw Error()
   t.meta=m;t.via='联宝智能分析'
   if(!t.assetOnly){
    const safe=m.ids.filter(i=>Object.hasOwn(products,i))
    const specific=t.ids.length>0&&(t.q!==1||!safe.length||t.follow)
    if(t.follow&&rank(t.text).length)t.ids=rank(t.text).slice(0,3)
    else if(!specific&&safe.length)t.ids=safe.slice(0,3)
    else t.ids=[...new Set([...t.ids,...safe])].slice(0,3)
    if(t.follow||t.ids.length===1||!specific)t.answer=m.answer||''
    t.gap=m.gap||''
   }
 }catch{
   t.via='联通产品库'
   if(tab==='chat'&&thread().turns.includes(t))toast('已依据联通产品库完成整理')
 }finally{
   clearTimeout(timeout);finalise(t)
 }
}
