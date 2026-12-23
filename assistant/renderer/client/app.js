const $=s=>document.querySelector(s)
const feed=$('#feed'), message=$('#message'), sheet=$('#sheet')
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const icons={
 chat:'M20.8 11.5c0 5-3.9 8.5-8.9 8.5a10 10 0 0 1-4.1-.85L3 20.5l1.3-4.6a8 8 0 0 1-1.2-4.4C3.1 6.6 7 3 12 3s8.8 3.6 8.8 8.5ZM8 11.7h.1m3.8 0h.1m3.8 0h.1',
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
 bars:'M4 19v-5m7 5V9m7 10V4'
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
function emptyThread(){return {id:uid(),turns:[],input:'',mode:'',hint:null}}
let db,tab='chat',detail='',modal='',beforeModal=null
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
$('#overlay').onclick=e=>{if(e.target===$('#overlay'))hide()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#overlay').hidden)hide()})
const nav=[['chat','对话'],['people','客户'],['folder','项目']]
function render(scroll='start'){
 $('#tabs').innerHTML=nav.map(([id,name])=>`<button data-act="tab" data-v="${id}" ${id===tab?'aria-current="page"':''}>${icon(id,23)}${name}</button>`).join('')
 const chat=tab==='chat'
 $('#compose').hidden=!chat
 const old=feed.scrollTop
 if(chat){
   feed.innerHTML=thread().turns.length?thread().turns.map(turnHTML).join(''):intro()
   message.value=thread().input;grow()
   const t=thread()
   $('#context').innerHTML=t.mode||t.hint?`<span>${esc(t.hint?.name||modes[t.mode])}</span>${button('unset','取消','flat')}`:t.turns.length?button('tools',icon('clock',16)+' 历史对话','flat')+button('new',icon('plus',16)+' 新对话','flat'):''
   message.placeholder=modes[t.mode]||'输入客户的大致需求…'
   $('#send').disabled=last()?.state==='loading'
 }else feed.innerHTML=assetsHTML()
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
 save()
}
function grow(){message.style.height='auto';message.style.height=message.scrollHeight+'px'}
$('#more').innerHTML=icon('plus',23);$('#send').innerHTML=icon('arrow',22)
feed.addEventListener('input',e=>{if(e.target.id==='extra'&&last()?.state==='ask'){last().extra=e.target.value;save()}})
message.oninput=()=>{thread().input=message.value;grow();save()}
message.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&e.keyCode!==229){e.preventDefault();$('#entry').requestSubmit()}}
$('#entry').onsubmit=e=>{e.preventDefault();if(message.value.trim())sendText(message.value.trim());else message.focus()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return
 const {act,v=''}=b.dataset
 if(act==='tab'){tab=v;detail='';render(tab==='chat'?'end':'start');return}
 if(act==='close')return hide()
 if(act==='unset'){thread().mode='';thread().hint=null;return render('end')}
 if(handleChat(act,v,b)!==false)return
 handleAssets(act,v,b)
})
seed()
for(const h of db.threads)for(const t of h.turns)if(t.state==='loading')t.state='retry'
render('end')
