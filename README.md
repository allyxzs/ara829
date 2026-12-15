# ARA 829 · Central Criativa

![Demonstração da Central Criativa: saguão de centro cultural com letreiro luminoso, parede de cartazes e bilheteria](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo da Central Criativa: letreiro luminoso de cinema com o número 829">

> **O saguão da família 8xx: todos os cartazes, quem está no ar e a bilheteria.**

A **Central Criativa** é o catálogo e o hub da família **ARA 8xx de
Criação & Mídia**: os 29 agentes de 800 (Estúdio de Imagens) a 828
(Arte Generativa), cada um com nome, função, linguagem, categoria e
porta local. Ela busca e filtra o catálogo, sonda as portas locais
para mostrar **quem está no ar agora**, abre a interface de cada
agente e exporta o catálogo em Markdown ou JSON.

É uma ferramenta **local e privada**, em TypeScript (Node 22+, type
stripping nativo, **zero dependências** — só a biblioteca padrão).
Nada sai da sua máquina: o servidor escuta só em `127.0.0.1:8290` e a
sonda fala apenas com `127.0.0.1` nas portas dos agentes. Sem nuvem,
sem CDN, sem conta, sem telemetria.

## O que ela faz

- **Catálogo estruturado** dos 29 agentes (800–828), agrupados em 7
  categorias: Imagem, Vídeo, Áudio, Design, Narrativa, Palco e
  Interativo — com função, linguagem (Go, TypeScript, Python, Rust),
  porta `NNN0` e palavras-chave de cada um.
- **Busca sem acento**: digite `video`, `voz` ou `palco` e ache
  “Vídeo”, “Áudio & Voz” e os agentes do palco. Todas as palavras do
  termo precisam casar (número, nome, função, categoria, linguagem e
  palavras-chave entram na busca).
- **Filtro combinado** por categoria e linguagem — também aceita a
  grafia sem acento (`audio`, `go`).
- **Sonda de portas locais**: `GET /api/health` em
  `127.0.0.1:8000`–`8280`, em paralelo, com timeout curto (350 ms por
  padrão, preso entre 50 ms e 5 s). Quem responde HTTP 200 está “no
  ar” e ganha a luz verde no cartaz; os demais aparecem como
  desligados, sem erro e sem travar a página.
- **Links para cada sala**: cada cartaz abre a interface do agente em
  `http://127.0.0.1:NNN0/`.
- **Exportação do catálogo** em Markdown (agrupado por categoria, com
  links locais) e em JSON — pela CLI, pela API ou pelos “ingressos”
  da bilheteria na interface web.
- **Mapa da família** em `assets/grafico.svg`, gerado pelo próprio
  código: colunas por categoria, cartazes coloridos pela linguagem.

## Demonstração (offline, valores conferidos)

A demo é determinística e **não sonda a rede** — os mesmos valores em
qualquer máquina:

```console
$ ./bin/ara829 demo
ARA 829 · Central Criativa — demonstração (offline, sem sondar a rede)
O saguão da família 8xx: todos os cartazes, quem está no ar e a bilheteria.

Família: ARA 8xx · Criação & Mídia
Agentes no catálogo: 29 (800–828 (+ a Central, 829))
Portas locais: 8000–8280 em 127.0.0.1 (Central na 8290)
Por categoria: Imagem 5 · Vídeo 4 · Áudio 5 · Design 7 · Narrativa 4 · Palco 2 · Interativo 2
Por linguagem: Go 8 · TypeScript 7 · Python 7 · Rust 7

Buscas de exemplo (sem acento, como quem digita rápido):
  buscar "video" → 4 agente(s): 801, 806, 810, 821
  buscar "voz" → 2 agente(s): 802, 822
  buscar "palco" → 3 agente(s): 815, 826, 827
  buscar "foto" → 2 agente(s): 800, 809
Filtro categoria=Palco → 826, 827
Filtro categoria=audio + linguagem=Rust → 803, 823

Catálogo em Markdown: 70 linhas, 4177 bytes
  sha256 7535661950a09337d5d4944d8ffa1a424c3a21172d1208c0bd2e39613a97deb0
Catálogo em JSON: 10452 bytes
  sha256 830dc34c0ef2abb2afb5c70ab0d52f6b15bcb1ee4d48041724f475fe5fcc7796
Integridade do catálogo: íntegro (29 números, 29 portas NNN0, sem repetição)
```

O catálogo exportado dessa demo está em
[`exemplo/catalogo.md`](exemplo/catalogo.md) e
[`exemplo/catalogo.json`](exemplo/catalogo.json) — byte a byte o que
`./bin/ara829 catalogo` imprime (o CI confere com `diff`).

## Interface web: o saguão

```console
$ ./bin/ara829 serve
ARA 829 · Central Criativa no ar em http://127.0.0.1:8290/
```

Abra <http://127.0.0.1:8290/> e entre no **saguão do centro
cultural**: letreiro luminoso de cinema com lâmpadas piscando em
perseguição, a **parede de cartazes** dos 29 agentes (cada um pregado
com tachinhas douradas, faixa colorida pela categoria e ficha técnica
com linguagem e porta) e a **bilheteria** com grade dourada, onde
você busca, escolhe a “sala” (categoria) e o “idioma” (linguagem),
tira os ingressos de exportação (.md/.json) e aperta **“Acender as
luzes: quem está no ar?”** para sondar as portas locais e ver a luz
verde acender nos cartazes de quem respondeu. No chão, o tapete
vermelho. HTML/CSS/JS inline, sem fonte externa e sem CDN.

![Print do saguão da Central Criativa](assets/print.png)

## Mapa da família

![Mapa da família ARA 8xx por categoria e linguagem](assets/grafico.svg)

Gerado pelo próprio agente (`./bin/ara829 grafico`), determinístico
byte a byte: 7 colunas de categoria (Design é a maior, com 7 agentes;
Palco e Interativo têm 2 cada) e cartazes coloridos pela linguagem
(Go 8 · TypeScript 7 · Python 7 · Rust 7).

## Como rodar (CLI)

Requer Node 22.18 ou mais novo. Sem `npm install`: não há
dependências.

```console
./bin/ara829 demo                       # demonstração offline
./bin/ara829 demo --json                # a mesma demo em JSON
./bin/ara829 catalogo                   # catálogo completo em Markdown
./bin/ara829 catalogo --formato json    # catálogo em JSON
./bin/ara829 catalogo --categoria Palco --linguagem Rust
./bin/ara829 buscar vídeo voz           # busca (acento opcional)
./bin/ara829 sondar                     # quem responde em 127.0.0.1:NNN0 agora
./bin/ara829 sondar --json --timeout 500
./bin/ara829 serve                      # saguão em http://127.0.0.1:8290/
./bin/ara829 serve --porta 8290
./bin/ara829 grafico                    # imprime o mapa da família (SVG)
./bin/ara829 grafico mapa.svg           # grava o mapa em arquivo
./bin/ara829 help                       # ajuda completa
./bin/ara829 --version                  # ara829 1.0.0
```

Exemplo de sonda (com dois agentes ligados, só para ilustrar o
formato — na sua máquina depende de quem estiver rodando):

```console
$ ./bin/ara829 sondar
Sonda da Central Criativa — /api/health em 127.0.0.1:NNN0 (timeout 350 ms)
  ● 800 Estúdio de Imagens — NO AR em http://127.0.0.1:8000/ (3 ms)
  ○ 801 Estúdio de Vídeo — desligado (porta fechada ou agente desligado)
  ...
Resumo: 1 de 29 agentes no ar (800).
```

## API JSON (local)

| Rota | O que devolve |
|---|---|
| `GET /` | o saguão (HTML) |
| `GET /api/health` | `{ ok, agente: 829, nome, familia, catalogo: 29, porta: 8290 }` |
| `GET /api/catalogo?busca=voz&categoria=audio&linguagem=Rust` | agentes filtrados, com `url` local de cada um |
| `GET /api/catalogo.md` | catálogo completo em Markdown |
| `GET /api/catalogo.json` | catálogo completo em JSON |
| `GET /api/estatisticas` | totais por categoria e linguagem |
| `GET /api/demo` | a demonstração determinística em JSON |
| `GET /api/sondar?timeout=350` | sonda das 29 portas locais + resumo de quem está no ar |
| `GET /api/agentes/813` | um agente do catálogo (404 fora de 800–828) |

Erros saem em JSON com `ok: false`: 400 para categoria/linguagem
desconhecida, 404 para rota ou agente inexistente, 405 para método
diferente de GET.

## Testes

```console
node --test tests/*.test.ts   # ou: make test
make check                    # testes + grafico/catalogo byte a byte + demo
```

São **30 testes** cobrindo o núcleo do catálogo (integridade dos 29,
busca sem acento, filtros, exportações), a demo determinística, o
gráfico, a sonda (contra servidor local efêmero de verdade, porta
fechada, servidor que nunca responde e fetch injetado garantindo que
só `127.0.0.1` é chamado), o servidor HTTP (saguão, health, catálogo,
exportações, sonda, 404/405) e a CLI pelo `bin/ara829`.

## Privacidade

- Servidor só em `127.0.0.1:8290` — não escuta na rede local nem na
  internet.
- A sonda só chama `http://127.0.0.1:NNN0/api/health` nas 29 portas
  do catálogo; o endereço é montado pelo código, nunca vem de fora.
- Nenhum dado é coletado, gravado ou enviado: a Central não escreve
  arquivo nenhum no uso normal (só quando você pede `grafico arquivo`
  ou redireciona a saída do `catalogo`).
- Zero dependências, zero CDN, zero fonte externa.

## Estrutura

```
bin/ara829            lançador (Node 22+, type stripping, sem build)
src/catalogo.ts       os 29 agentes, busca/filtro, estatísticas, exportação
src/sonda.ts          sonda de /api/health só em 127.0.0.1, timeout curto
src/demo.ts           demonstração determinística e offline
src/grafico.ts        mapa da família em SVG, gerado pelo código
src/pagina.ts         o saguão: letreiro, bilheteria, cartazes, tapete
src/servidor.ts       HTTP local em 127.0.0.1:8290 e API JSON
src/main.ts           CLI (demo, catalogo, buscar, sondar, grafico, serve)
tests/                30 testes (núcleo, demo, sonda, servidor, CLI)
exemplo/              catalogo.md e catalogo.json exportados pela demo
tools/make_assets.py  gera print.png e demo.gif (PIL, 820×460)
assets/               logo.svg, print.png, demo.gif, grafico.svg
```

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [`LICENSE`](LICENSE).
