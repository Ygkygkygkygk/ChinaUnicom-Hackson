const VOICE_MAX_MS=60_000
const VOICE_MIN_MS=500
const VOICE_BARS=20
const voice={state:'idle',error:'',stream:null,context:null,source:null,processor:null,sink:null,frames:[],sampleRate:16_000,startedAt:0,timer:null,levels:Array.from({length:VOICE_BARS},()=>0),token:0,requestId:0}
function appendVoiceTranscription(current,text){
 const existing=String(current||'').trim(),addition=String(text||'').trim()
 if(!addition)return existing
 if(!existing)return addition
 if(existing.includes(addition))return existing
 return `${existing}\n${addition}`
}
const voicePanel=()=>document.querySelector('#voice-panel')
const voiceToggle=()=>document.querySelector('#voice-toggle')
const voiceTime=ms=>{const seconds=Math.floor(Math.max(0,ms)/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
const voiceStatus={starting:'正在打开麦克风…',recording:'正在录音',stopping:'正在结束录音…',transcribing:'正在转成文字…'}
function voicePanelMarkup(){
 const state=voice.state
 if(state==='idle'&&!voice.error)return ''
 if(voice.error)return `<div class="voice-feedback voice-error" role="alert"><span>${esc(voice.error)}</span><button type="button" class="flat" data-voice-act="retry">重试</button></div>`
 if(state==='review')return '<div class="voice-feedback voice-review" role="status">✓ 语音已转成文字，可直接编辑</div>'
 const active=state==='recording'
 const disabled=['starting','stopping','transcribing'].includes(state)
 return `<div class="voice-capture ${active?'is-recording':''}">
   <button type="button" class="voice-action voice-cancel" data-voice-act="cancel" aria-label="取消语音输入" ${disabled&&state!=='starting'?'disabled':''}>${icon('close',18)}</button>
   <div class="voice-center"><div class="voice-wave" aria-hidden="true">${voice.levels.map((level,i)=>`<i class="voice-bar" data-wave="${i}" style="transform:scaleY(${Math.max(.15,.15+level*.85)})"></i>`).join('')}</div><div class="voice-status-row"><span>${voiceStatus[state]||'语音输入'}</span>${active?`<small data-voice-time>${voiceTime(Date.now()-voice.startedAt)} / 01:00</small>`:''}</div></div>
   <button type="button" class="voice-action voice-finish ${active?'':'is-disabled'}" data-voice-act="finish" aria-label="完成录音并转文字" ${active?'':'disabled'}>${active?icon('check',18):'<span class="voice-spinner" aria-hidden="true"></span>'}</button>
 </div>`
}
function renderVoice(){
 const panel=voicePanel();if(!panel)return
 const html=voicePanelMarkup();panel.innerHTML=html;panel.hidden=!html
 const entry=document.querySelector('#entry');if(entry)entry.hidden=['starting','recording','stopping','transcribing'].includes(voice.state)
 const toggle=voiceToggle();if(toggle){toggle.disabled=voice.state!=='idle'||Boolean(voice.error);toggle.setAttribute('aria-pressed',String(voice.state!=='idle'))}
}
function updateVoiceWave(){
 const panel=voicePanel();if(!panel)return
 voice.levels.forEach((level,i)=>{const bar=panel.querySelector(`[data-wave="${i}"]`);if(bar)bar.style.transform=`scaleY(${Math.max(.15,.15+level*.85)})`})
 const time=panel.querySelector('[data-voice-time]');if(time)time.textContent=`${voiceTime(Date.now()-voice.startedAt)} / 01:00`
}
function clearVoiceTimer(){if(voice.timer){clearInterval(voice.timer);voice.timer=null}}
function closeVoiceAudio(){
 clearVoiceTimer();voice.processor?.disconnect();voice.source?.disconnect();voice.sink?.disconnect();voice.stream?.getTracks().forEach(track=>track.stop());const context=voice.context;voice.processor=null;voice.source=null;voice.sink=null;voice.stream=null;voice.context=null;if(context?.close)void context.close()
}
function resetVoiceCapture(){closeVoiceAudio();voice.frames=[];voice.levels=Array.from({length:VOICE_BARS},()=>0);voice.startedAt=0}
function handleVoiceLevel(input){
 const data=input?.inputBuffer?.getChannelData?.(0);if(!data||!data.length)return
 let sum=0;for(let i=0;i<data.length;i+=1)sum+=data[i]*data[i]
 const level=Math.min(1,Math.sqrt(sum/data.length)*3.2);voice.levels=[...voice.levels.slice(1),level];updateVoiceWave()
}
function encodeVoiceWav(frames,inputRate,targetRate=16_000){
 const total=frames.reduce((sum,frame)=>sum+frame.length,0);const source=new Float32Array(total);let offset=0
 for(const frame of frames){source.set(frame,offset);offset+=frame.length}
 const ratio=inputRate/targetRate;const length=Math.max(1,Math.round(source.length/ratio));const wav=new ArrayBuffer(44+length*2);const view=new DataView(wav)
 const write=(at,text)=>{for(let i=0;i<text.length;i+=1)view.setUint8(at+i,text.charCodeAt(i))}
 write(0,'RIFF');view.setUint32(4,36+length*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,targetRate,true);view.setUint32(28,targetRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,length*2,true)
 for(let i=0;i<length;i+=1){const position=i*ratio;const left=Math.floor(position);const right=Math.min(left+1,source.length-1);const sample=source[left]+(source[right]-source[left])*(position-left);const value=Math.max(-1,Math.min(1,sample));view.setInt16(44+i*2,value<0?value*32768:value*32767,true)}
 return wav
}
function arrayBufferBase64(buffer){const bytes=new Uint8Array(buffer);let binary='';const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));return btoa(binary)}
function voiceError(message){resetVoiceCapture();voice.state='idle';voice.error=message||'语音录音失败，请重试。';renderVoice()}
async function startVoice(){
 if(voice.state!=='idle'||voice.error)return
 if(!navigator.mediaDevices?.getUserMedia){voiceError('当前浏览器不支持麦克风录音，请换用最新版浏览器。');return}
 const token=++voice.token;voice.error='';voice.state='starting';voice.frames=[];voice.levels=Array.from({length:VOICE_BARS},()=>0);renderVoice()
 try{
  voice.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
  if(token!==voice.token){voice.stream?.getTracks().forEach(track=>track.stop());return}
  const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)throw Error('当前浏览器不支持音频录音。')
  voice.context=new AudioContext({sampleRate:16_000});await voice.context.resume?.();voice.sampleRate=voice.context.sampleRate
  voice.source=voice.context.createMediaStreamSource(voice.stream);voice.processor=voice.context.createScriptProcessor(4096,1,1);voice.sink=voice.context.createGain();voice.sink.gain.value=0
  voice.processor.onaudioprocess=event=>{if(voice.state!=='recording')return;const data=event.inputBuffer.getChannelData(0);voice.frames.push(new Float32Array(data));handleVoiceLevel(event);if(Date.now()-voice.startedAt>=VOICE_MAX_MS)finishVoice()}
  voice.source.connect(voice.processor);voice.processor.connect(voice.sink);voice.sink.connect(voice.context.destination);voice.startedAt=Date.now();voice.state='recording';renderVoice();voice.timer=setInterval(updateVoiceWave,200)
 }catch(error){closeVoiceAudio();const denied=/denied|permission|notallowed|安全|权限/i.test(error?.name||'')||error?.name==='NotAllowedError';voiceError(denied?'请在浏览器设置中允许使用麦克风后重试。':error?.message||'录音失败，请重试。')}
}
function cancelVoice(){if(voice.state==='idle')return;voice.token+=1;voice.requestId+=1;resetVoiceCapture();voice.state='idle';voice.error='';renderVoice()}
async function finishVoice(){
 if(voice.state!=='recording')return
 const duration=Date.now()-voice.startedAt;voice.state='stopping';clearVoiceTimer();const frames=voice.frames.slice();const rate=voice.sampleRate;closeVoiceAudio()
 if(duration<VOICE_MIN_MS||!frames.length){voiceError('录音太短，请再说一次。');return}
 const requestId=++voice.requestId;voice.state='transcribing';voice.error='';renderVoice()
 try{
  const wav=encodeVoiceWav(frames,rate);const response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json','X-Assistant':'h5'},body:JSON.stringify({audio:arrayBufferBase64(wav),mimeType:'audio/wav'})})
  if(requestId!==voice.requestId)return
  let payload={};try{payload=await response.json()}catch{}
  if(!response.ok)throw Error(payload.error==='speech_unavailable'?'语音识别服务暂未配置，请稍后重试。':payload.message||'语音识别失败，请重试。')
  const text=String(payload.text||'').trim();if(!text)throw Error('没有识别出有效内容，请再说一次。')
  thread().input=appendVoiceTranscription(thread().input,text);message.value=thread().input;voice.state='review';renderVoice();grow();save();setTimeout(()=>{if(voice.state==='review'){voice.state='idle';renderVoice()}},1800);message.focus()
 }catch(error){if(voice.requestId!==requestId)return;voice.state='idle';voice.error=error?.message||'语音转文字失败，请重试。';renderVoice()}
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-voice-act]');if(!button)return
 const action=button.dataset.voiceAct;if(action==='cancel')cancelVoice();if(action==='finish')void finishVoice();if(action==='retry'){voice.error='';void startVoice()}
})
function initVoiceInput(){
 const toggle=voiceToggle();if(!toggle)return
 toggle.innerHTML=icon('mic',21);toggle.addEventListener('click',()=>void startVoice());renderVoice()
}
