const simple=s=>String(s||'').toLowerCase().replace(/[\s·-]/g,'')
const intentRules=[
 [/来电|接通|接听|身份展示|显示单位|陌生号|拒接/,['card',8]],
 [/录音|通话留痕|回访|话务质检|投诉追溯/,['record',8]],
 [/远程监控|摄像头|看仓库|视频巡查|录像回放/,['camera',8]],
 [/没有固定宽带|无固定宽带|不能布线|无法拉线|不方便拉网/,['cpe',8],['wifi',4]],
 [/随身|出差|便携|户外直播|少量设备/,['wifi',7],['dongle',5]],
 [/固定公网|公网地址|独享带宽|办公出口/,['line',8]],
 [/总部.*分支|分支.*总部|跨地组网|多门店|异地互联|内网.{0,6}互联/,['vpn',9],['cloud',5]],
 [/上云|多云|云资源|云上互联|数据中心/,['cloud',9]],
 [/烟感|火灾|消防|烟雾(?:报警|告警)/,['smoke',10]],
 [/对讲|群呼|调度|巡逻|车队/,['radio',9]],
 [/人员定位|车辆定位|轨迹|电子围栏/,['location',8]],
 [/数据看板|数据统计|运营分析/,['dashboard',8]],
 [/呼叫控制|来电转接|呼叫管理/,['control',8]],
 [/AI数析|标签分析|通话分析/,['aidata',8]],
 [/录音查询|语音检索|通话检索/,['aiassistant',8]],
 [/员工套餐|手机套餐|流量套餐|副卡|统一办卡/,['mobile',8]],
 [/办公宽带|光纤到桌面|FTTO|办公室网络/,['ftto',8]]
]
function scoreProductMatches(list,text){
 const t=simple(text)
 return list.map(p=>{
   const keys=p.words.map(simple).filter(k=>t.includes(k))
   let score=keys.length ? Math.max(...keys.map(k=>k.length))+Math.min(2,keys.length-1):0
   if(t.includes(simple(p.name))) score+=8
   for(const rule of intentRules)if(rule[0].test(text))for(const [id,boost] of rule.slice(1))if(p.id===id)score+=boost
   if(p.id==='line' && /安全专线|云专线/.test(t)&&!/互联网专线/.test(t))score=0
   if(p.id==='ftto' && /跨地组网|多门店组网|跨区域组网/.test(t)&&score<=2)score=0
   if(p.id==='ftto'&&/没有固定宽带|无固定宽带|不能布线|无法拉线/.test(text))score-=8
   if(['line','ftto'].includes(p.id)&&/总部.*分支|分支.*总部|跨地组网|多门店|异地互联/.test(text))score-=5
   if(p.id==='camera'&&/固定宽带|有宽带/.test(text)&&!/没有固定宽带|无固定宽带|没有宽带|无宽带/.test(text))score-=2
   if(p.id==='card'&&keys.length===1&&keys[0]==='街道办')score=0
   return {id:p.id,score}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
}
