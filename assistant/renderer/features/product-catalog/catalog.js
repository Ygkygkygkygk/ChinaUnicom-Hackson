// 手工核对到具体页、工作表与档位。前台仅使用销售参考价，不提供内部折扣。
const categories=['企业通信','移动套餐','办公组网','专线互联','物联设备','云犀服务','安全服务']
const products={}
function product(id,group,name,price,words,reason,detail,limit,check,page,sheet='',extra={}){
  products[id]={id,group:categories[group],name,price,words:words.split(' '),reason,detail,limit,check,page,sheet,...extra}
}
product('card',0,'企业名片','10 元/月起','企业名片 政务通信 政务来电 来电显示 陌生号 身份展示 显示单位 接通率 拒接 来电名片 外呼 通知触达 街道办 诈骗电话 不接电话',
'来电时显示单位身份，方便居民识别通知电话。','企业付费示例为每月 10 元含 100 条，或 50 元含 600 条。支持主叫、被叫名片和通话后的短信。','适用联通手机或 IMS 固话，NGN 固话需先迁转。签名、正文须审核。','确认外呼号码类型和月通知量。',3,'企业名片 · 第 4–14 行')
product('record',5,'云犀 · 云录音','6 元/月/户起','云犀 云录音 通话留痕 录音 话务质检 通话记录 政务通信 回访 客服 投诉追溯',
'将工作号码的通话留存下来，便于回访和服务复盘。','手机卡扣费档每户每月 6 元含 400 分钟，10 元含 1,000 分钟。企业统付参考 0.015 元/分钟。','两种付费口径不同。启用前确认告知、授权和录音管理要求。','核对号码数量、月通话时长和付费方式。',4,'联通云犀 · 第 4–7 行')
product('location',5,'云犀 · 云定位','10 元/月/户起','云犀 云定位 人员定位 车辆定位 位置 轨迹 调度 外勤 巡检 车队',
 '适合需要查看人员或车辆位置、辅助外勤调度的团队。','用户手机卡扣费参考 10 元/月/户，企业统付按次核价。','需确认定位对象、使用范围和隐私授权要求。','核对人员或车辆数量、定位频率和使用区域。',4,'联通云犀 · 第 4–7 行')
product('video',5,'云犀 · 云名片视频版','10 元/月/户','云犀 云名片 视频名片 视频版 企业名片 视频展示 品牌展示',
 '在企业名片基础上增加视频展示，适合需要强化品牌和服务介绍的客户。','用户手机卡扣费参考 10 元/月/户，企业统付价格需核实。','需审核展示内容，实际支持范围以受理结果为准。','确认展示对象、视频内容和号码数量。',4,'联通云犀 · 第 4–7 行')
product('dashboard',5,'云犀 · 数据看板','6 元/月/户','云犀 数据看板 通话看板 服务看板 数据统计 运营分析 客服分析',
 '把通话和服务数据集中查看，方便客户做日常运营分析。','标准版参考 6 元/月/户。','看板数据范围取决于已开通的云犀能力，不能把展示数据当作业务结果承诺。','确认需要查看的指标、账号数量和统计周期。',4,'联通云犀 · 第 4–7 行')
product('control',5,'云犀 · 呼叫控制','5 元/月/户','云犀 呼叫控制 呼叫管理 通话控制 客服 外呼 来电转接',
 '适合需要统一管理来电和外呼流程的服务团队。','参考 5 元/月/户。','具体呼叫策略、号码范围和系统接入方式需由受理人员核实。','确认使用人数、呼叫流程和现有话务系统。',4,'联通云犀 · 第 4–7 行')
product('aidata',5,'云犀 · AI数析','5 元/月/户起','云犀 AI数析 通话分析 标签分析 话务分析 客户分析 语音分析',
 '对通话内容和业务标签进行辅助分析，适合有复盘和服务质量分析需求的团队。','2 个标签参考 5 元/月/户，5 个标签 10 元/月/户，10 个标签 15 元/月/户。','分析范围、授权和数据留存要求需在开通前确认。','确认分析对象、标签数量和数据授权范围。',4,'联通云犀 · 第 4–7 行')
