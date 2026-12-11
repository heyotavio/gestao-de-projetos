# Edenred Project Hub — v0.2
Portal estático de gestão de projetos e portfólio, com dados fictícios.

## Publicar
Em Settings > Pages, selecione Deploy from a branch, main, / (root), Save. URL prevista: https://heyotavio.github.io/gestao-de-projetos/.

## Arquivos ativos
- index.html: estrutura
- style.css: identidade visual
- app.js: módulos, gráficos e leitura Excel via SheetJS 0.20.3 (CDN)
- .nojekyll: publicação estática

Os arquivos Python da versão anterior foram preservados como referência e não são necessários para o site.

## Excel
O navegador gera um workbook fictício com 12 projetos, 8 pessoas e 160 apontamentos e lê suas abas. Baixe pelo botão Baixar Excel, edite e importe pelo menu lateral. Preserve as abas Projetos, Pessoas e Horas e seus cabeçalhos. As datas de horas representam o início da semana. A importação fica em memória e não altera o repositório. A base fictícia foi regenerada em JavaScript, portanto os valores podem diferir da v0.1.

## Segurança
Site público, sem autenticação, destinado exclusivamente a dados fictícios. Não utilize dados corporativos reais sem ambiente aprovado. O carregamento inicial depende da CDN do SheetJS.
