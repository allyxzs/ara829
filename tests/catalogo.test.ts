import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AGENTES,
  buscar,
  estatisticas,
  exportarJSON,
  exportarMarkdown,
  filtrar,
  normalizar,
  porNumero,
  urlAgente,
  validarCatalogo,
  ErroCatalogo,
} from "../src/catalogo.ts";

test("catálogo tem os 29 agentes 800–828, íntegro", () => {
  assert.equal(AGENTES.length, 29);
  assert.equal(AGENTES[0].numero, 800);
  assert.equal(AGENTES[AGENTES.length - 1].numero, 828);
  assert.deepEqual(validarCatalogo(), []);
  assert.equal(new Set(AGENTES.map((a) => a.porta)).size, 29);
  for (const a of AGENTES) assert.equal(a.porta, a.numero * 10);
});

test("nomes e linguagens conferem com a definição da família", () => {
  assert.equal(porNumero(800)?.nome, "Estúdio de Imagens");
  assert.equal(porNumero(800)?.linguagem, "Go");
  assert.equal(porNumero(801)?.linguagem, "TypeScript");
  assert.equal(porNumero(802)?.linguagem, "Python");
  assert.equal(porNumero(803)?.linguagem, "Rust");
  assert.equal(porNumero(828)?.nome, "Arte Generativa");
  assert.equal(porNumero(829), undefined); // a Central não entra no próprio catálogo
  assert.equal(urlAgente(porNumero(825)!), "http://127.0.0.1:8250/");
});

test("estatísticas por categoria e linguagem somam 29", () => {
  const stats = estatisticas();
  assert.equal(stats.total, 29);
  assert.equal(stats.portaMinima, 8000);
  assert.equal(stats.portaMaxima, 8280);
  assert.deepEqual(stats.porCategoria, {
    Imagem: 5, "Vídeo": 4, "Áudio": 5, Design: 7, Narrativa: 4, Palco: 2, Interativo: 2,
  });
  assert.deepEqual(stats.porLinguagem, { Go: 8, TypeScript: 7, Python: 7, Rust: 7 });
});

test("normalizar tira acento e caixa", () => {
  assert.equal(normalizar("Vídeo ÁUDIO Ç"), "video audio c");
});

test("busca sem acento acha com acento, por palavra-chave e número", () => {
  const video = buscar("video").map((a) => a.numero);
  assert.ok(video.includes(801) && video.includes(810) && video.includes(821));
  assert.ok(buscar("voz").map((a) => a.numero).includes(822));
  assert.deepEqual(buscar("825").map((a) => a.numero), [825]);
  assert.deepEqual(buscar("xilofone-espacial"), []);
  // todas as palavras precisam casar
  assert.deepEqual(buscar("estudio video").map((a) => a.numero), [801]);
});

test("filtro por categoria e linguagem aceita grafia sem acento", () => {
  assert.deepEqual(filtrar({ categoria: "Palco" }).map((a) => a.numero), [826, 827]);
  assert.deepEqual(
    filtrar({ categoria: "audio", linguagem: "Rust" }).map((a) => a.numero),
    [803, 823],
  );
  assert.equal(filtrar({ linguagem: "go" }).length, 8);
  assert.equal(filtrar().length, 29);
});

test("categoria ou linguagem desconhecida é erro claro", () => {
  assert.throws(() => filtrar({ categoria: "Culinária" }), ErroCatalogo);
  assert.throws(() => filtrar({ linguagem: "Cobol" }), ErroCatalogo);
});

test("exportação Markdown tem todas as categorias e links locais", () => {
  const md = exportarMarkdown();
  assert.ok(md.startsWith("# Família ARA 8xx"));
  for (const a of AGENTES) {
    assert.ok(md.includes(`[${a.nome}](http://127.0.0.1:${a.porta}/)`), a.nome);
  }
  assert.ok(md.includes("## Palco (2)"));
  assert.ok(md.endsWith("\n"));
  // filtrada: só os de palco
  const palco = exportarMarkdown(filtrar({ categoria: "Palco" }));
  assert.ok(palco.includes("Teatro") && !palco.includes("Poesia"));
});

test("exportação JSON é válida e completa", () => {
  const dados = JSON.parse(exportarJSON());
  assert.equal(dados.total, 29);
  assert.equal(dados.central.numero, 829);
  assert.equal(dados.agentes.length, 29);
  assert.equal(dados.agentes[0].url, "http://127.0.0.1:8000/");
});
