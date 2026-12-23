const followUpIndustryPreferences=[
 [/制造|加工/,['vpn','line','sec']],
 [/教育|托育/,['smoke','ftto']],
 [/运输|物流|物业/,['location','radio','camera']],
 [/公共服务|政府|医疗/,['card','record','control']],
 [/零售|园区/,['vpn','ftto','location']]
]

function recommendCustomerService(customer,catalog){
 const ownedText=simple(customer.services)
 const owned=catalog.filter(product=>ownedText.includes(simple(product.name)))
 const candidates=catalog.filter(product=>!owned.includes(product))
 const preferences=followUpIndustryPreferences.find(([pattern])=>pattern.test(customer.industry||''))?.[1]||[]
 const pick=statement=>{
  if(!statement)return null
  const ranked=scoreProductMatches(candidates,statement).filter(match=>match.score>=4)
  const best=ranked.find(match=>match.score===ranked[0]?.score&&preferences.includes(match.id))||ranked[0]
  return candidates.find(product=>product.id===best?.id)
 }
 for(const statement of [customer.need,customer.pain,customer.next]){
  const product=pick(statement)
  if(product){
   const text=statement.trim().replace(/[。！？；]+$/,'')
   const excerpt=text.length>100?text.slice(0,100)+'…':text
   return {name:product.name,reason:`客户资料提到「${excerpt}」。${product.reason}`,next:product.check}
  }
 }
 const radio=owned.find(product=>product.id==='radio')
 const location=candidates.find(product=>product.id==='location')
 if(radio&&location&&/调度/.test([customer.need,customer.tags].join(' '))){
  return {name:location.name,reason:`已办理${radio.name}。如果门店调度还需要查看外勤人员的位置，可以评估定位服务。`,next:location.check}
 }
 const product=pick(customer.tags)
 if(product)return {name:product.name,reason:`根据客户的「${customer.tags}」标签匹配。${product.reason}`,next:product.check}
 return {name:'',reason:'现有资料里暂无可匹配的新增服务。',next:'回访确认使用场景、现有服务和待解决的问题，再评估后续服务。'}
}
