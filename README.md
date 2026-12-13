# Laured Project Hub — v0.7
Portal estático de gestão de projetos e portfólio com dados fictícios.

## Navegação
- Visão geral: Dashboard e Indicadores.
- Portfólio: visão consolidada.
- Projetos: Lista de projetos, Roadmap e Fluxo de projetos.
- Gestão de pessoas: Colaboradores, Capacidade do time e Apontamento de horas.

## Dados
Fonte única: `data/mock.json`. Edite esse arquivo no repositório para atualizar a base após o deploy. O campo Etapa representa as cinco fases do fluxo. A importação de Excel foi removida; o botão Baixar Excel continua disponível para exportação e depende do SheetJS. Os arquivos Python antigos não são utilizados pelo portal.

## Publicação
GitHub Pages: main, / (root). Site público, sem autenticação, somente dados fictícios. Não utilize dados corporativos reais sem ambiente aprovado.

## Planejamento 2027
Todas as visões exibem janeiro a dezembro. `Planejamento` contém horas previstas por pessoa, projeto e mês; `Evolucao` contém etapas previstas por projeto e mês; `Horas` permanece reservada a apontamentos reais (vazia na base futura). Capacidade mensal fixa de 176 horas por pessoa (22 dias × 8 horas), sem descontos de férias ou ausências. Total anual de projetos ativos conta IDs distintos. As datas e alocações são fictícias.

A visão detalhada de horas planejadas por pessoa e projeto foi removida da interface; os dados de alocação permanecem no JSON para os cálculos consolidados.