product('aiassistant',5,'云犀 · AI云助理','1 元/20分钟起','云犀 AI云助理 录音查询 语音检索 通话检索 AI助理 客服助理',
 '帮助从通话录音中查询和整理信息，适合需要快速回看服务记录的团队。','个人版参考 1 元/20 分钟或 3 元/50 分钟，含录音查询时长。','启用前需确认录音授权、可查询范围和数据管理要求。','确认使用人数、月查询时长和录音来源。',4,'联通云犀 · 第 4–7 行')
product('camera',4,'灯座摄像头','369 元起','灯座摄像头 摄像头 远程监控 无网监控 视频监控 人形检测 远程查看 看仓库 远程看 录像 监控摄像 监控点位 安防监控 视频巡查 装监控',
'没有固定宽带的点位也能通过移动网络远程查看画面。','资料列出普惠 5G AI 灯座款 369 元、增强版 429 元，支持手机查看、录像回放和人形告警。','需核实现场供电、信号和安装条件，套餐服务期及存储费用以受理为准。','确认点位数量、覆盖情况和录像保存天数。',8)
product('mobile',1,'云企套餐','39 元/月起','云企套餐 云企 手机套餐 手机卡 员工套餐 移网套餐 流量套餐 语音分钟 号卡 副卡 集团套餐 统一办卡',
'适合按员工的通话和流量需求选择手机套餐。','39 元档含 100 分钟和 20 GB，99 元档含 600 分钟和 60 GB。各档副卡及宽带条件不同。','39 元档不可捆绑宽带。巩义资料注明 2026 年 12 月暂停办理含云企、钉钉的宽带，需核实最新受理权限。','确认人数、人均流量及是否需要副卡。',2,'云企产品 · 第 6–18 行')
product('ftto',2,'数字惠企','159 元档起','数字惠企 FTTO 办公网 办公组网 光纤到桌面 多间办公室 融合宽带 宽带加手机 办公室宽带 组网 办公室网络 企业宽带 无线覆盖',
'办公宽带和员工通信可合并考虑，需要光纤到房间时再比较 FTTO 方案。','不带 FTTO 有 159 元乡村振兴版等档位，带 FTTO 的方案另有 159 + 39N 等组合。','159 元档有适用条件，设备、预存及宽带可办范围需分别核实。','确认场地面积、光纤布线条件与手机卡数量。',6)
product('cpe',2,'5G CPE','2,388 元/年起','5G CPE CPE 临时办公 多人上网 工地上网 免布线 不便布线 无法布线 不能布线 没有宽带 无宽带 无固定宽带 展会 临时网络 工地办公 无线宽带 无法拉网 不能拉网 不方便拉网 没有光纤 无法拉线 临时上网',
'将移动网络转成室内 Wi-Fi，适合临时场地和布线困难的多人办公点。','省内流量组合含设备，预付一年 2,388 元，两年 3,088 元。支持 5G/4G 切换。','需先实测当地移动信号、并发和实际速率。','确认使用时长、终端数量及地点。',7)
product('dongle',4,'随意连 Dongle','199 元/台','随意连 Dongle 随意联 4G 数据终端 插拔式网卡 免插卡 免驱动 出差 流动办公 学生 农村上网 电脑上网',
 '适合需要插入电脑或其他设备即用的轻量移动上网场景。','D111 侧拱款和 LM927 双插款参考 199 元/台，含部件和 12 个月流量。','漫游区域、终端兼容性和实际速率需按受理政策核实。','确认使用设备、使用省份和是否需要多人共享网络。',7,'随意连 Dongle · PPT 第 7 页')
