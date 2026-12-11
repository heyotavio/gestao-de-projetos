# Edenred Project Hub — v0.1
Portal de gestão de projetos, portfólio, pessoas e capacidade com dados exclusivamente fictícios.

## Executar (Windows)
1. Instale Python 3.11 ou 3.12.
2. Clone o repositório e abra um terminal na pasta.
3. Execute `python -m pip install -r requirements.txt`.
4. Execute `python -m streamlit run app.py`.
5. Abra http://localhost:8501.

## Dados
Na primeira execução, o aplicativo gera automaticamente `data/mock.xlsx` com 12 projetos, 8 pessoas e 160 apontamentos fictícios. Para recriar a planilha manualmente, execute `python gerar_mock.py`. Use o seletor lateral para importar um Excel atualizado. Preserve as abas Projetos, Pessoas e Horas e seus cabeçalhos. Datas das horas representam o início da semana; progresso é de 0 a 100. ID relaciona horas e projetos. Capacidade é semanal em horas.

## Limitações
Somente leitura, sem autenticação, sem persistência de uploads e sem integração corporativa. Não publique dados reais sem autorização e controles de acesso. Recomenda-se manter o repositório privado.
