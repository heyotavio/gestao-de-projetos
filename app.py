import streamlit as st
import pandas as pd
import plotly.express as px
from pathlib import Path
from gerar_mock import gerar
st.set_page_config(page_title='Edenred | Project Hub',layout='wide')
default=Path(__file__).parent/'data/mock.xlsx'
if not default.exists(): gerar()
st.markdown('''<style>[data-testid="stSidebar"]{background:white;border-right:1px solid #eee} [data-testid="stMetric"]{background:white;border:1px solid #e5e5e5;border-radius:12px;padding:16px} .stApp{background:#f6f7f9}</style>''',unsafe_allow_html=True)
st.sidebar.markdown('## :red[Edenred]\nPROJECT HUB')
page=st.sidebar.radio('Navegação',['Visão geral','Portfólio','Projetos','Roadmap','Gestão de pessoas','Capacidade do time','Apontamento de horas','Indicadores','Configurações'])
u=st.sidebar.file_uploader('Importar Excel',type='xlsx')
try:
 x=pd.read_excel(u or default,sheet_name=None); p=x['Projetos']; people=x['Pessoas']; h=x['Horas']; p['Início']=pd.to_datetime(p['Início']);p['Fim']=pd.to_datetime(p['Fim']);h['Data']=pd.to_datetime(h['Data']);h=h.merge(p[['ID','Projeto','Portfólio']],on='ID',validate='many_to_one')
except Exception as e:
 st.error(f'Planilha inválida: {e}');st.stop()
st.sidebar.caption('Fonte: '+('Excel importado' if u else 'Excel fictício'))
st.title(page);st.caption('Data & AI • Mobility | Gestão de projetos e portfólio')
sel=st.sidebar.multiselect('Portfólio',sorted(p['Portfólio'].unique()),default=sorted(p['Portfólio'].unique()));p=p[p['Portfólio'].isin(sel)];h=h[h['ID'].isin(p.ID)]
colors={'Em andamento':'#ff0000','Em risco':'#f59e0b','Concluído':'#16a34a','Planejado':'#9ca3af'}
def chart(fig): st.plotly_chart(fig,use_container_width=True)
def table(df): st.dataframe(df,hide_index=True,use_container_width=True)
if page=='Visão geral':
 a,b,c,d=st.columns(4);a.metric('Projetos',len(p));b.metric('Em andamento',sum(p.Status=='Em andamento'));c.metric('Em risco',sum(p.Status=='Em risco'));d.metric('Concluídos',sum(p.Status=='Concluído'))
 a,b=st.columns(2)
 with a: chart(px.bar(h.groupby('Projeto',as_index=False).Horas.sum(),x='Horas',y='Projeto',orientation='h',title='Horas por projeto',color_discrete_sequence=['#ff0000']))
 with b: chart(px.pie(p,names='Status',color='Status',color_discrete_map=colors,hole=.65,title='Status do portfólio'))
 table(p[['Projeto','Responsável','Status','Progresso']])
elif page=='Portfólio':
 table(p.groupby('Portfólio').agg(Projetos=('ID','count'),Progresso_médio=('Progresso','mean'),Horas_planejadas=('Horas planejadas','sum')).reset_index());chart(px.bar(p,x='Portfólio',color='Status',color_discrete_map=colors,title='Projetos por portfólio'))
elif page=='Projetos':
 q=st.text_input('Buscar projeto');table(p[p.Projeto.str.contains(q,case=False,regex=False)])
elif page=='Roadmap':
 chart(px.timeline(p,x_start='Início',x_end='Fim',y='Projeto',color='Status',color_discrete_map=colors).update_yaxes(autorange='reversed'))
elif page=='Gestão de pessoas':
 table(people.merge(h.groupby('Pessoa',as_index=False).Horas.sum(),on='Pessoa',how='left').fillna({'Horas':0}))
elif page=='Capacidade do time':
 weeks=sorted(h.Data.unique());week=st.selectbox('Semana',weeks,format_func=lambda x:pd.Timestamp(x).strftime('%d/%m/%Y')) if weeks else None
 cap=people.merge(h[h.Data==week].groupby('Pessoa',as_index=False).Horas.sum(),on='Pessoa',how='left').fillna({'Horas':0});cap['Ocupação (%)']=(100*cap.Horas/cap['Capacidade semanal']).round(1);table(cap);chart(px.bar(cap,x='Pessoa',y='Ocupação (%)',color_discrete_sequence=['#ff0000']).add_hline(y=100))
elif page=='Apontamento de horas':
 person=st.multiselect('Pessoa',people.Pessoa.tolist(),default=people.Pessoa.tolist());v=h[h.Pessoa.isin(person)];st.metric('Horas apontadas',v.Horas.sum());chart(px.bar(v,x='Data',y='Horas',color='Projeto',facet_row='Pessoa',height=max(450,150*len(person))) if len(v) else px.bar());table(v)
elif page=='Indicadores':
 v=p.merge(h.groupby('ID',as_index=False).Horas.sum(),on='ID',how='left').fillna({'Horas':0});v['Consumo (%)']=(100*v.Horas/v['Horas planejadas']).round(1);table(v[['Projeto','Horas planejadas','Horas','Consumo (%)']]);chart(px.bar(v,x='Projeto',y=['Horas planejadas','Horas'],barmode='group',color_discrete_sequence=['#a1a1aa','#ff0000']))
else:
 st.info('Versão inicial: somente leitura. Para atualizar os dados, importe um Excel com as mesmas abas e colunas.');st.download_button('Baixar modelo Excel',default.read_bytes(),'mock.xlsx')
