# Edenred Project Hub — v0.3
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
A fonte padrão é `data/mock.json`, com 12 projetos, 8 pessoas e 160 apontamentos fictícios. Edite o JSON no repositório para atualizar a base após o deploy. O botão Baixar Excel exporta a base atual; a importação de Excel substitui os dados apenas na sessão do navegador. Preserve os nomes das abas Projetos, Pessoas e Horas e os cabeçalhos.

## Segurança
Site público, sem autenticação, destinado exclusivamente a dados fictícios. Não utilize dados corporativos reais sem ambiente aprovado. A importação e exportação Excel dependem da CDN do SheetJS; o carregamento do JSON não utiliza essa biblioteca.
