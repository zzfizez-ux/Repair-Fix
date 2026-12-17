"""python scripts/kba.py fz2_2026.xlsx (openpyxl). Keep manufacturer groups separate."""
import json,re,sys,openpyxl
from collections import defaultdict
w=openpyxl.load_workbook(sys.argv[1],read_only=True,data_only=True)
records=defaultdict(set)
for table,offset in [(1,1),(5,2),(7,1)]:
    codes=defaultdict(set)
    for r in w[f'FZ 2.{table}'].values:
        if r[offset]:
            codes[r[offset]].update(re.findall(r'\b[0-9]{4}\b',str(r[offset+1])))
    maker=name=''
    for r in w[f'FZ 2.{table+1}'].values:
        if r[1]:
            maker,name=r[1],''
        if r[2] is not None:
            name=str(r[2]).strip()
        tsn=str(r[3]).strip()
        if not codes[maker] or not name or name in ('-','SONSTIGE/NICHT GETYPT','ZUSAMMEN') or not re.fullmatch('[A-Z0-9]{3}',tsn) or tsn=='000':
            continue
        kw=str(r[4]) if table==1 and str(r[4]).isdigit() else ''
        fuel=str(r[5]) if table==1 and r[5] in ['B','D','H','E'] else ''
        group=(maker,','.join(sorted(codes[maker])),table)
        records[group].add((tsn,name,kw,fuel))
data=[[m,c,t,sorted(rs)] for (m,c,t),rs in sorted(records.items())]
print([(t,sum(len(a) for _,_,k,a in data if k==t)) for t in (1,5,7)])
with open('public/fz2-2026.json','w') as f:json.dump(data,f,ensure_ascii=False,separators=(',',':'))
