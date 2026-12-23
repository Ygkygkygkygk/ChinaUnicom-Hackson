const sharedCustomers=location.protocol==='http:'||location.protocol==='https:'
let customerRequest=null,customerRetry=null,customerSyncFailed=false

function startCustomerSync(){
 if(!sharedCustomers)return
 db.customerChanges||={}
 if(!db.customerSyncStarted){
  for(const customer of db.customers){
   const demo=customerSeed.find(record=>record.id===customer.id)
   if(!demo||Object.keys(customer).some(key=>key!=='at'&&JSON.stringify(customer[key])!==JSON.stringify(demo[key])))markCustomerChanged(customer)
  }
  db.customerSyncStarted=true
 }
 window.addEventListener('focus',syncCustomers)
 window.addEventListener('online',syncCustomers)
 syncCustomers()
}

function markCustomerChanged(customer){
 if(!sharedCustomers)return
 db.customerChanges[customer.id]=structuredClone(customer)
}

function syncCustomers(){
 if(!sharedCustomers||customerRequest)return
 clearTimeout(customerRetry)
 customerRequest=transferCustomers().catch(()=>{
  if(Object.keys(db.customerChanges).length){
   if(!customerSyncFailed)toast('客户资料已保存在本机，待服务恢复后同步')
   customerSyncFailed=true
   customerRetry=setTimeout(syncCustomers,4000)
  }
 }).finally(()=>{customerRequest=null})
}

async function transferCustomers(){
 for(const [id,sent] of Object.entries(db.customerChanges)){
  const response=await fetch('/api/customers',{
   method:'POST',headers:{'Content-Type':'application/json','X-Assistant':'h5'},
   body:JSON.stringify(sent),signal:AbortSignal.timeout(5000)
  })
  if(!response.ok)throw Error('Customer save failed')
  if(db.customerChanges[id]===sent)delete db.customerChanges[id]
  save()
 }
 const response=await fetch('/api/customers',{signal:AbortSignal.timeout(5000)})
 if(!response.ok)throw Error('Customer load failed')
 const {customers}=await response.json()
 const merged=new Map(customers.map(customer=>[customer.id,customer]))
 for(const customer of Object.values(db.customerChanges))merged.set(customer.id,customer)
 const next=[...merged.values()]
 if(JSON.stringify(next)!==JSON.stringify(db.customers)){
  db.customers=next
  save()
  if(tab==='people'&&!modal){
   if(detail)render('keep')
   else if($('#entries')){
    for(const el of feed.querySelectorAll('[data-customer-filter]')){
     const key=el.dataset.customerFilter
     el.innerHTML=options(customerFilterOptions(db.customers,key,customerView.filters[key]),customerView.filters[key])
    }
    $('#entries').innerHTML=assetList(customerView.query)
   }
  }
 }
 if(customerSyncFailed)toast('客户资料已同步')
 customerSyncFailed=false
 if(Object.keys(db.customerChanges).length)customerRetry=setTimeout(syncCustomers,0)
}
