globalThis.createLeaderCustomers=function(esc,{drawer,field,paragraph}){
  const date=new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
  function filterOptions(data,key){
    return customerFilterOptions(data.records||[],key,data.filters[key]).map(({id,name})=>
      `<option value="${esc(id)}"${id===data.filters[key]?' selected':''}>${esc(name)}</option>`).join('')
  }

  function rows(data){
    if(data.error&&!data.records)return '<p class="leader-inline-empty" role="status">暂时无法读取客户资料，请确认客户经理端已启动后重试。</p>'
    if(!data.records)return '<p class="leader-inline-empty" role="status">正在读取客户资料…</p>'
    const query=data.query.trim().toLowerCase()
    const matches=data.records.filter(c=>matchesCustomerFilters(c,data.filters)&&[c.name,c.person,c.phone,c.industry,c.tags,c.region,c.manager].join(' ').toLowerCase().includes(query))
    if(!matches.length)return `<p class="leader-inline-empty" role="status">${query||data.filters.region||data.filters.manager?'没有匹配的客户。':'暂无客户资料。'}</p>`
    return `<div class="leader-table-wrap"><table class="leader-table customer-table" aria-label="客户资料清单">
      <thead><tr><th scope="col">客户单位</th><th scope="col">行业</th><th scope="col" class="customer-assignment-col">地区</th><th scope="col" class="customer-assignment-col">责任客户经理</th><th scope="col">联系人</th><th scope="col">最近更新</th></tr></thead>
      <tbody>${matches.map(c=>`<tr>
        <td><button type="button" class="workbench-project-link" data-action="open-customer" data-id="${esc(c.id)}">${esc(c.name)}</button>${c.tags?`<small>${esc(c.tags)}</small>`:''}
          <small class="customer-assignment">${esc([c.region,c.manager].filter(Boolean).join(' · ')||'未分配')}</small></td>
        <td>${esc(c.industry||'—')}</td><td class="customer-assignment-col">${esc(c.region||'未分配')}</td><td class="customer-assignment-col">${esc(c.manager||'未分配')}</td>
        <td>${esc(c.person||'—')}${c.role?`<small>${esc(c.role)}</small>`:''}</td><td>${c.at?esc(date.format(c.at)):'—'}</td>
      </tr>`).join('')}</tbody>
      </table></div><div class="workbench-foot">共 ${matches.length} 个客户${data.error?' · 同步暂不可用':''}</div>`
  }

  function render(data){
    return `<header class="workbench-heading"><h1>客户数据</h1></header>
      <section class="card workbench-card">
        <div class="workbench-actions">
          <input type="search" class="workbench-search" data-customer-search aria-label="搜索客户资料" placeholder="搜索单位、联系人、行业或标签" value="${esc(data.query)}">
          ${Object.entries(customerFilterFields).map(([key,{label}])=>`<select class="leader-select" data-customer-filter="${key}" aria-label="${label}">${filterOptions(data,key)}</select>`).join('')}
          <button type="button" class="leader-btn" data-action="refresh-customers">刷新数据</button>
        </div>
        <div id="customer-rows">${rows(data)}</div>
      </section>`
  }
  function detail(c){
    if(!c)return ''
    const recommended=recommendCustomerService(c,leaderCustomerProducts)
    const facts=[['地区',c.region||'未分配'],['责任客户经理',c.manager||'未分配'],['联系人',c.person],['职位',c.role],['联系电话',c.phone],['行业',c.industry],['预算范围',c.budget],['计划时间',c.time],['标签',c.tags],['最近更新',c.at?date.format(c.at):'']]
    const sections=[['需求摘要',c.need],['客户痛点',c.pain],['已办业务',c.services]]
    const followUp=[['下一步动作',c.next],['最近对话摘要',c.summary]]
    const body=`<dl class="workbench-facts">${facts.map(([label,value])=>field(label,value||'—')).join('')}</dl>`+
      sections.filter(([,value])=>value).map(([label,value])=>paragraph(label,value)).join('')+
      `<section class="customer-recommendation" aria-label="推荐后续服务"><h3>推荐后续服务</h3>
        ${recommended.name?`<strong>${esc(recommended.name)}</strong>`:''}
        <dl>${field('推荐理由',recommended.reason)}${field('下一步建议',recommended.next)}</dl>
      </section>`+
      followUp.filter(([,value])=>value).map(([label,value])=>paragraph(label,value)).join('')
    return drawer(c.name,body,'','close-customer','关闭客户详情')
  }

  return {render,rows,detail,filterOptions}
}
