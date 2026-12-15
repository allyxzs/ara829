import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RAIZ = new URL("..", import.meta.url).pathname;

function rodar(...args: string[]): string {
  return execFileSync(join(RAIZ, "bin/ara829"), args, { encoding: "utf8" });
}

test("bin/ara829 --version e help", () => {
  assert.equal(rodar("--version").trim(), "ara829 1.0.0");
  const ajuda = rodar("help");
  assert.ok(ajuda.includes("Central Criativa"));
  assert.ok(ajuda.includes("sondar"));
});

test("bin/ara829 demo é determinística entre execuções", () => {
  assert.equal(rodar("demo"), rodar("demo"));
  const json = JSON.parse(rodar("demo", "--json"));
  assert.equal(json.total, 29);
});

test("bin/ara829 catalogo e buscar", () => {
  const md = rodar("catalogo", "--categoria", "Palco");
  assert.ok(md.includes("Teatro") && md.includes("Coreografia"));
  assert.ok(!md.includes("Poesia"));
  const json = JSON.parse(rodar("catalogo", "--formato", "json"));
  assert.equal(json.total, 29);
  const busca = rodar("buscar", "video");
  assert.ok(busca.includes("801"));
  assert.ok(busca.includes("Estúdio de Vídeo"));
});

test("bin/ara829 grafico grava o mesmo SVG do stdout", () => {
  const dir = mkdtempSync(join(tmpdir(), "ara829-"));
  try {
    const destino = join(dir, "grafico.svg");
    rodar("grafico", destino);
    assert.equal(readFileSync(destino, "utf8"), rodar("grafico"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("comando desconhecido e filtro inválido falham com código 2", () => {
  assert.throws(() => rodar("dancar"), /Command failed/);
  assert.throws(() => rodar("catalogo", "--categoria", "Culinaria"), /Command failed/);
});
