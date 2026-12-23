# Laured Project Hub — v0.9
Portal estático de gestão de projetos e portfólio com dados fictícios.

## Navegação
- Visão geral: Dashboard e Indicadores.
- Portfólio: visão consolidada.
- Projetos: Lista de projetos, Roadmap e Fluxo de projetos.
- Gestão de pessoas: Colaboradores, Capacidade do time e Apontamento de horas.
- Bolsão: controle financeiro de adiantamentos e consumo previsto por consultoria, com visão mensal e saldo acumulado.

## Dados
Fonte única: `data/mock.json`. Edite esse arquivo no repositório para atualizar a base após o deploy. O campo Etapa representa as cinco fases do fluxo. A importação de Excel foi removida; o botão Baixar Excel continua disponível para exportação e depende do SheetJS. Os arquivos Python antigos não são utilizados pelo portal.

## Publicação
GitHub Pages: main, / (root). Site público, sem autenticação, somente dados fictícios. Não utilize dados corporativos reais sem ambiente aprovado.

## Planejamento 2027
O seletor global exibe o ano completo (meses), um mês (dias) ou uma semana ISO (dias), com consolidado no intervalo selecionado. `Planejamento` contém horas previstas por pessoa, projeto e mês; `Evolucao` contém etapas previstas por projeto e mês; `Horas` permanece reservada a apontamentos reais (vazia na base futura). Capacidade mensal fixa de 176 horas por pessoa (22 dias × 8 horas), sem descontos de férias ou ausências. Total anual de projetos ativos conta IDs distintos. As datas e alocações são fictícias.

A visão detalhada de horas planejadas por pessoa e projeto foi removida da interface; os dados de alocação permanecem no JSON para os cálculos consolidados.

## Bolsão de consultorias
`Bolsao` é uma lista de movimentos mensais em reais, com os campos `Consultoria`, `Mes` (AAAA-MM), `Adiantamento` e `Consumo`. Os valores de 2027 são exclusivamente fictícios e previstos. Para representar saldo inicial, podem ser incluídos movimentos anteriores a janeiro de 2027; o saldo inicial é o total líquido desses movimentos. O saldo final é o saldo inicial mais adiantamentos menos consumo acumulado. A utilização divide o consumo pelo saldo inicial mais adiantamentos. O total anual de saldo é o fechamento de dezembro, não a soma dos saldos mensais. O filtro de consultoria é independente do portfólio. Não publique informações financeiras reais neste repositório público.


## Granularidade diária e semana ISO
O ano permanece 2027. Em Mês, todas as datas do mês aparecem; em Semana, o intervalo é de segunda a domingo, com a numeração ISO 8601, recortado aos dias de 2027. Os dias 01–03/01 pertencem à semana 53 de 2026. As últimas datas de 2027 formam a semana 52 de 2027. Fins de semana permanecem visíveis. O período é compartilhado entre páginas.
Os registros fictícios mensais de Planejamento são rateados em décimos de hora nos dias úteis ativos do projeto. A capacidade mensal de 176 h é distribuída entre os dias úteis do mês, preservando as 176 h. Em Bolsao, o adiantamento mensal fictício é alocado ao primeiro dia útil e o consumo é rateado em centavos pelos dias úteis. Registros com Data explícita prevalecem sobre esse rateio. Para Horas realizadas, exige-se Data para visualização diária; registros apenas mensais ficam restritos à visão anual. Não são inventados apontamentos realizados. Os valores diários simulados não têm validade contábil.
Os consolidados de horas e movimentações somam o período escolhido; projetos ativos e etapas contam projetos distintos, ocupação é a razão entre as horas totais e capacidade total, e saldo financeiro é o acumulado até o fechamento (incluindo saldo inicial). O Kanban permite selecionar uma data dentro do mês ou semana.
