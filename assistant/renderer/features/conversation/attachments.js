const ATTACHMENT_MAX_IMAGE=5*1024*1024
const ATTACHMENT_MAX_FILE=20*1024*1024
const ATTACHMENT_EXTENSIONS=['.pdf','.txt','.md','.markdown']
const attachmentPreviews=new Map()

function formatBytes(size){
 if(size<1024)return size+' B'
 if(size<1024*1024)return (size/1024).toFixed(1)+' KB'
 return (size/1024/1024).toFixed(1)+' MB'
}
function attachmentKind(file){return file.type?.startsWith('image/')?'image':'file'}
function attachmentIcon(item){return item.kind==='image'?icon('photo',17):icon('note',17)}
function attachmentPreviewHTML(items){
 if(!items?.length)return ''
 return `<div class="attachment-strip">${items.map(item=>`<div class="attachment-chip ${item.kind==='image'?'is-image':''}">
  ${attachmentPreviews.has(item.id)?`<img src="${attachmentPreviews.get(item.id)}" alt="">`:`<span class="attachment-chip-icon">${attachmentIcon(item)}</span>`}
  <span class="attachment-chip-copy"><strong>${esc(item.name)}</strong><small>${item.status==='uploading'?'上传中…':item.status==='failed'?'上传失败':formatBytes(item.size||0)}</small></span>
  ${button('removeAttachment',icon('close',14),'attachment-chip-remove',item.id,'移除'+item.name)}
 </div>`).join('')}</div>`
}
function attachmentTurnHTML(items){
 return `<div class="turn-attachments">${items.map(item=>`<div class="turn-attachment">${attachmentIcon(item)}<span>${esc(item.name)}</span><small>${item.status==='local'?'仅本机预览':'已添加'}</small></div>`).join('')}</div>`
}
function attachmentMenu(){
 show('添加内容',`<div class="attachment-menu space">
  <button type="button" class="attachment-option" data-act="pickImage"><span class="attachment-option-icon image">${icon('photo',22)}</span><span><b>照片</b><small>从相册选择图片</small></span>${icon('chev',16)}</button>
  <button type="button" class="attachment-option" data-act="pickCamera"><span class="attachment-option-icon camera">${icon('camera',22)}</span><span><b>拍照</b><small>用摄像头拍一张现场照片</small></span>${icon('chev',16)}</button>
  <button type="button" class="attachment-option" data-act="pickFile"><span class="attachment-option-icon file">${icon('note',22)}</span><span><b>文件</b><small>支持 PDF、TXT、MD，单个最大 20 MB</small></span>${icon('chev',16)}</button>
  <p class="sub attachment-tip">附件会跟随下一条消息发送。图片先在本机预览，文件由本机 Host 按安全规则接收。</p>
 </div>`,'attachments')
}
function chooseAttachment(kind){
 if(!attachmentInput)return
 attachmentInput.accept=kind==='image'?'image/*':ATTACHMENT_EXTENSIONS.join(',')
 attachmentInput.capture=kind==='camera'?'environment':''
 hide()
 attachmentInput.click()
}
function fileToBase64(file){
 return file.arrayBuffer().then(buffer=>{
  const bytes=new Uint8Array(buffer),chunk=0x8000
  let binary=''
  for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk))
  return btoa(binary)
 })
}
async function uploadAttachment(file){
 const kind=attachmentKind(file)
 const limit=kind==='image'?ATTACHMENT_MAX_IMAGE:ATTACHMENT_MAX_FILE
 if(file.size>limit)throw Error(kind==='image'?'图片不能超过 5 MB':'文件不能超过 20 MB')
 if(kind==='file'&&!ATTACHMENT_EXTENSIONS.some(ext=>file.name.toLowerCase().endsWith(ext)))throw Error('文件仅支持 PDF、TXT 或 MD')
 const data=await fileToBase64(file)
 try{
  const response=await fetch('/api/upload',{method:'POST',headers:{'Content-Type':'application/json','X-Assistant':'h5'},body:JSON.stringify({name:file.name,mimeType:file.type||'application/octet-stream',size:file.size,data})})
  if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||'上传失败')
  return {...await response.json(),kind,status:'ready'}
 }catch(error){
  if(error.name==='AbortError')throw error
  return {id:uid(),name:file.name,mimeType:file.type||'application/octet-stream',size:file.size,kind,status:'local',extractedText:''}
 }
}
async function attachFiles(files){
 const h=thread(),accepted=[]
 for(const file of files.slice(0,3)){
  const id=uid(),kind=attachmentKind(file)
  if(kind==='image'&&file.type&&!file.type.startsWith('image/'))continue
  const item={id,name:file.name,size:file.size,mimeType:file.type||'application/octet-stream',kind,status:'uploading'}
  h.attachments=h.attachments||[];h.attachments.push(item);accepted.push({item,file})
  if(kind==='image')attachmentPreviews.set(id,URL.createObjectURL(file))
 }
 if(!accepted.length)return toast('没有选择可用的附件')
 render('keep')
 for(const {item,file} of accepted){
  try{Object.assign(item,await uploadAttachment(file))}
  catch(error){item.status='failed';toast(error.message||'附件上传失败')}
  render('keep')
 }
}
function attachmentContext(items){
 return (items||[]).map(item=>{
  const text=item.extractedText?.trim()
  return text?`附件 ${item.name} 内容：${text.slice(0,8000)}`:`附件 ${item.name}（${item.kind==='image'?'图片':'文件'}，已上传）`
 }).join('\n')
}