product('wifi',2,'UFI / MIFI 随身 Wi-Fi','499 元/年','UFI MIFI 随身 随行 出差 移动办公 便携 户外直播 临时上网 移动热点 随身wifi 临时办公',
'出差或短期驻场时可随身携带，为少量设备共享网络。','资料示例含终端与一年流量，支持约 8–10 台设备接入。','资料列明新疆、西藏、云南除外，实际覆盖及流量政策以受理为准。','确认使用省份、同时联网台数与续航要求。',8)
product('sec',6,'安全专线','进阶版 1,500 元/月','安全专线 网络攻击 DDoS 攻击监测 流量清洗 防攻击 网站防护 网络安全 漏洞扫描 网站安全',
'为有对外业务的专线增加攻击监测和流量清洗能力。','进阶版指导价 1,500 元/月，含每月一次 1G 清洗。增强版指导价 2,700 元/月。','这里是安全服务的档位，接入线路另核价，清洗次数与能力有上限。','确认公网地址、域名、攻击峰值和已有线路。',5)
product('line',3,'互联网专线','10M 标准价 1,600 元/月','互联网专线 专线 独享带宽 出口带宽 专用带宽 固定IP 公网IP 公网地址 带宽保障 独立公网 固定公网',
'需要固定公网地址和独享带宽的办公出口可优先评估专线。','手册的普通互联网专线 10M 标准资费为 1,600 元/月，20M 为 3,300 元/月。','巩义资料与手册的报价口径不同，须核实当地政策、资源和可用 IP 数。','先核对装机地址、上下行带宽和公网地址数量。',5,'互联网专线 · 第 4–17 行')
product('vpn',3,'MPLS VPN','10M 标准价 13,000 元/月','MPLS VPN 异地互联 分支机构 总部分支 多地互联 门店互联 总部互联 内网互通 内网互联 跨地组网 分公司 多门店组网 跨区域组网 两地互联',
'适合总部分支或门店之间的专用数据互联。','省内 MPLS-VPN 的 10M 标准资费为 13,000 元/月。','此处为手册标准资费，实际合同价需按组网范围、节点和审批情况核定。','列出所有节点所在城市和所需速率。',0,'数据VPN业务-MPLS VPN · 第 3–18 行')
product('cloud',3,'云联网','按节点核价','云联网 上云 多云 云节点 混合云 云上互联 云专线 云网互联 跨云 数据中心互联',
'将分散的办公点与云资源纳入同一组网方案。','资料按三层组网尊享版列出不同带宽的节点费，包含省内、云节点和省外节点。','不同节点的计费口径有差异，不能把单个节点费当作整网报价。','确认云资源位置、节点清单和带宽。',0,'云联网 · 第 2–11 行')
product('smoke',4,'雁飞智能烟感','118 元/台起','烟感 火灾 火警 消防 烟雾 防火 烟雾报警 消防整改',
'为分散场所提供烟雾感知、现场报警和远程通知。','华消型号 118 元/台，成果型号 143 元/台。资料列明含三年平台、质保、电池和连接。','需核实安装环境、联网覆盖及接警要求，设备选型需由专业人员确认。','确认安装点位、现有消防系统及通知对象。',9)
product('radio',4,'雁飞对讲机','300 元/台起','对讲机 对讲 调度 群呼 组呼 电子围栏 车队 物业巡逻 车辆定位',
'适合跨区域的物业巡逻、车队和场地人员实时沟通。','基础对讲版 Y5 为 300 元，定位版 YD6 为 380 元。可按需选择定位及视频能力。','不同型号的平台服务、定位和防爆能力不同，需分别核对。','确认人数、工作范围以及是否需要定位。',9)
const list=Object.values(products)
let catalogQuery='',catalogGroup=''
const simple=s=>String(s||'').toLowerCase().replace(/[\s·-]/g,'')
function catalogEntries(query='',group=''){
 const q=simple(query)
 return list.filter(p=>{
   if(group&&p.group!==group)return false
   if(!q)return true
   return simple([p.name,p.group,p.reason,p.detail,p.limit,p.check,...p.words].join(' ')).includes(q)
 }).map(p=>button('product',`<span class="grow"><strong>${esc(p.name)}</strong><span class="price">${esc(p.price)}</span><small>${esc(p.reason)}</small></span><span class="details">查看详情${icon('chev',15)}</span>`,'product',p.id)).join('')
}
function productCatalogHTML(query='',group=''){
 const visible=list.filter(p=>!group||p.group===group).filter(p=>!query||simple([p.name,p.group,p.reason,p.detail,p.limit,p.check,...p.words].join(' ')).includes(simple(query)))
 return `<div class="product-center">
 <label class="search">${icon('search',18)}<input id="product-filter" type="search" aria-label="搜索产品" placeholder="搜索产品、场景或关键词" value="${esc(query)}"></label>
 <div class="catalog-groups row wrap space">${['',...categories].map(c=>button('productGroup',c||'全部','btn '+((c||'')===group?'primary':''),c)).join('')}</div>
 <div class="spread space"><small id="product-count">${visible.length} 项产品与解决方案</small><small>资料依据随详情展示</small></div>
 <div id="product-entries" class="stack space">${catalogEntries(query,group)||'<p class="notice">没有找到匹配的产品。可以换一个场景或关键词。</p>'}</div>
 </div>`
}
const intentRules=[
 [/来电|接通|接听|身份展示|显示单位|陌生号|拒接/,['card',8]],
 [/录音|通话留痕|回访|话务质检|投诉追溯/,['record',8]],
 [/远程监控|摄像头|看仓库|视频巡查|录像回放/,['camera',8]],
 [/没有固定宽带|无固定宽带|不能布线|无法拉线|不方便拉网/,['cpe',8],['wifi',4]],
 [/随身|出差|便携|户外直播|少量设备/,['wifi',7],['dongle',5]],
 [/固定公网|公网地址|独享带宽|办公出口/,['line',8]],
 [/总部.*分支|分支.*总部|跨地组网|多门店|异地互联|内网互联/,['vpn',9],['cloud',5]],
 [/上云|多云|云资源|云上互联|数据中心/,['cloud',9]],
 [/烟感|火灾|消防|烟雾报警/,['smoke',10]],
 [/对讲|群呼|调度|巡逻|车队/,['radio',9]],
 [/人员定位|车辆定位|轨迹|电子围栏/,['location',8]],
 [/数据看板|数据统计|运营分析/,['dashboard',8]],
 [/呼叫控制|来电转接|呼叫管理/,['control',8]],
 [/AI数析|标签分析|通话分析/,['aidata',8]],
 [/录音查询|语音检索|通话检索/,['aiassistant',8]],
 [/员工套餐|手机套餐|流量套餐|副卡|统一办卡/,['mobile',8]],
 [/办公宽带|光纤到桌面|FTTO|办公室网络/,['ftto',8]]
]
function rank(text){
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
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.id)
}
function quote(p,query){
 if(!query)return p
 const text=simple(query)
 if(['line','vpn'].includes(p.id)){
  const m=text.match(/(\d+(?:\.\d+)?)(?:兆|m(?:bps)?|g(?:bps)?|千兆)/)
  if(m){
   let rate=Number(m[1])*(/g|千兆/.test(m[0])?1000:1)
   const key=rate>=1000&&rate%1000===0?rate/1000+'G':rate+'M'
   const value=rates[p.id][key]
   if(!value)return {...p,price:key+' 需核价',detail:'手册中没有找到 '+key+' 的对应档位，建议核实可受理的带宽。'}
   const price=key+' 标准价 '+value[0].toLocaleString('en-US')+' 元/月'
   return {...p,price,detail:p.name+' '+price+'，实际报价需核定当地受理条件。',sheet:p.sheet.split(' · ')[0]+' · 第 '+value[1]+' 行'}
  }
 }
 const amount=text.match(/(\d+)(?:元|档)/)?.[1]
 if(p.id==='mobile'&&rates.mobile[amount]){
  const [mins,gb,row]=rates.mobile[amount]
  return {...p,price:amount+' 元/月',detail:amount+' 元云企套餐含 '+mins+' 分钟和 '+gb+' GB 流量。',sheet:'云企产品 · 第 '+row+' 行'}
 }
 if(p.id==='card'){
  const count=Number(text.match(/(\d+)条/)?.[1])
  const tier=count?Object.keys(rates.card).find(k=>rates.card[k]>=count):amount
  if(tier&&rates.card[tier]&&!text.includes('区域名片'))return {...p,price:tier+' 元/月',detail:'企业付费 '+tier+' 元档包含 '+rates.card[tier]+' 条。办理前核对名片类型和超套计费。'}
 }
 return p
}
