import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { porNumero } from "../src/catalogo.ts";
import type { Agente } from "../src/catalogo.ts";
import { limitarTimeout, resumirSonda, sondarAgente, sondarTodos } from "../src/sonda.ts";

function agenteNaPorta(porta: number): Agente {
  return { ...porNumero(800)!, porta };
}

test("sonda acha agente no ar em servidor local efêmero", async () => {
  const servidor = createServer((req, res) => {
    if (req.url === "/api/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end('{"ok":true}');
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  try {
    const porta = (servidor.address() as AddressInfo).port;
    const resultado = await sondarAgente(agenteNaPorta(porta), { timeoutMs: 2000 });
    assert.equal(resultado.noAr, true);
    assert.equal(resultado.statusHttp, 200);
    assert.equal(resultado.erro, null);
    assert.ok(resultado.latenciaMs !== null && resultado.latenciaMs >= 0);
    assert.equal(resultado.url, `http://127.0.0.1:${porta}/`);
  } finally {
    servidor.close();
  }
});

test("sonda marca porta fechada como desligado, sem lançar", async () => {
  // Sobe e fecha para garantir uma porta livre (fechada) de verdade.
  const servidor = createServer();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
  const resultado = await sondarAgente(agenteNaPorta(porta), { timeoutMs: 1000 });
  assert.equal(resultado.noAr, false);
  assert.equal(resultado.statusHttp, null);
  assert.match(resultado.erro ?? "", /desligado/);
});

test("sonda com fetch injetado: só chama 127.0.0.1 e trata HTTP != 200", async () => {
  const urls: string[] = [];
  const fetchFalso = async (url: string) => {
    urls.push(url);
    return { status: url.includes(":8000/") ? 200 : 503 };
  };
  const resultados = await sondarTodos([porNumero(800)!, porNumero(801)!], {
    fetchFn: fetchFalso,
    agora: () => 1000,
  });
  assert.deepEqual(urls, [
    "http://127.0.0.1:8000/api/health",
    "http://127.0.0.1:8010/api/health",
  ]);
  assert.equal(resultados[0].noAr, true);
  assert.equal(resultados[0].latenciaMs, 0);
  assert.equal(resultados[1].noAr, false);
  assert.match(resultados[1].erro ?? "", /HTTP 503/);
  assert.deepEqual(resumirSonda(resultados), {
    total: 2, noAr: 1, desligados: 1, numerosNoAr: [800],
  });
});

test("sonda respeita timeout curto contra servidor que nunca responde", async () => {
  const servidor = createServer(() => {
    /* nunca responde */
  });
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  try {
    const porta = (servidor.address() as AddressInfo).port;
    const inicio = Date.now();
    const resultado = await sondarAgente(agenteNaPorta(porta), { timeoutMs: 150 });
    assert.equal(resultado.noAr, false);
    assert.match(resultado.erro ?? "", /sem resposta em 150 ms/);
    assert.ok(Date.now() - inicio < 3000, "timeout curto de verdade");
  } finally {
    servidor.closeAllConnections();
    servidor.close();
  }
});

test("limitarTimeout prende o valor na faixa segura", () => {
  assert.equal(limitarTimeout(undefined), 350);
  assert.equal(limitarTimeout(Number.NaN), 350);
  assert.equal(limitarTimeout(1), 50);
  assert.equal(limitarTimeout(999999), 5000);
  assert.equal(limitarTimeout(500), 500);
});
