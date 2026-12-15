// pagina.ts — o saguão do centro cultural da Central Criativa (829).
//
// Objeto da UI: saguão de centro cultural à noite — letreiro luminoso
// de cinema (marquee com lâmpadas que piscam em perseguição), parede
// de cartazes dos 29 agentes, bilheteria com grade dourada onde se
// busca/filtra e se tiram os ingressos (exportações), tapete vermelho
// no chão. HTML/CSS/JS inline, sem CDN e sem fonte externa; os dados
// vêm do catálogo real embutido pelo servidor.

import { AGENTES, CATEGORIAS, LINGUAGENS, estatisticas, urlAgente } from "./catalogo.ts";

export function paginaHtml(): string {
  const stats = estatisticas();
  const dados = JSON.stringify(
    AGENTES.map((a) => ({ ...a, url: urlAgente(a) })),
  ).replace(/</g, "\\u003c");
  const categorias = JSON.stringify(CATEGORIAS);
  const linguagens = JSON.stringify(LINGUAGENS);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 829 · Central Criativa — saguão da família 8xx</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; color:#f2e3c2;
    background:
      radial-gradient(1100px 420px at 50% -80px, #5a1f2b 0%, rgba(90,31,43,0) 70%),
      linear-gradient(#241016, #170a0e 60%, #10060a);
    min-height:100vh; }
  .saguao { max-width:1180px; margin:0 auto; padding:22px 18px 0; }

  /* Letreiro luminoso de cinema */
  .letreiro { position:relative; border:4px solid #c9973f; border-radius:14px;
    background:linear-gradient(#7c1d2e,#5d1422); padding:20px 26px 16px; text-align:center;
    box-shadow:0 0 0 3px #3a0d16, 0 18px 44px rgba(0,0,0,.55), inset 0 0 34px rgba(0,0,0,.45); }
  .lampadas { position:absolute; left:10px; right:10px; display:flex; justify-content:space-between; pointer-events:none; }
  .lampadas.cima { top:6px; } .lampadas.baixo { bottom:6px; }
  .lampada { width:11px; height:11px; border-radius:50%; background:#6d4a12;
    box-shadow:inset 0 1px 2px rgba(255,255,255,.5); animation:perseguicao 1.15s steps(1) infinite; }
  .lampada:nth-child(even) { animation-delay:.575s; }
  @keyframes perseguicao {
    0%,49% { background:#ffd970; box-shadow:0 0 12px 3px rgba(255,205,80,.85); }
    50%,100% { background:#7a5514; box-shadow:none; } }
  .letreiro .familia { letter-spacing:.42em; font-size:13px; color:#f4d488; margin:6px 0 2px; }
  .letreiro h1 { margin:0; font-size:clamp(34px,6vw,58px); letter-spacing:.06em; color:#fff3d6;
    text-shadow:0 0 18px rgba(255,190,70,.55), 0 3px 0 #7a2b12; font-variant:small-caps; }
  .letreiro .cartazera { margin:4px 0 8px; font-style:italic; color:#f0cf9a; font-size:17px; }
  .letreiro .placa { display:inline-block; border:2px solid #c9973f; border-radius:6px;
    padding:3px 14px; background:#2a0f14; color:#f4d488; font-size:14px; letter-spacing:.14em; }

  /* Bilheteria */
  .bilheteria { margin:26px auto 8px; max-width:860px; position:relative;
    background:linear-gradient(#3d1c12,#2c130c); border:3px solid #8a5a2b; border-radius:12px 12px 4px 4px;
    padding:16px 20px 14px; box-shadow:0 14px 30px rgba(0,0,0,.5); }
  .bilheteria::before { content:"BILHETERIA"; position:absolute; top:-15px; left:50%; transform:translateX(-50%);
    background:#7c1d2e; border:2px solid #c9973f; color:#f4d488; letter-spacing:.5em; text-indent:.5em;
    padding:3px 18px; border-radius:20px; font-size:13px; }
  .janela { border:2px solid #c9973f; border-radius:8px; padding:14px 16px; position:relative;
    background:
      repeating-linear-gradient(90deg, rgba(201,151,63,.20) 0 3px, transparent 3px 34px),
      linear-gradient(#1d0d10,#14080b); }
  .janela label { display:block; font-size:13px; letter-spacing:.18em; color:#f4d488; margin-bottom:6px; }
  .busca { width:100%; font:inherit; font-size:19px; padding:10px 14px; border-radius:6px;
    border:2px solid #8a5a2b; background:#f7ecd2; color:#33231a; }
  .busca:focus { outline:3px solid #ffd970; }
  .fileiras { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; align-items:center; }
  .fileiras .rotulo { font-size:12px; letter-spacing:.2em; color:#c9a86a; margin-right:2px; }
  .ficha { font:inherit; cursor:pointer; border:2px dashed #c9973f; background:#2a0f14; color:#f2e3c2;
    border-radius:20px; padding:4px 13px; font-size:14px; }
  .ficha:hover { background:#4a1622; }
  .ficha.ativa { background:#c9973f; color:#2a0f14; border-style:solid; font-weight:bold; }
  .acoes { display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; align-items:center; }
  .botao { font:inherit; cursor:pointer; border-radius:6px; padding:9px 18px; font-size:16px;
    border:2px solid #c9973f; background:linear-gradient(#8c2438,#6d1829); color:#fff3d6;
    box-shadow:0 4px 0 #3a0d16; }
  .botao:active { transform:translateY(3px); box-shadow:0 1px 0 #3a0d16; }
  .botao:disabled { opacity:.55; cursor:wait; }
  .ingresso { font:inherit; text-decoration:none; border:2px dashed #8a5a2b; background:#f7ecd2;
    color:#5d1422; border-radius:6px; padding:8px 14px; font-size:15px; }
  .ingresso:hover { background:#fff3d6; }
  .quadro { margin-left:auto; font-size:15px; color:#f4d488; font-style:italic; }

  /* Parede de cartazes */
  .parede { margin:30px 0 6px; }
  .parede h2 { text-align:center; letter-spacing:.34em; text-indent:.34em; color:#f4d488;
    font-size:16px; margin:0 0 4px; font-variant:small-caps; }
  .parede .legenda { text-align:center; color:#c9a86a; font-style:italic; margin:0 0 18px; font-size:15px; }
  .cartazes { display:grid; grid-template-columns:repeat(auto-fill,minmax(198px,1fr)); gap:20px 16px; }
  .cartaz { background:#f7ecd2; color:#33231a; border-radius:4px; padding:0 0 12px; position:relative;
    box-shadow:0 12px 22px rgba(0,0,0,.55); transform:rotate(var(--giro,0deg)); transition:transform .18s; }
  .cartaz:hover { transform:rotate(0deg) translateY(-4px); }
  .cartaz::before, .cartaz::after { content:""; position:absolute; top:-7px; width:15px; height:15px;
    border-radius:50%; background:radial-gradient(circle at 35% 30%, #ffe9a8, #c9973f 65%, #7a5514);
    box-shadow:0 2px 4px rgba(0,0,0,.5); }
  .cartaz::before { left:14px; } .cartaz::after { right:14px; }
  .cartaz .faixa { color:#fff; text-align:center; padding:8px 6px 6px; border-radius:4px 4px 0 0; }
  .cartaz .numero { font-family:ui-monospace, Menlo, Consolas, monospace; font-weight:bold; font-size:19px; letter-spacing:.08em; }
  .cartaz .categoria { font-size:11px; letter-spacing:.34em; text-indent:.34em; text-transform:uppercase; opacity:.92; }
  .cartaz h3 { margin:12px 14px 4px; font-size:20px; line-height:1.15; text-align:center; font-variant:small-caps; }
  .cartaz .funcao { margin:0 16px; text-align:center; font-size:14.5px; line-height:1.4; color:#5a4232; min-height:60px; }
  .cartaz .ficha-tecnica { margin:10px 14px 0; border-top:1px dashed #b08d57; padding-top:8px;
    display:flex; justify-content:space-between; font-size:13.5px; color:#6d4a2b;
    font-family:ui-monospace, Menlo, Consolas, monospace; }
  .cartaz .estado { margin:10px 14px 0; text-align:center; font-size:14px; font-style:italic; color:#8a6a45; }
  .cartaz .estado .ponto { display:inline-block; width:10px; height:10px; border-radius:50%;
    background:#b8a888; margin-right:6px; vertical-align:baseline; }
  .cartaz.no-ar .estado { color:#2e6b34; font-weight:bold; font-style:normal; }
  .cartaz.no-ar .estado .ponto { background:#37b24d; box-shadow:0 0 9px 2px rgba(55,178,77,.7); }
  .cartaz.desligado .estado { color:#9a4a3a; }
  .cartaz.desligado .estado .ponto { background:#c2512f; }
  .cartaz .entrar { display:block; margin:12px 14px 0; text-align:center; text-decoration:none;
    border:2px solid #7c1d2e; color:#7c1d2e; border-radius:6px; padding:7px 0; font-size:16px;
    letter-spacing:.12em; background:rgba(255,255,255,.35); }
  .cartaz .entrar:hover { background:#7c1d2e; color:#fff3d6; }
  .vazio { text-align:center; font-style:italic; color:#c9a86a; font-size:18px; padding:34px 0; }

  /* Tapete vermelho */
  .tapete { margin-top:38px; height:74px; position:relative;
    background:linear-gradient(#8c2438,#5d1422 70%,#430e1a);
    clip-path:polygon(6% 0, 94% 0, 100% 100%, 0 100%); }
  .tapete::before, .tapete::after { content:""; position:absolute; top:0; bottom:0; width:5px; background:#c9973f; opacity:.8; }
  .tapete::before { left:9%; transform:skewX(14deg); } .tapete::after { right:9%; transform:skewX(-14deg); }
  footer { text-align:center; color:#a9855a; font-size:14px; padding:16px 18px 30px; line-height:1.55; }
  footer code { color:#f4d488; }
  @media (prefers-reduced-motion: reduce) { .lampada { animation:none; background:#ffd970; } }
</style>
</head>
<body>
<div class="saguao">
  <header class="letreiro">
    <div class="lampadas cima" aria-hidden="true"></div>
    <div class="lampadas baixo" aria-hidden="true"></div>
    <p class="familia">FAMÍLIA ARA 8XX · CRIAÇÃO &amp; MÍDIA</p>
    <h1>Central Criativa</h1>
    <p class="cartazera">o saguão onde os ${stats.total} agentes da criação estão em cartaz — só na sua máquina</p>
    <span class="placa">ARA 829 · 127.0.0.1:8290 · SESSÃO LOCAL, SEM NUVEM</span>
  </header>

  <section class="bilheteria" aria-label="Bilheteria: busca e filtros do catálogo">
    <div class="janela">
      <label for="busca">QUAL ESPETÁCULO VOCÊ PROCURA?</label>
      <input class="busca" id="busca" type="search" placeholder="busque por nome, função ou palavra — ex.: vídeo, voz, palco, foto" autocomplete="off">
      <div class="fileiras" id="categorias"><span class="rotulo">SALA</span></div>
      <div class="fileiras" id="linguagens"><span class="rotulo">IDIOMA</span></div>
      <div class="acoes">
        <button class="botao" id="sondar" type="button">Acender as luzes: quem está no ar?</button>
        <a class="ingresso" href="/api/catalogo.md" download="catalogo-ara-8xx.md">ingresso · catálogo .md</a>
        <a class="ingresso" href="/api/catalogo.json" download="catalogo-ara-8xx.json">ingresso · catálogo .json</a>
        <span class="quadro" id="quadro">${stats.total} cartazes na parede</span>
      </div>
    </div>
  </section>

  <main class="parede">
    <h2>Em cartaz</h2>
    <p class="legenda">cada cartaz abre a interface do agente na porta dele — a lâmpada verde acende quando ele responde</p>
    <div class="cartazes" id="cartazes"></div>
    <p class="vazio" id="vazio" hidden>Nenhum cartaz para esse pedido — a bilheteria sugere tentar outra palavra.</p>
  </main>
</div>
<div class="tapete" aria-hidden="true"></div>
<footer>
  Central Criativa (ARA 829) · catálogo e hub da família 8xx · TypeScript no Node 22+, zero dependências.<br>
  A sonda fala só com <code>127.0.0.1</code> nas portas ${stats.portaMinima}–${stats.portaMaxima}; nenhum dado sai desta máquina.
</footer>
<script>
"use strict";
const AGENTES = ${dados};
const CATEGORIAS = ${categorias};
const LINGUAGENS = ${linguagens};
const CORES = { "Imagem":"#7c1d2e", "Vídeo":"#274b73", "Áudio":"#5d4a8a", "Design":"#8a5a2b",
  "Narrativa":"#2e6b5e", "Palco":"#9a2f4f", "Interativo":"#33551f" };
let categoriaAtiva = "", linguagemAtiva = "";
const estados = new Map(); // numero -> {noAr, latenciaMs, erro}

for (const fileira of document.querySelectorAll(".lampadas")) {
  for (let i = 0; i < 34; i++) {
    const l = document.createElement("span"); l.className = "lampada"; fileira.appendChild(l);
  }
}
function normalizar(t) {
  return t.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().trim();
}
function fichas(id, valores, aoEscolher) {
  const caixa = document.getElementById(id);
  for (const valor of ["", ...valores]) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ficha" + (valor === "" ? " ativa" : "");
    b.textContent = valor === "" ? "todas" : valor;
    b.addEventListener("click", () => {
      caixa.querySelectorAll(".ficha").forEach((f) => f.classList.remove("ativa"));
      b.classList.add("ativa"); aoEscolher(valor); desenhar();
    });
    caixa.appendChild(b);
  }
}
fichas("categorias", CATEGORIAS, (v) => { categoriaAtiva = v; });
fichas("linguagens", LINGUAGENS, (v) => { linguagemAtiva = v; });

function filtrados() {
  const palavras = normalizar(document.getElementById("busca").value).split(/\\s+/).filter(Boolean);
  return AGENTES.filter((a) => {
    if (categoriaAtiva && a.categoria !== categoriaAtiva) return false;
    if (linguagemAtiva && a.linguagem !== linguagemAtiva) return false;
    const texto = normalizar([a.numero, a.nome, a.funcao, a.linguagem, a.categoria, ...a.palavrasChave].join(" "));
    return palavras.every((p) => texto.includes(p));
  });
}
function desenhar() {
  const lista = filtrados();
  const parede = document.getElementById("cartazes");
  parede.textContent = "";
  document.getElementById("vazio").hidden = lista.length > 0;
  const noAr = [...estados.values()].filter((e) => e.noAr).length;
  document.getElementById("quadro").textContent =
    lista.length + " de " + AGENTES.length + " cartazes" +
    (estados.size ? " · " + noAr + " no ar agora" : "");
  lista.forEach((a, i) => {
    const estado = estados.get(a.numero);
    const cartaz = document.createElement("article");
    cartaz.className = "cartaz" + (estado ? (estado.noAr ? " no-ar" : " desligado") : "");
    cartaz.style.setProperty("--giro", ((a.numero % 5) - 2) * 0.55 + "deg");
    const faixa = document.createElement("div");
    faixa.className = "faixa"; faixa.style.background = CORES[a.categoria] || "#7c1d2e";
    faixa.innerHTML = '<div class="numero">ARA ' + a.numero + '</div><div class="categoria"></div>';
    faixa.querySelector(".categoria").textContent = a.categoria;
    const titulo = document.createElement("h3"); titulo.textContent = a.nome;
    const funcao = document.createElement("p"); funcao.className = "funcao"; funcao.textContent = a.funcao;
    const ficha = document.createElement("div"); ficha.className = "ficha-tecnica";
    ficha.innerHTML = "<span></span><span>:" + a.porta + "</span>";
    ficha.firstChild.textContent = a.linguagem;
    const estadoEl = document.createElement("p"); estadoEl.className = "estado";
    const ponto = document.createElement("span"); ponto.className = "ponto";
    estadoEl.appendChild(ponto);
    estadoEl.appendChild(document.createTextNode(
      !estado ? "luz ainda não conferida"
      : estado.noAr ? "no ar agora" + (estado.latenciaMs != null ? " · " + estado.latenciaMs + " ms" : "")
      : "desligado no momento"));
    const entrar = document.createElement("a");
    entrar.className = "entrar"; entrar.href = a.url; entrar.target = "_blank"; entrar.rel = "noopener";
    entrar.textContent = "entrar na sala →";
    cartaz.append(faixa, titulo, funcao, ficha, estadoEl, entrar);
    parede.appendChild(cartaz);
  });
}
document.getElementById("busca").addEventListener("input", desenhar);
document.getElementById("sondar").addEventListener("click", async (evento) => {
  const botao = evento.currentTarget;
  botao.disabled = true; botao.textContent = "Acendendo as luzes do saguão…";
  try {
    const resposta = await fetch("/api/sondar");
    const dados = await resposta.json();
    estados.clear();
    for (const r of dados.resultados) estados.set(r.numero, r);
  } catch (erro) {
    document.getElementById("quadro").textContent = "a sonda não respondeu — a Central segue de pé";
  } finally {
    botao.disabled = false; botao.textContent = "Acender as luzes: quem está no ar?";
    desenhar();
  }
});
desenhar();
</script>
</body>
</html>
`;
}
