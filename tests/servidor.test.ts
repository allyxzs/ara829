import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

// Fetch injetado na sonda: 800 e 825 "no ar", o resto desligado —
// o teste do servidor não depende de quais agentes reais estão rodando.
const fetchFalso = async (url: string) => {
  if (url.startsWith("http://127.0.0.1:8000/") || url.startsWith("http://127.0.0.1:8250/")) {
    return { status: 200 };
  }
  throw new Error("ECONNREFUSED");
};

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor({ fetchFn: fetchFalso });
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(() => servidor.close());

test("GET / serve o saguão com letreiro, bilheteria e cartazes", async () => {
  const resposta = await fetch(`${base}/`);
  assert.equal(resposta.status, 200);
  const html = await resposta.text();
  assert.ok(html.includes("Central Criativa"));
  assert.ok(html.includes("BILHETERIA"));
  assert.ok(html.includes("letreiro"));
  assert.ok(html.includes("Estúdio de Imagens"));
  assert.ok(html.includes("Arte Generativa"));
  assert.ok(!html.includes("https://cdn"), "sem CDN");
});

test("GET /api/health responde ok com o tamanho do catálogo", async () => {
  const dados = await (await fetch(`${base}/api/health`)).json();
  assert.equal(dados.ok, true);
  assert.equal(dados.agente, 829);
  assert.equal(dados.catalogo, 29);
});

test("GET /api/catalogo filtra por busca, categoria e linguagem", async () => {
  const todos = await (await fetch(`${base}/api/catalogo`)).json();
  assert.equal(todos.total, 29);
  const palco = await (await fetch(`${base}/api/catalogo?categoria=Palco`)).json();
  assert.deepEqual(palco.agentes.map((a: { numero: number }) => a.numero), [826, 827]);
  const busca = await (await fetch(`${base}/api/catalogo?busca=poesia`)).json();
  assert.deepEqual(busca.agentes.map((a: { numero: number }) => a.numero), [825]);
  assert.equal(busca.agentes[0].url, "http://127.0.0.1:8250/");
  const invalida = await fetch(`${base}/api/catalogo?categoria=Culinaria`);
  assert.equal(invalida.status, 400);
});

test("exportações .md e .json saem pela API", async () => {
  const md = await (await fetch(`${base}/api/catalogo.md`)).text();
  assert.ok(md.includes("# Família ARA 8xx"));
  assert.ok(md.includes("[Poesia](http://127.0.0.1:8250/)"));
  const json = await (await fetch(`${base}/api/catalogo.json`)).json();
  assert.equal(json.total, 29);
});

test("GET /api/sondar resume quem está no ar (fetch injetado)", async () => {
  const dados = await (await fetch(`${base}/api/sondar`)).json();
  assert.equal(dados.ok, true);
  assert.equal(dados.resumo.total, 29);
  assert.deepEqual(dados.resumo.numerosNoAr, [800, 825]);
  assert.equal(dados.resultados.length, 29);
  for (const r of dados.resultados) {
    assert.ok(r.url.startsWith("http://127.0.0.1:"), r.url);
  }
});

test("GET /api/agentes/NNN e erros 404/405", async () => {
  const dados = await (await fetch(`${base}/api/agentes/813`)).json();
  assert.equal(dados.agente.nome, "Quadrinhos");
  assert.equal((await fetch(`${base}/api/agentes/999`)).status, 404);
  assert.equal((await fetch(`${base}/api/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/health`, { method: "POST" })).status, 405);
});

test("GET /api/demo e /api/estatisticas", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.demo.total, 29);
  const stats = await (await fetch(`${base}/api/estatisticas`)).json();
  assert.equal(stats.porCategoria.Design, 7);
  assert.equal(stats.porLinguagem.Go, 8);
});
