from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter
from pathlib import Path
from datetime import date,timedelta
import random
def gerar():
 r=random.Random(42); w=Workbook(); w.remove(w.active)
 names=['Ana Lima','Bruno Silva','Carla Souza','Diego Santos','Elisa Costa','Felipe Rocha','Gabriela Alves','Hugo Martins']
 projects=['Data Platform','Automação de indicadores','AI Enablement','Governança de dados','Fraude e risco','Mobilidade Analytics','Qualidade de dados','Migração cloud','Customer Insights','Lakehouse','Previsão de demanda','Catálogo de dados']
 p=[['ID','Projeto','Portfólio','Responsável','Status','Prioridade','Início','Fim','Progresso','Horas planejadas']]
 for i,n in enumerate(projects):
  s=['Em andamento','Em risco','Concluído','Planejado'][i%4]; start=date(2026,9,1)+timedelta(days=i*7); p.append([f'P{i+1:02}',n,['Data','Analytics','AI'][i%3],names[i%8],s,['Alta','Média','Baixa'][i%3],str(start),str(start+timedelta(days=90)),100 if s=='Concluído' else 0 if s=='Planejado' else r.randint(20,85),r.randint(150,500)])
 people=[['Pessoa','Equipe','Capacidade semanal']]+[[n,['Data Engineering','Analytics','AI'][i%3],40] for i,n in enumerate(names)]
 h=[['Data','Pessoa','ID','Horas']]
 for k in range(10):
  for i,n in enumerate(names):
   for j in range(2):
    ids=[x[0] for x in p[1:] if x[4]!='Planejado']; h.append([str(date(2026,9,28)+timedelta(weeks=k)),n,ids[(i+j+k)%len(ids)],r.randint(8,20)])
 for name,rows in [('Projetos',p),('Pessoas',people),('Horas',h)]:
  s=w.create_sheet(name)
  for row in rows: s.append(row)
  for c in s[1]: c.fill=PatternFill('solid',fgColor='FF0000'); c.font=Font(bold=True,color='FFFFFF')
  for col in s.columns: s.column_dimensions[get_column_letter(col[0].column)].width=max(len(str(c.value)) for c in col)+3
  s.freeze_panes='A2'; s.auto_filter.ref=s.dimensions
 path=Path(__file__).parent/'data'/'mock.xlsx'; path.parent.mkdir(exist_ok=True); w.save(path)
 return path
if __name__=='__main__': print(gerar())
