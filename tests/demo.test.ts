import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo é determinística e offline (mesmos valores sempre)", () => {
  const a = executarDemo();
  const b = executarDemo();
  assert.deepEqual(a, b);
  assert.equal(relatorioDemo(a), relatorioDemo(b));
});

test("demo confere os valores-chave do catálogo", () => {
  const demo = executarDemo();
  assert.equal(demo.total, 29);
  assert.equal(demo.faixa, "800–828 (+ a Central, 829)");
  assert.deepEqual(demo.problemas, []);
  assert.deepEqual(demo.filtroPalco, [826, 827]);
  assert.deepEqual(demo.filtroRustAudio, [803, 823]);
  const buscaVideo = demo.buscas.find((b) => b.termo === "video")!;
  assert.ok(buscaVideo.encontrados.includes(801));
  assert.match(demo.catalogoMarkdown.sha256, /^[0-9a-f]{64}$/);
  assert.match(demo.catalogoJSON.sha256, /^[0-9a-f]{64}$/);
  assert.ok(demo.catalogoMarkdown.linhas > 50);
});

test("relatório da demo traz os números para o README conferir", () => {
  const texto = relatorioDemo();
  assert.ok(texto.includes("Agentes no catálogo: 29"));
  assert.ok(texto.includes("Design 7"));
  assert.ok(texto.includes("Go 8"));
  assert.ok(texto.includes("íntegro"));
  assert.ok(texto.includes("sem sondar a rede"));
});

test("grafico.svg é determinístico e mapeia categorias e linguagens", () => {
  const a = gerarGrafico();
  const b = gerarGrafico();
  assert.equal(a, b);
  assert.ok(a.startsWith("<svg"));
  assert.ok(a.includes("CENTRAL CRIATIVA · 829"));
  for (const categoria of ["IMAGEM", "VÍDEO", "ÁUDIO", "DESIGN", "NARRATIVA", "PALCO", "INTERATIVO"]) {
    assert.ok(a.includes(categoria), categoria);
  }
  for (const linguagem of ["Go · 8", "TypeScript · 7", "Python · 7", "Rust · 7"]) {
    assert.ok(a.includes(linguagem), linguagem);
  }
  assert.ok(a.includes("800 · :8000"));
  assert.ok(a.includes("828 · :8280"));
});
