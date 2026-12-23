const modes={client:'输入客户资料或沟通纪要…',project:'输入项目名称和最新进展…',need:'描述客户的业务需求…',more:'补充本次需求…'}
const sample='巩义市某街道办想提升政务通信和远程监控，通知电话常被拒接，回访需要录音，还想查看没有宽带的值守点。'
function intro(){
 return `<div class="intro">
 <div class="hi row"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 36 36"><path fill="#e60012" d="M17 4C8.3 4 2 10 2 18c0 3.7 1.4 6.8 3.9 9.3l-1 5.4 6.8-2C22.5 34.5 32 27.2 32 18S25 4 17 4Z"/><path d="M10 18q7 10 14 0" stroke="white" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="m28 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" stroke="white" stroke-width="1.6" fill="#e60012"/></svg>你好，我可以帮你</div>
 <h1>把客户需求变成可跟进的方案。</h1>
 ${button('sample',`<span class="spread"><span>街道办想提升政务通信和远程监控</span>${icon('enter',17)}</span><span class="sub">试试这个例子，看看有哪些产品适合</span>`,'example')}
 <div class="subhead">快捷开始</div>
 <div class="quick">${[['need','chat','描述客户需求'],['catalog','search','查找适合的产品'],['client','people','整理客户资料'],['project','folder','记录项目进展']].map(([id,i,label])=>button(id==='catalog'?id:'mode',icon(i,17)+label,'quicklink',id)).join('')}</div>
 </div>`
}
const questions=[
 {title:'这个客户更关注哪类问题？',items:[['政务身份展示与通知','card'],['通话记录和客户服务','record'],['现场远程视频监控','camera']]},
 {title:'客户主要想解决什么问题？',items:[['电话接通与通话管理','card,record'],['手机套餐和办公网络','mobile,ftto'],['专线、异地互联或上云','line,vpn,cloud'],['远程监控、消防或调度','camera,smoke,radio'],['临时场地或出差上网','cpe,wifi']]},
 {title:'现场有哪些网络条件？',items:[['有固定宽带','ftto'],['没有宽带，有移动信号','cpe'],['网络情况还没确认','']]},
 {title:'还需要一起考虑哪些能力？',multi:true,items:[['固定公网地址','line'],['防护与清洗','sec'],['总部与分支互联','vpn'],['云资源互通','cloud'],['只考虑原需求','-']]},
 {title:'客户更看重哪一点？',items:[['先解决当前问题',''],['控制预算',''],['后续方便扩展','']]}
]
function askIndex(text,ids){
 if(!ids.length)return 1
 if(ids.some(x=>x==='card'||x==='record'))return 0
 if(ids.some(x=>['line','vpn','sec','cloud'].includes(x)))return 3
 if(ids.some(x=>['camera','ftto','wifi','cpe'].includes(x)))return 2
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
function catalog(filter=''){
 const filtered=list.filter(p=>!filter||p.group===filter)
 show('产品分类',`<div class="row wrap space">${['',...categories].map(c=>button('catalog',c||'全部','btn'+(c===filter?' primary':''),c)).join('')}</div><div class="stack space">${filtered.map(p=>productRow(p.id)).join('')}</div>`,'catalog')
}
function result(t){
 return `${t.answer?'<div class="reply">'+esc(t.answer)+'</div>':''}
 <div class="stack">${t.ids.map(id=>productRow(id,t)).join('')}</div>
 ${t.ids.length?`<div class="notice space"><b>还需要确认</b><small>${esc(t.gap||'预算、设备数量、预计办理时间')}</small></div>`:'<p class="notice">现有资料还无法匹配。请补充使用场景，或先记录客户需求。</p>'}
 <div class="spread">${button('catalog',icon('grid',16)+' 产品分类','flat sub')}<small>${t.via||'本地资料'} · 仅供参考</small></div>
 <div class="actions">${button('draft','整理成待确认卡片','btn primary',t.id)}${button('mode','继续追问','btn','more')}</div>`
}
function turnHTML(t){
 return `<section class="turn"><div class="user">${esc(t.text)}</div>${t.choice?'<div class="reply sub">'+esc(questions[t.q]?.title)+'</div><div class="user">'+esc(t.choice)+'</div>':''}
 ${t.state==='ask'?choice(t):t.state==='loading'?'<p class="notice" role="status">正在核对产品资料…</p>':t.state==='result'?result(t):t.state==='skipped'?'<small>未保存</small>':t.state==='retry'?button('retry','重新分析','btn',t.id):assetTurn(t)}</section>`
}
function sendText(text){
 const h=thread()
 if(last()?.state==='loading')return
 if(last()?.state==='ask'){last().extra=text;h.input='';message.blur();return resolveChoice(last())}
 const t={id:uid(),text,mode:h.mode,hint:h.hint,chosen:[],extra:'',state:'ask',ts:Date.now()}
 h.input='';h.hint=null;h.mode='';h.turns.push(t)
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
 if(!t.hint&&prev?.cid&&!prev.loose&&(!t.ids.length||t.mode==='more')&&!/另一|新客户/.test(t.text)){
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
 if(!hasModel()||db.offline){t.via='本地资料';return finalise(t)}
 t.state='loading';render('end')
 const context=t.previous?'上一问 '+t.previous+'\n':''
 const intent=t.assetOnly?'只整理跟进资料':'产品咨询'
 const input=mask(intent+'\n'+context+'本次 '+t.text+(t.choice?'\n关注点 '+t.choice:'')+'\n本地候选 '+t.ids.join(','),t)
 const ctl=new AbortController();const timeout=setTimeout(()=>ctl.abort(),15500)
 try{
   const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json','X-Assistant':'h5'},body:JSON.stringify({input}),signal:ctl.signal})
   if(!r.ok)throw Error()
   const m=await r.json()
   if(!Array.isArray(m.ids))throw Error()
   t.meta=m;t.via='DeepSeek'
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
   t.via='本地匹配'
   if(tab==='chat'&&thread().turns.includes(t))toast('模型暂时不可用，已用本地资料整理')
 }finally{
   clearTimeout(timeout);finalise(t)
 }
}
