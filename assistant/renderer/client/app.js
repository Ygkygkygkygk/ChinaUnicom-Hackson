const $=s=>document.querySelector(s)
const feed=$('#feed'), message=$('#message'), sheet=$('#sheet'), attachmentInput=$('#attachment-input')
const drawer=$('#drawer'), drawerBackdrop=$('#drawer-backdrop')
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const logoSvg=globalThis.__LINBAO_LOGO__||'<svg viewBox="0 0 128 128" aria-hidden="true"><rect x="14" y="10" width="100" height="108" rx="34" fill="#e60012"/><path d="M34 66c0-18 13-31 30-31h1c17 0 30 13 30 31s-13 31-30 31h-1c-17 0-30-13-30-31Z" fill="#fff"/><circle cx="54" cy="67" r="3.6" fill="#202124"/><circle cx="76" cy="67" r="3.6" fill="#202124"/><path d="M59 81q6 5 12 0" fill="none" stroke="#202124" stroke-width="3" stroke-linecap="round"/></svg>'
const icons={
 chat:'M20.8 11.5c0 5-3.9 8.5-8.9 8.5a10 10 0 0 1-4.1-.85L3 20.5l1.3-4.6a8 8 0 0 1-1.2-4.4C3.1 6.6 7 3 12 3s8.8 3.6 8.8 8.5ZM8 11.7h.1m3.8 0h.1m3.8 0h.1',
 mic:'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm-7-3a7 7 0 0 0 14 0m-7 7v3m-4 0h8',
 people:'M3 20v-1.4C3 15.7 5.5 14 9.2 14s6.2 1.7 6.2 4.6V20M9.2 11.2a3.9 3.9 0 1 0 0-7.8 3.9 3.9 0 1 0 0 7.8ZM16 4a3.8 3.8 0 0 1 0 7.2m1.6 3c2.3.6 3.5 2.2 3.5 4.6V20',
 folder:'M2.5 7V6a2 2 0 0 1 2-2h5l2.5 2.8h7.5a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2zM3 10h18',
 arrow:'M12 19V5m-6 6 6-6 6 6',chev:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',plus:'M12 5v14M5 12h14',
 close:'m6 6 12 12M6 18 18 6',enter:'M6 18 18 6M7 6h11v11',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
 edit:'m4 16 12-12a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20H4zM14 6l4 4M12 20h9',
 clock:'M3 4v5h5M3 9a9 9 0 1 1 0 6M12 7v5l3 2',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 check:'m5 12 4 4 10-10',store:'M4 4h16l2 9v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5zM2 13h6l1 3h6l1-3h6',
 note:'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zm0 0v6h6M8 12h7m-7 4h5',
 photo:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm3 3h.1M3 17l4.5-4.5 3.5 3.5 2.5-2.5L21 21',
 camera:'M5 7h3l1.3-2h5.4L16 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm7 3.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z',
 bars:'M4 19v-5m7 5V9m7 10V4',menu:'M4 8h16M4 16h16'
}
function icon(k,size=19){return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`}
function button(act,text,cls='btn',arg='',label=''){return `<button type="button" class="${cls}" data-act="${act}" data-v="${esc(arg)}" ${label?'aria-label="'+esc(label)+'"':''}>${text}</button>`}
function toast(text){$('#toast').textContent=text;clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>$('#toast').textContent='',2600)}
function zoom(){document.documentElement.style.setProperty('--zoom',Math.min(1,(innerHeight-42)/852))}
zoom();window.addEventListener('resize',zoom)
function keyboardFit(){
 const vv=window.visualViewport,el=$('#phone')
 if(!vv||innerWidth>=600||vv.scale>1.01||innerHeight-vv.height<90){el.style.removeProperty('height');el.style.removeProperty('top');return}
 el.style.height=vv.height+'px'
 el.style.top=vv.offsetTop+'px'
 if(document.activeElement===message)feed.scrollTop=feed.scrollHeight
}
window.visualViewport?.addEventListener('resize',keyboardFit)
window.visualViewport?.addEventListener('scroll',keyboardFit)
const storageKey='unicom.assistant.v2'
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
function emptyThread(){return {id:uid(),turns:[],input:'',attachments:[],mode:'',hint:null,reference:null,referenceCleared:false}}
let db,tab='chat',detail='',modal='',beforeModal=null
const customerView={query:'',filters:{region:'',manager:''}}
try{db=JSON.parse(localStorage.getItem(storageKey))}catch{}
if(!db)db={threads:[emptyThread()],customers:[],projects:[],inbox:[],current:0}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(db))}catch{toast('浏览器无法保存，当前记录仅在本页有效')}}
const thread=()=>db.threads[db.current],last=()=>thread().turns.at(-1)
function show(title,body,kind=''){
 if($('#overlay').hidden)beforeModal=document.activeElement
 modal=kind
 sheet.innerHTML=`<div class="spread"><h2>${esc(title)}</h2>${button('close',icon('close',17),'circle','','关闭')}</div>${body}`
 $('#overlay').hidden=false;$('#surface').inert=true;sheet.scrollTop=0;sheet.focus({preventScroll:true})
}
function hide(){
 $('#overlay').hidden=true;$('#surface').inert=false;modal='';sheet.replaceChildren()
 if(beforeModal?.isConnected)beforeModal.focus({preventScroll:true})
}
let drawerOpen=false,drawerFilter=''
function drawerThreadText(h){return h.turns[0]?.text||h.input||'未命名对话'}
function drawerHTML(filter=''){
 const query=String(filter||'').trim().toLocaleLowerCase()
 const threads=db.threads.map((h,i)=>({h,i,text:drawerThreadText(h)})).filter(({h,text})=>{
   if(!h.turns.length&&!h.input)return false
   return !query||text.toLocaleLowerCase().includes(query)
 })
 const items=threads.map(({h,i,text})=>`<button type="button" class="drawer-thread ${i===db.current?'active':''}" data-act="resume" data-v="${i}" ${i===db.current?'aria-current="page"':''}><span class="drawer-thread-icon">${icon('chat',19)}</span><span class="drawer-thread-copy"><strong>${esc(text)}</strong><small>${h.turns.length?stamp(h.turns.at(-1).ts):'草稿'} · ${h.turns.length} 条消息</small></span></button>`).join('')
 return `<div class="drawer-head"><label class="drawer-search">${icon('search',19)}<input id="drawer-search" type="search" aria-label="搜索历史对话" placeholder="搜索" value="${esc(filter)}"></label>${button('new',icon('edit',22),'drawer-new','','新对话')}</div>
 <div class="drawer-brand"><span class="drawer-logo">${logoSvg}</span><span><strong>联宝</strong><small>联通政企助手</small></span></div>
 <button type="button" class="drawer-new-row" data-act="new"><span class="drawer-action-icon">${icon('plus',21)}</span><span><strong>新对话</strong><small>开始一次新的需求分析</small></span>${icon('chev',17)}</button>
 <div class="drawer-section-head"><strong>历史对话</strong><small>${threads.length} 条</small></div>
 <div id="drawer-threads" class="drawer-threads">${items||'<p class="drawer-empty">还没有匹配的历史对话</p>'}</div>
 <div class="drawer-foot"><span>从左侧滑动可收起</span><span>${db.threads.filter(h=>h.turns.length||h.input).length} 条记录</span></div>`
}
function renderDrawer(){if(!drawer)return;drawer.innerHTML=drawerHTML(drawerFilter)}
function openDrawer(){
 if(!drawer)return
 drawerOpen=true;renderDrawer();drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');drawerBackdrop.hidden=false;$('#surface').inert=true
 requestAnimationFrame(()=>$('#drawer-search')?.focus({preventScroll:true}))
}
function closeDrawer(){
 if(!drawer)return
 drawerOpen=false;drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');drawerBackdrop.hidden=true;$('#surface').inert=false
}
function toggleDrawer(){drawerOpen?closeDrawer():openDrawer()}
let swipeStart=null
function handleSwipeStart(e){
 if(e.isPrimary===false)return
 swipeStart={x:e.clientX,y:e.clientY,edge:e.clientX<32||drawerOpen}
}
function handleSwipeEnd(e){
 if(!swipeStart||e.isPrimary===false){swipeStart=null;return}
 const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y
 if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.2){if(!drawerOpen&&swipeStart.edge&&dx>0)openDrawer();else if(drawerOpen&&dx<0)closeDrawer()}
 swipeStart=null
}
drawerBackdrop?.addEventListener('click',closeDrawer)
document.addEventListener('pointerdown',handleSwipeStart,{passive:true})
document.addEventListener('pointerup',handleSwipeEnd,{passive:true})
function referenceHTML(h){
 const ref=h.reference
 if(ref){
  const p=ref.pid?proj(ref.pid):null
  const c=ref.cid?cust(ref.cid):null
  const type=ref.type||(ref.pid?'project':'client')
  const name=p?.name||c?.name||ref.name||'当前资料'
  const sub=p?.cid?cust(p.cid)?.name:(c?.industry||'客户资料')
  const compact=h.turns.length>0
  if(compact)return `<div class="reference-card compact" role="status" aria-label="持续引用${esc(name)}"><span class="reference-icon">${icon('folder',17)}</span><span class="reference-compact-text">持续编辑 · ${esc(name)}</span>${button('unset',icon('close',15),'reference-close','','解除引用')}</div>`
  const title=type==='project'?'项目进展':'客户资料'
  return `<div class="reference-card" role="status" aria-label="正在补充${esc(title)}"><div class="reference-copy"><span class="reference-prefix">正在补充${title}</span><span class="reference-body"><span class="reference-icon">${icon('folder',19)}</span><span class="reference-name"><strong>${esc(name)}</strong>${sub?`<small>${esc(sub)}</small>`:''}</span></span></div>${button('unset',icon('close',15),'reference-close','','解除引用')}</div>`
 }
 if(h.mode||h.hint)return `<div class="context-mode"><span>${esc(h.hint?.name||modes[h.mode])}</span>${button('unset','取消','flat')}</div>`
 return h.turns.length?button('tools',icon('clock',16)+' 历史对话','flat')+button('new',icon('plus',16)+' 新对话','flat'):''
}
$('#overlay').onclick=e=>{if(e.target===$('#overlay'))hide()}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(drawerOpen)closeDrawer();else if(!$('#overlay').hidden)hide()})
const nav=[['chat','对话'],['people','客户'],['folder','项目'],['grid','产品']]
function render(scroll='start'){
 $('#tabs').innerHTML=nav.map(([id,name])=>`<button data-act="tab" data-v="${id==='grid'?'product':id}" ${id===tab||id==='grid'&&tab==='product'?'aria-current="page"':''}>${icon(id,23)}${name}</button>`).join('')
 const chat=tab==='chat'
 $('#compose').hidden=!chat
 const old=feed.scrollTop
 if(chat){
   feed.innerHTML=thread().turns.length?thread().turns.map(turnHTML).join(''):intro()
   message.value=thread().input;grow()
   const t=thread()
   $('#context').innerHTML=referenceHTML(t)
   $('#attachment-preview').innerHTML=attachmentPreviewHTML(t.attachments||[])
   message.placeholder=t.reference
    ? (t.reference.type==='project'?'继续补充这个项目…':'继续补充这个客户…')
    : modes[t.mode]||'输入客户的大致需求…'
   $('#send').disabled=last()?.state==='loading'
 }else if(tab==='product')feed.innerHTML=productCatalogHTML(catalogQuery,catalogGroup)
 else feed.innerHTML=assetsHTML()
 if(scroll==='end'){
  feed.scrollTop=feed.scrollHeight
  const key=feed.querySelector('.turn:last-child .confirm,.turn:last-child .ask')
  if(key){
    const offset=(key.getBoundingClientRect().top-feed.getBoundingClientRect().top)*feed.offsetWidth/feed.getBoundingClientRect().width
    if(offset<15)feed.scrollTop+=offset-15
  }
 }
 else if(scroll==='keep')feed.scrollTop=old
 else feed.scrollTop=0
 if(drawerOpen)renderDrawer()
 save()
 if(sharedCustomers&&db.customerChanges&&Object.keys(db.customerChanges).length)syncCustomers()
}
function grow(){message.style.height='auto';message.style.height=message.scrollHeight+'px'}
$('#drawer-toggle').innerHTML=icon('menu',24);$('#more').innerHTML=icon('plus',23);$('#send').innerHTML=icon('arrow',22)
initVoiceInput()
feed.addEventListener('input',e=>{if(e.target.id==='extra'&&last()?.state==='ask'){last().extra=e.target.value;save()}})
document.addEventListener('input',e=>{
 if(e.target.id==='drawer-search'){
  drawerFilter=e.target.value
  const threads=$('#drawer-threads')
  if(threads){
   const query=drawerFilter.trim().toLocaleLowerCase()
   const items=db.threads.map((h,i)=>({h,i,text:drawerThreadText(h)})).filter(({h,text})=>(h.turns.length||h.input)&&(!query||text.toLocaleLowerCase().includes(query)))
   threads.innerHTML=items.map(({h,i,text})=>`<button type="button" class="drawer-thread ${i===db.current?'active':''}" data-act="resume" data-v="${i}" ${i===db.current?'aria-current="page"':''}><span class="drawer-thread-icon">${icon('chat',19)}</span><span class="drawer-thread-copy"><strong>${esc(text)}</strong><small>${h.turns.length?stamp(h.turns.at(-1).ts):'草稿'} · ${h.turns.length} 条消息</small></span></button>`).join('')||'<p class="drawer-empty">还没有匹配的历史对话</p>'
  }
  return
 }
 if(e.target.id==='filter'){
  if(tab==='people')customerView.query=e.target.value
  $('#entries').innerHTML=assetList(e.target.value)

  return
 }
 if(e.target.id!=='product-filter')return
 catalogQuery=e.target.value
 const entries=$('#product-entries')
 if(entries)entries.innerHTML=catalogEntries(catalogQuery,catalogGroup)||'<p class="notice">没有找到匹配的产品。可以换一个场景或关键词。</p>'
 const count=$('#product-count')
 if(count)count.textContent=list.filter(p=>(!catalogGroup||p.group===catalogGroup)&&(!catalogQuery||simple([p.name,p.group,p.reason,p.detail,p.limit,p.check,...p.words].join(' ')).includes(simple(catalogQuery)))).length+' 项产品与解决方案'
})
feed.addEventListener('change',e=>{
 const key=e.target.dataset.customerFilter
 if(tab!=='people'||!key)return
 customerView.filters[key]=e.target.value
 $('#entries').innerHTML=assetList(customerView.query)
})
message.oninput=()=>{thread().input=message.value;grow();save()}
message.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&e.keyCode!==229){e.preventDefault();$('#entry').requestSubmit()}}
attachmentInput.onchange=()=>{const files=[...attachmentInput.files];attachmentInput.value='';if(files.length)attachFiles(files)}
$('#entry').onsubmit=e=>{e.preventDefault();if(message.value.trim()||(thread().attachments||[]).length)sendText(message.value.trim());else message.focus()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return
 const {act,v=''}=b.dataset
 if(act==='drawer'){toggleDrawer();return}
 if(act==='tab'){tab=v;detail='';render(tab==='chat'?'end':'start');if(tab==='people')syncCustomers();return}
 if(act==='close')return hide()
 if(act==='unset'){
   const h=thread()
   h.mode='';h.hint=null;h.reference=null;h.referenceCleared=true
   return render('end')
 }
 if(handleChat(act,v,b)!==false)return
 handleAssets(act,v,b)
})
seed()
startCustomerSync()
for(const h of db.threads)for(const t of h.turns)if(t.state==='loading')t.state='retry'
render(thread().turns.length?'end':'start')
