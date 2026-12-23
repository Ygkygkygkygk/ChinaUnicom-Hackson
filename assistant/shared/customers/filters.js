const customerFilterFields={
 region:{label:'地区',all:'全部地区',unassigned:'未分配地区'},
 manager:{label:'责任客户经理',all:'全部责任客户经理',unassigned:'未分配客户经理'}
}
const unassignedCustomerValue='__unassigned'

function matchesCustomerFilters(customer,filters){
 return Object.keys(customerFilterFields).every(key=>!filters[key]||filters[key]===(customer[key]||unassignedCustomerValue))
}

function customerFilterOptions(records,key,selected){
 const {all,unassigned}=customerFilterFields[key]
 const values=new Set(records.map(customer=>customer[key]||unassignedCustomerValue))
 if(selected)values.add(selected)
 const options=[...values].filter(value=>value!==unassignedCustomerValue).sort((a,b)=>a.localeCompare(b,'zh-CN')).map(value=>({id:value,name:value}))
 if(values.has(unassignedCustomerValue))options.push({id:unassignedCustomerValue,name:unassigned})
 return [{id:'',name:all},...options]
}
