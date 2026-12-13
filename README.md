# Laured Project Hub — v0.6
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
Todas as visões exibem janeiro a dezembro. `Planejamento` contém horas previstas por pessoa, projeto e mês; `Evolucao` contém etapas previstas por projeto e mês; `Horas` permanece reservada a apontamentos reais (vazia na base futura). Capacidade mensal usa dias úteis de segunda a sexta sem feriados ou ausências. Total anual de projetos ativos conta IDs distintos. As datas e alocações são fictícias.
