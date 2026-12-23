'use strict';
const $=id=>document.getElementById(id), pages=['Visão geral','Portfólio','Projetos','Roadmap','Gestão de pessoas','Capacidade do time','Apontamento de horas','Indicadores','Configurações (inativa)','Fluxo de projetos','Bolsão'], icons=['▦','▣','▤','▥','♙','▥','◷','↗','⚙','⇥','▰'], colors={'Em andamento':'#ff0000','Em risco':'#d97706','Concluído':'#16804a','Planejado':'#a1a1aa'}, fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1}), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), sum=a=>a.reduce((s,v)=>s+Number(v.Horas),0), unique=a=>[...new Set(a)].sort(), date=(s)=>new Date(s+'T00:00:00Z'), day=s=>String(s).split('T')[0], br=s=>s.split('-').reverse().join('/'), add=(s,n)=>new Date(date(s).getTime()+n*86400000).toISOString().slice(0,10);
const stages=[["Portfólio e priorização","Selecionar o que gera mais valor","#cf2027"],["Descoberta e planejamento","Entender e dimensionar","#b94031"],["Desenho da solução","Validar e aprovar","#7040bd"],["Construção e testes","Desenvolver e homologar","#2563b9"],["Operação e valor","Entregar e evoluir","#20834c"]];
let flowStatus='',flowSearch='',consultoria='';
let page=pages[0], data, search='', week='', person='';
const groups=[{main:0,views:[0,7],labels:['Dashboard','Indicadores']},{main:1,views:[1],labels:['Portfólio']},{main:2,views:[2,3,9],labels:['Lista de projetos','Roadmap','Fluxo de projetos']},{main:4,views:[4,5,6],labels:['Colaboradores','Capacidade do time','Apontamento de horas']},{main:10,views:[10],labels:['Bolsão']}];
const currentGroup=()=>groups.find(g=>g.views.includes(pages.indexOf(page)))||groups[0];
function makeBook(d){const w=XLSX.utils.book_new();for(const [n,rows] of Object.entries(d))XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(rows),n);return w}
function applyData(parsed,label){data=parsed;createDailyData();$('source').textContent=label;$('portfolio').innerHTML=option('','Todos')+unique(data.Projetos.map(p=>p['Portfólio'])).map(x=>option(x,x)).join('');week='';person='';search='';consultoria='';render()}
const option=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>', panel=(t,c)=>'<section class="panel"><h2>'+esc(t)+'</h2>'+c+'</section>', card=(t,v)=>'<div class="card"><small>'+esc(t)+'</small><strong>'+esc(v)+'</strong></div>', cards=items=>'<div class="cards">'+items.map(x=>card(...x)).join('')+'</div>', status=s=>'<span class="status" style="color:'+ (colors[s]||'#52525b')+'">'+esc(s)+'</span>';
function table(rows,keys){if(!rows.length)return '<p class="muted">Nenhum registro.</p>';keys=keys||Object.keys(rows[0]);return '<div class="scroll"><table><thead><tr>'+keys.map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+keys.map(k=>'<td>'+(k==='Status'?status(r[k]):esc(typeof r[k]==='number'?fmt(r[k]):r[k]))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function bars(rows,max){max=max||Math.max(1,...rows.map(r=>r[1]));return rows.map(([n,v,c])=>'<div class="barrow"><span>'+esc(n)+'</span><div class="track"><div class="fill" style="width:'+Math.max(0,Math.min(100,v/max*100))+'%;background:'+(c||'red')+'"></div></div><b>'+fmt(v)+'</b></div>').join('')||'<p class="muted">Sem dados.</p>'}
function donut(p){let pos=0;const groups=unique(p.map(x=>x.Status)).map(s=>[s,p.filter(x=>x.Status===s).length]);const stops=groups.map(([s,n])=>{const a=pos;pos+=100*n/p.length;return (colors[s]||'#888')+' '+a+'% '+pos+'%'});return '<div class="donut" style="background:'+(stops.length?'conic-gradient('+stops.join(',')+')':'#eee')+'"><b>'+p.length+'</b></div><div class="legend">'+groups.map(([s,n])=>'<span><i class="dot" style="background:'+(colors[s]||'#888')+'"></i>'+esc(s)+' · '+n+'</span>').join('')+'</div>'}

const YEAR='2027', yearStart=YEAR+'-01-01', yearEnd=YEAR+'-12-31';
const months=Array.from({length:12},(_,i)=>YEAR+'-'+String(i+1).padStart(2,'0')), labels=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const monthNames=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const weekdays=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const monthOf=x=>String(x.Data||x.Mes||'').slice(0,7), monthEnd=m=>add(m==='2027-12'?'2028-01-01':new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5,7)),1)).toISOString().slice(0,10),-1);
const rangeDays=(a,b)=>{let out=[];for(let d=a;d<=b;d=add(d,1))out.push(d);return out};
const isWorkday=d=>![0,6].includes(date(d).getUTCDay()), shortDay=d=>d.slice(8,10)+'/'+d.slice(5,7);
const weeks=[];
function isoWeek(d){const dt=date(d);dt.setUTCDate(dt.getUTCDate()+4-(dt.getUTCDay()||7));const y=dt.getUTCFullYear(),start=new Date(Date.UTC(y,0,1));return {year:y,number:Math.ceil(((dt-start)/86400000+1)/7)}}
for(let start=add(yearStart,-((date(yearStart).getUTCDay()+6)%7));start<=yearEnd;start=add(start,7)){
  const info=isoWeek(start),key=info.year+'-W'+String(info.number).padStart(2,'0'),end=add(start,6);
  const first=start<yearStart?yearStart:start,last=end>yearEnd?yearEnd:end;
  weeks.push({key,first,last,label:'Semana '+String(info.number).padStart(2,'0')+(info.year!==Number(YEAR)?'/'+info.year:'')+' · '+shortDay(first)+' a '+shortDay(last)});
}
let periodMode='year',selectedMonth=months[0],selectedWeek=weeks.find(w=>w.key===YEAR+'-W01').key,flowMonth=months[0],flowDay='';
let dailyPlan=[], dailyBolsao=[];
const weekChosen=()=>weeks.find(w=>w.key===selectedWeek)||weeks[0];
function windowOfPeriod(){if(periodMode==='month')return [selectedMonth+'-01',monthEnd(selectedMonth)];if(periodMode==='week')return [weekChosen().first,weekChosen().last];return [yearStart,yearEnd]}
const periodColumns=()=>periodMode==='year'?months:rangeDays(...windowOfPeriod());
const isMonthKey=k=>String(k).length===7, columnStart=k=>isMonthKey(k)?k+'-01':k,columnEnd=k=>isMonthKey(k)?monthEnd(k):k;
const periodName=()=>periodMode==='year'?'Ano de 2027':periodMode==='month'?monthNames[months.indexOf(selectedMonth)]+' de 2027':weekChosen().label;
const periodUnit=()=>periodMode==='year'?'mês':'dia';
const active=(p,k)=>p['Início']<=columnEnd(k)&&p.Fim>=columnStart(k);
const overlaps=(p,start,end)=>p['Início']<=end&&p.Fim>=start;
const rowsAt=(rows,k)=>rows.filter(x=>isMonthKey(k)?monthOf(x)===k:day(x.Data||'')===k);
const totalAt=(rows,k)=>sum(rowsAt(rows,k));
const within=(rows,start,end)=>rows.filter(x=>{const d=day(x.Data||'');return d?d>=start&&d<=end:periodMode==='year'&&monthOf(x)>=start.slice(0,7)&&monthOf(x)<=end.slice(0,7)});
const projectPeriod=p=>overlaps(p,...windowOfPeriod());
const monthDays=m=>rangeDays(m+'-01',monthEnd(m));
function spreadUnits(value,days,scale){
  const units=Math.round(Number(value||0)*scale),sign=units<0?-1:1,n=Math.abs(units),q=Math.floor(n/days.length),r=n%days.length;
  return days.map((d,i)=>[d,sign*(q+(i<r?1:0))/scale]);
}
function createDailyData(){
  const projects=new Map(data.Projetos.map(p=>[p.ID,p]));
  dailyPlan=(data.Planejamento||[]).flatMap(x=>{
    if(x.Data)return [x];
    const m=monthOf(x);if(!months.includes(m))return [];
    const p=projects.get(x.ID),days=monthDays(m).filter(d=>!p||active(p,d)),working=days.filter(isWorkday),dates=working.length?working:days.length?days:monthDays(m).filter(isWorkday);
    return spreadUnits(x.Horas,dates,10).map(([Data,Horas])=>({...x,Data,Horas}));
  });
  dailyBolsao=(data.Bolsao||[]).flatMap(x=>{
    if(x.Data)return [x];
    const m=monthOf(x);if(!months.includes(m))return [{...x,Data:m+'-01'}];
    const dates=monthDays(m).filter(isWorkday);
    return spreadUnits(x.Consumo,dates,100).map(([Data,Consumo],i)=>({...x,Data,Consumo,Adiantamento:i===0?Number(x.Adiantamento||0):0}));
  });
}
function renderPeriodControls(){
  document.querySelectorAll('#period-modes button').forEach(b=>{const on=b.dataset.mode===periodMode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  const select=$('period-choice'),label=$('period-choice-label');
  select.hidden=label.hidden=periodMode==='year';
  if(periodMode==='month'){label.textContent='Mês';select.innerHTML=months.map((m,i)=>option(m,monthNames[i]+'/2027')).join('');select.value=selectedMonth}
  if(periodMode==='week'){label.textContent='Semana do ano';select.innerHTML=weeks.map(w=>option(w.key,w.label)).join('');select.value=selectedWeek}
  $('period-caption').textContent=periodMode==='year'?'Janeiro a dezembro de 2027':periodMode==='month'?monthNames[months.indexOf(selectedMonth)]+' de 2027':weekChosen().label+' · semanas ISO (seg–dom)';
  $('period-help').textContent=periodMode==='year'?'Totais mensais e consolidados no ano.':'Detalhe diário fictício; consolidado do período selecionado.';
}
function matrix(rows,fn,totalFn,yearLabel=periodMode==='year'?'Ano':'Total do período'){
  const cols=periodColumns(),daily=periodMode!=='year';
  const headers=cols.map(k=>daily?'<th scope="col" class="'+(!isWorkday(k)?'weekend':'')+'"><span class="day-name">'+weekdays[date(k).getUTCDay()]+'</span><span>'+shortDay(k)+'</span></th>':'<th scope="col">'+labels[months.indexOf(k)]+'</th>').join('');
  return '<div class="scroll"><table class="annual '+(daily?'daily '+(periodMode==='week'?'weekly':'monthly-days'):'')+'"><thead><tr><th scope="col">Indicador / item</th>'+headers+'<th scope="col">'+esc(yearLabel)+'</th></tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+esc(row.label)+'</th>'+cols.map(k=>'<td class="'+(daily&&!isWorkday(k)?'weekend':'')+'">'+fn(row,k)+'</td>').join('')+'<td><b>'+totalFn(row)+'</b></td></tr>').join('')+'</tbody></table></div>';
}
const num=n=>fmt(n), hrs=n=>fmt(n)+' h', none='—', pct=n=>fmt(n)+'%';
const capCache=new Map();
function capacity(person,k){if(isMonthKey(k))return 176;if(!isWorkday(k))return 0;const m=k.slice(0,7);if(!capCache.has(m))capCache.set(m,new Map(spreadUnits(176,monthDays(m).filter(isWorkday),10)));return capCache.get(m).get(k)||0}
const periodCapacity=p=>periodColumns().reduce((s,k)=>s+capacity(p,k),0);
const countRange=(p,field)=>{const [start,end]=windowOfPeriod();return p.filter(x=>x[field]>=start&&x[field]<=end).length};
function gantt(p){return matrix(p.map(x=>({label:x.Projeto,p:x})),(r,k)=>active(r.p,k)?'<span class="month-block" title="Execução prevista">●</span>':none,r=>periodColumns().filter(k=>active(r.p,k)).length+(periodMode==='year'?' meses':' dias'))}
function flowBoard(p){
  const e=data.Evolucao||[],selected=p.filter(x=>!flowSearch||[x.Projeto,x.Responsável,x.ID].some(v=>String(v).toLowerCase().includes(flowSearch.toLowerCase())));
  const stageAt=(project,k)=>active(project,k)?e.find(x=>x.ID===project.ID&&monthOf(x)===k.slice(0,7)):undefined;
  const cols=periodColumns(),annual=periodMode==='year';
  if(!annual&&!cols.includes(flowDay))flowDay=cols[0];
  const snapshot=annual?flowMonth:flowDay;
  const list=selected.filter(x=>stageAt(x,snapshot));
  const cardsHtml=x=>'<article class="flow-card"><div class="flow-meta">'+esc(x.ID)+' · '+esc(x['Portfólio'])+'</div><h3>'+esc(x.Projeto)+'</h3><p>'+esc(x.Responsável)+'</p><small>Prioridade: '+esc(x.Prioridade)+'</small></article>';
  return panel('Distribuição por etapa — previsão',matrix(stages.map((x,i)=>({label:(i+1)+'. '+x[0],stage:i+1})),(r,k)=>num(selected.filter(p=>stageAt(p,k)?.Etapa===r.stage).length),r=>num(selected.filter(p=>cols.some(k=>stageAt(p,k)?.Etapa===r.stage)).length)))+
    panel('Evolução de cada projeto',matrix(selected.map(p=>({label:p.Projeto,p})),(r,k)=>{const e=stageAt(r.p,k);return e?'<span class="stage-cell" style="background:'+stages[e.Etapa-1][2]+'" title="'+esc(stages[e.Etapa-1][0])+'">'+e.Etapa+'</span>':none},r=>{const e=stageAt(r.p,cols[cols.length-1]);return e?esc(stages[e.Etapa-1][0]):none},'Etapa no fechamento'))+
    '<div class="toolbar"><label>'+(annual?'Mês':'Dia')+' do Kanban <select id="flowMonth">'+cols.map(k=>option(k,annual?labels[months.indexOf(k)]+'/2027':weekdays[date(k).getUTCDay()]+' '+shortDay(k))).join('')+'</select></label><input id="flowSearch" type="search" placeholder="Buscar projeto ou responsável" value="'+esc(flowSearch)+'"></div>'+
    '<div class="flow-scroll"><div class="flow-board">'+stages.map(([name,desc,color],i)=>{const a=list.filter(x=>stageAt(x,snapshot)?.Etapa===i+1);return '<section class="flow-col" style="--stage:'+color+'"><header class="flow-head"><div class="flow-number">'+(i+1)+'</div><div><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small></div><b class="flow-count">'+a.length+'</b></header><div class="flow-items">'+(a.map(cardsHtml).join('')||'<p class="muted">Nenhum projeto</p>')+'</div></section>'}).join('')+'</div></div><p class="muted">Etapas previstas; o consolidado por etapa conta projetos distintos, não a soma dos dias ou meses. A etapa no fechamento é a etapa no último dia ou mês exibido.</p>';
}
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=cents=>currency.format(cents/100);
const cents=n=>Math.round(Number(n||0)*100);
const sumMoney=(rows,key)=>rows.reduce((s,x)=>s+cents(x[key]),0);
function bolsaoTotals(rows,start=yearStart,end=yearEnd){
  const initial=rows.filter(x=>day(x.Data)<start);
  const period=rows.filter(x=>day(x.Data)>=start&&day(x.Data)<=end);
  const opening=sumMoney(initial,'Adiantamento')-sumMoney(initial,'Consumo');
  const advance=sumMoney(period,'Adiantamento'), usage=sumMoney(period,'Consumo');
  const available=opening+advance;
  return {opening,advance,usage,available,balance:available-usage,percent:available>0?100*usage/available:null};
}
const balanceText=n=>'<span class="'+(n<0?'overload':'')+'">'+esc(money(n))+'</span>';
function bolsaoComparison(rows,start,end){
  if(!rows.length)return '<p class="muted">Nenhuma consultoria cadastrada.</p>';
  return '<div class="scroll"><table class="bolsao-summary"><thead><tr><th>Consultoria</th><th>Saldo inicial</th><th>Adiantamento previsto</th><th>Consumo previsto</th><th>Saldo final</th><th>Utilização</th></tr></thead><tbody>'+
    rows.map(r=>{const t=bolsaoTotals(r.rows,start,end),utilization=t.percent===null?none:pct(t.percent);
    return '<tr><th scope="row">'+esc(r.label)+'</th><td>'+esc(money(t.opening))+'</td><td>'+esc(money(t.advance))+'</td><td>'+esc(money(t.usage))+'</td><td>'+balanceText(t.balance)+'</td><td><div class="bolsao-util"><div class="track"><div class="fill" style="width:'+Math.max(0,Math.min(100,t.percent??0))+'%;background:'+(t.balance<0?'#b91c1c':'#2563b9')+'"></div></div><b class="'+(t.balance<0?'overload':'')+'">'+esc(utilization)+'</b></div></td></tr>'}).join('')+'</tbody></table></div>';
}
function bolsaoView(){
  const [start,end]=windowOfPeriod(),entries=dailyBolsao.filter(x=>day(x.Data)<=yearEnd),names=unique(entries.map(x=>x.Consultoria));
  if(consultoria&&!names.includes(consultoria))consultoria='';
  const selected=entries.filter(x=>!consultoria||x.Consultoria===consultoria),items=names.filter(n=>!consultoria||consultoria===n).map(n=>({label:n,rows:selected.filter(x=>x.Consultoria===n)}));
  const t=bolsaoTotals(selected,start,end);
  const value=(key,k)=>sumMoney(rowsAt(selected,k),key);
  const summaryRows=[
    {label:'Adiantamentos previstos',cell:k=>money(value('Adiantamento',k)),total:()=>money(t.advance)},
    {label:'Consumo previsto',cell:k=>money(value('Consumo',k)),total:()=>money(t.usage)},
    {label:'Saldo ao fim do '+periodUnit(),cell:k=>balanceText(bolsaoTotals(selected,start,columnEnd(k)).balance),total:()=>balanceText(t.balance)}
  ];
  return '<div class="toolbar bolsao-toolbar"><label for="consultoria">Consultoria</label><select id="consultoria">'+option('','Todas')+names.map(n=>option(n,n)).join('')+'</select><small>Valores fictícios em reais (R$)</small></div>'+
    '<div class="bolsao-kpis">'+cards([['Adiantamentos previstos',money(t.advance)],['Consumo previsto',money(t.usage)],['Saldo previsto no fechamento',money(t.balance)],['Utilização do bolsão',t.percent===null?none:pct(t.percent)]])+'</div>'+
    panel('Movimentação financeira', '<p class="bolsao-opening">Saldo inicial do período: <b>'+esc(money(t.opening))+'</b></p>'+matrix(summaryRows,(r,k)=>r.cell(k),r=>r.total(),'Total / saldo final'))+
    panel('Consolidado por consultoria',bolsaoComparison(items,start,end))+
    panel('Saldo por consultoria',matrix(items,(r,k)=>balanceText(bolsaoTotals(r.rows,start,columnEnd(k)).balance),r=>balanceText(bolsaoTotals(r.rows,start,end).balance),'Saldo final'))+
    '<p class="muted">Saldo final = saldo inicial + adiantamentos − consumo do período. A utilização considera o saldo inicial mais adiantamentos. Saldos não são somados. Nos dados fictícios, os adiantamentos mensais ocorrem no primeiro dia útil e o consumo é rateado nos dias úteis; o filtro de portfólio não se aplica.</p>';
}

function render(){if(!data)return;renderPeriodControls();const group=currentGroup();$('portfolio').disabled=page===pages[10];$('portfolio-context').hidden=page!==pages[10];$('title').textContent=pages[group.main];$('crumb').textContent=pages[group.main]+(page===pages[group.main]?'':' / '+page);document.querySelectorAll('#nav button').forEach((b,i)=>{const active=groups[i]===group;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false')});$('subnav').innerHTML=group.views.length>1?group.views.map((v,i)=>'<button type="button" class="'+(pages[v]===page?'active':'')+'" aria-pressed="'+(pages[v]===page)+'">'+esc(group.labels[i])+'</button>').join(''):'';document.querySelectorAll('#subnav button').forEach((b,i)=>b.onclick=()=>{page=pages[group.views[i]];render()});const f=$('portfolio').value,p=data.Projetos.filter(x=>!f||x['Portfólio']===f),ids=new Set(p.map(x=>x.ID)),h=data.Horas.filter(x=>ids.has(x.ID)),people=data.Pessoas, byId=id=>sum(h.filter(x=>x.ID===id)), byPerson=n=>sum(h.filter(x=>x.Pessoa===n));let out='';

const [periodStart,periodEnd]=windowOfPeriod(),cols=periodColumns();
const plan=within(dailyPlan.filter(x=>ids.has(x.ID)),periodStart,periodEnd),actual=within(h,periodStart,periodEnd),allPlan=within(dailyPlan,periodStart,periodEnd);
const hoursRows=(items,key,source)=>items.map(x=>({label:x[key],rows:source.filter(y=>y[key]===x[key])}));
const hoursMatrix=rows=>matrix(rows,(r,k)=>hrs(totalAt(r.rows,k)),r=>hrs(sum(r.rows)));
const activeProjects=p.filter(projectPeriod);
const cellEvents=(field,k)=>p.filter(x=>x[field]>=columnStart(k)&&x[field]<=columnEnd(k)).length;
const ratio=(n,d)=>d>0?'<span class="'+(n>d?'overload':'')+'">'+pct(100*n/d)+'</span>':n>0?'<span class="overload" title="Sem capacidade no dia">—</span>':none;
if(page===pages[0]){
  const metrics=[{label:'Projetos ativos previstos',f:k=>p.filter(x=>active(x,k)).length,t:activeProjects.length},{label:'Inícios previstos',f:k=>cellEvents('Início',k),t:countRange(p,'Início')},{label:'Conclusões previstas',f:k=>cellEvents('Fim',k),t:countRange(p,'Fim')},{label:'Horas planejadas',f:k=>totalAt(plan,k),t:sum(plan)},{label:'Horas realizadas',f:k=>totalAt(actual,k),t:sum(actual)}];
  out=cards([['Projetos no período',activeProjects.length],['Horas planejadas',hrs(sum(plan))],['Horas realizadas',hrs(sum(actual))],['Colaboradores',people.length]])+panel('Resumo do período',matrix(metrics,(r,k)=>num(r.f(k)),r=>num(r.t)))+panel('Horas planejadas por projeto',hoursMatrix(p.map(x=>({label:x.Projeto,rows:plan.filter(y=>y.ID===x.ID)}))));
}
else if(page===pages[1]){const names=unique(p.map(x=>x['Portfólio']));const rows=names.map(n=>({label:n,p:p.filter(x=>x['Portfólio']===n)}));out=panel('Projetos ativos previstos por portfólio',matrix(rows,(r,k)=>num(r.p.filter(x=>active(x,k)).length),r=>num(r.p.filter(projectPeriod).length)))+panel('Horas planejadas por portfólio',hoursMatrix(rows.map(r=>({label:r.label,rows:plan.filter(x=>r.p.some(y=>y.ID===x.ID))}))))}
else if(page===pages[2]){const rows=p.filter(x=>x.Projeto.toLowerCase().includes(search.toLowerCase()));out='<div class="toolbar"><input id="search" type="search" placeholder="Buscar projeto" value="'+esc(search)+'"></div>'+panel('Lista de projetos — horas planejadas',hoursMatrix(rows.map(x=>({label:x.Projeto+' · '+x.Responsável,rows:plan.filter(y=>y.ID===x.ID)}))))+panel('Cadastro dos projetos',table(rows.map(x=>({...x,'Horas planejadas no período':sum(plan.filter(y=>y.ID===x.ID))})),['Projeto','Portfólio','Responsável','Início','Fim','Prioridade','Horas planejadas no período']))}
else if(page===pages[3])out=panel('Roadmap — execução prevista por '+periodUnit(),gantt(p))
else if(page===pages[4])out=panel('Colaboradores — horas planejadas no filtro',hoursMatrix(hoursRows(people,'Pessoa',plan)))+panel('Equipe',table(people))
else if(page===pages[5]){const rows=people.map(x=>({label:x.Pessoa,p:x,rows:allPlan.filter(y=>y.Pessoa===x.Pessoa)}));out=panel('Capacidade disponível (horas)',matrix(rows,(r,k)=>hrs(capacity(r.p,k)),r=>hrs(periodCapacity(r.p))))+panel('Ocupação planejada — todos os portfólios',matrix(rows,(r,k)=>ratio(totalAt(r.rows,k),capacity(r.p,k)),r=>ratio(sum(r.rows),periodCapacity(r.p))))+panel('Horas planejadas no portfólio selecionado',hoursMatrix(hoursRows(people,'Pessoa',plan)))+'<p class="muted">Capacidade de 176 h por pessoa/mês. Na visão diária, essa capacidade é distribuída entre os dias úteis, sem descontar férias, feriados ou ausências; fins de semana têm capacidade zero.</p>'}
else if(page===pages[6]){const ns=people.filter(x=>!person||x.Pessoa===person);out='<div class="toolbar"><label>Pessoa <select id="person">'+option('','Todas')+people.map(x=>option(x.Pessoa,x.Pessoa)).join('')+'</select></label></div>'+panel('Horas realizadas por pessoa',hoursMatrix(hoursRows(ns,'Pessoa',actual)))+'<p class="muted">2027 é planejamento futuro; não há apontamentos realizados na base fictícia. Para detalhe diário, apontamentos reais devem conter a data.</p>'}
else if(page===pages[7]){const rows=p.map(x=>({label:x.Projeto,rows:plan.filter(y=>y.ID===x.ID),actual:actual.filter(y=>y.ID===x.ID)}));out=panel('Planejado por projeto',hoursMatrix(rows))+panel('Realizado por projeto',hoursMatrix(rows.map(r=>({...r,rows:r.actual}))))+panel('Consumo do planejado',matrix(rows,(r,k)=>ratio(totalAt(r.actual,k),totalAt(r.rows,k)),r=>ratio(sum(r.actual),sum(r.rows))))}
else if(page===pages[9])out=flowBoard(p);
else if(page===pages[10])out=bolsaoView();
else out='';
$('view').innerHTML=out;if($('consultoria')){$('consultoria').value=consultoria;$('consultoria').onchange=e=>{consultoria=e.target.value;render()}}if($('search')){$('search').oninput=e=>{search=e.target.value;const pos=e.target.selectionStart;render();$('search').focus();$('search').setSelectionRange(pos,pos)}}if($('week')){$('week').value=week;$('week').onchange=e=>{week=e.target.value;render()}}if($('person')){$('person').value=person;$('person').onchange=e=>{person=e.target.value;render()}}if($('flowMonth')){$('flowMonth').value=periodMode==='year'?flowMonth:flowDay;$('flowMonth').onchange=e=>{if(periodMode==='year')flowMonth=e.target.value;else flowDay=e.target.value;render()}}if($('flowStatus')){$('flowStatus').value=flowStatus;$('flowStatus').onchange=e=>{flowStatus=e.target.value;render()}}if($('flowSearch'))$('flowSearch').oninput=e=>{flowSearch=e.target.value;const pos=e.target.selectionStart;render();$('flowSearch').focus();$('flowSearch').setSelectionRange(pos,pos)};}
$('nav').innerHTML=groups.map(g=>'<button><span aria-hidden="true">'+icons[g.main]+'</span>'+esc(pages[g.main])+'</button>').join('');document.querySelectorAll('#nav button').forEach((b,i)=>b.onclick=()=>{page=pages[groups[i].main];render();if(innerWidth<700)document.body.classList.add('hidden')});$('toggle').onclick=()=>document.body.classList.toggle('hidden');$('portfolio').onchange=render;document.querySelectorAll('#period-modes button').forEach(b=>b.onclick=()=>{periodMode=b.dataset.mode;render()});$('period-choice').onchange=e=>{if(periodMode==='month')selectedMonth=e.target.value;else if(periodMode==='week')selectedWeek=e.target.value;render()};$('download').onclick=()=>{if(typeof XLSX==='undefined'){ $('error').textContent='Biblioteca Excel indisponível.';return } if(data)XLSX.writeFile(makeBook(data),'projetos.xlsx')};if(innerWidth<700)document.body.classList.add('hidden');async function loadJSON(){try{const response=await fetch('./data/mock.json',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);const d=await response.json();if(!['Projetos','Pessoas','Horas'].every(k=>Array.isArray(d[k])))throw Error('Estrutura JSON inválida');applyData(d,'Base fictícia · JSON');$('error').textContent=''}catch(e){$('error').textContent='Não foi possível carregar data/mock.json: '+e.message}}loadJSON();
