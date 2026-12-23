"""从手册提取前台标准档位。仅限明确列，不导入内部折扣与联系人。"""
import json
import re
from pathlib import Path
from openpyxl import load_workbook
src = Path(__file__).resolve().parent
book = load_workbook(src.parent / '原始材料' / '联网业务产品手册20261112.xlsx', data_only=True, read_only=True)
rates = {}
for key, title, lo, hi in [('line', '互联网专线', 4, 17), ('vpn', '数据VPN业务-MPLS VPN', 6, 18), ('mobile', '云企产品', 8, 18)]:
    rates[key] = {}
    for idx, (a,b,c) in enumerate(book[title].iter_rows(min_row=lo,max_row=hi,max_col=3,values_only=True),lo):
        if key == 'mobile':
            assert all(isinstance(v,int) for v in (a,b,c))
            rates[key][str(a)] = [b,c,idx]
        else:
            assert re.fullmatch(r'\d+[MG]',b.strip()) and isinstance(c,int)
            rates[key][b.strip()] = [c,idx]
rates['card']={int(a):int(b) for a,b in re.findall(r'^\s*(\d+)\s+(\d+)\s+[.0-9]+\s+[.0-9]+',book['企业名片']['C12'].value,re.M)}
assert len(rates['card'])==12 and rates['line']['100M']==[14700,8]
(src/'shared'/'catalog'/'prices.js').write_text('// 仅标准资费。由 refresh_prices.py 提取。\nconst rates='+json.dumps(rates,ensure_ascii=False)+'\n')
