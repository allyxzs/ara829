# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 829 Central Criativa: catálogo e hub da família
  ARA 8xx de Criação & Mídia, em TypeScript (Node 22+, só stdlib,
  zero dependências), local e privado em `127.0.0.1:8290`.
- Catálogo estruturado dos 29 agentes 800–828 (nome, função,
  linguagem, porta `NNN0`, categoria entre Imagem, Vídeo, Áudio,
  Design, Narrativa, Palco e Interativo, palavras-chave), com busca
  sem acento, filtro combinado por categoria/linguagem,
  estatísticas e exportação em Markdown/JSON.
- Sonda de portas locais: `GET /api/health` em `127.0.0.1:8000`–`8280`
  em paralelo, timeout curto (350 ms padrão, entre 50 ms e 5 s),
  mostrando quem está no ar com latência — nenhum outro endereço é
  chamado.
- Interface-objeto: saguão de centro cultural com letreiro luminoso
  de cinema (lâmpadas em perseguição), bilheteria com grade dourada
  para busca/filtros/exportações, parede de cartazes dos agentes com
  luz verde de “no ar” e tapete vermelho; sem CDN nem fonte externa.
- CLI com `demo` determinística e offline, `catalogo`, `buscar`,
  `sondar`, `grafico` (mapa da família em SVG gerado pelo código),
  `serve`, `help` e `--version`; API JSON com 200/400/404/405.
- 30 testes próprios (catálogo, demo, gráfico, sonda contra servidor
  local efêmero, servidor e CLI) e CI em ubuntu-24.04 conferindo
  testes, demo, `grafico.svg` e o catálogo de exemplo byte a byte.
