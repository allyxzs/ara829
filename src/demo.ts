// demo.ts — demonstração determinística e offline da Central Criativa.
//
// Não sonda rede nenhuma: mostra o catálogo, buscas de exemplo,
// estatísticas e os hashes das exportações. Mesmos valores em toda
// execução, em qualquer máquina — é o que o README confere.

import { createHash } from "node:crypto";
import {
  AGENTES,
  buscar,
  estatisticas,
  exportarJSON,
  exportarMarkdown,
  filtrar,
  validarCatalogo,
} from "./catalogo.ts";

function sha256(texto: string): string {
  return createHash("sha256").update(texto, "utf8").digest("hex");
}

export interface ResultadoDemo {
  familia: string;
  total: number;
  faixa: string;
  portas: string;
  porCategoria: Record<string, number>;
  porLinguagem: Record<string, number>;
  buscas: { termo: string; encontrados: number[] }[];
  filtroPalco: number[];
  filtroRustAudio: number[];
  catalogoMarkdown: { linhas: number; bytes: number; sha256: string };
  catalogoJSON: { bytes: number; sha256: string };
  problemas: string[];
}

export function executarDemo(): ResultadoDemo {
  const stats = estatisticas();
  const markdown = exportarMarkdown();
  const json = exportarJSON();
  const termos = ["video", "voz", "palco", "foto"];
  return {
    familia: "ARA 8xx · Criação & Mídia",
    total: stats.total,
    faixa: `${stats.primeiro}–${stats.ultimo} (+ a Central, 829)`,
    portas: `${stats.portaMinima}–${stats.portaMaxima} em 127.0.0.1 (Central na 8290)`,
    porCategoria: stats.porCategoria,
    porLinguagem: stats.porLinguagem,
    buscas: termos.map((termo) => ({
      termo,
      encontrados: buscar(termo).map((a) => a.numero),
    })),
    filtroPalco: filtrar({ categoria: "Palco" }).map((a) => a.numero),
    filtroRustAudio: filtrar({ categoria: "audio", linguagem: "Rust" }).map((a) => a.numero),
    catalogoMarkdown: {
      linhas: markdown.split("\n").length - 1,
      bytes: Buffer.byteLength(markdown, "utf8"),
      sha256: sha256(markdown),
    },
    catalogoJSON: {
      bytes: Buffer.byteLength(json, "utf8"),
      sha256: sha256(json),
    },
    problemas: validarCatalogo(),
  };
}

function lista(numeros: number[]): string {
  return numeros.length ? numeros.join(", ") : "nenhum";
}

export function relatorioDemo(demo: ResultadoDemo = executarDemo()): string {
  const categorias = Object.entries(demo.porCategoria)
    .map(([nome, n]) => `${nome} ${n}`)
    .join(" · ");
  const linguagens = Object.entries(demo.porLinguagem)
    .map(([nome, n]) => `${nome} ${n}`)
    .join(" · ");
  const linhas = [
    "ARA 829 · Central Criativa — demonstração (offline, sem sondar a rede)",
    "O saguão da família 8xx: todos os cartazes, quem está no ar e a bilheteria.",
    "",
    `Família: ${demo.familia}`,
    `Agentes no catálogo: ${demo.total} (${demo.faixa})`,
    `Portas locais: ${demo.portas}`,
    `Por categoria: ${categorias}`,
    `Por linguagem: ${linguagens}`,
    "",
    "Buscas de exemplo (sem acento, como quem digita rápido):",
    ...demo.buscas.map(
      (b) => `  buscar "${b.termo}" → ${b.encontrados.length} agente(s): ${lista(b.encontrados)}`,
    ),
    `Filtro categoria=Palco → ${lista(demo.filtroPalco)}`,
    `Filtro categoria=audio + linguagem=Rust → ${lista(demo.filtroRustAudio)}`,
    "",
    `Catálogo em Markdown: ${demo.catalogoMarkdown.linhas} linhas, ${demo.catalogoMarkdown.bytes} bytes`,
    `  sha256 ${demo.catalogoMarkdown.sha256}`,
    `Catálogo em JSON: ${demo.catalogoJSON.bytes} bytes`,
    `  sha256 ${demo.catalogoJSON.sha256}`,
    `Integridade do catálogo: ${demo.problemas.length === 0 ? "íntegro (29 números, 29 portas NNN0, sem repetição)" : demo.problemas.join("; ")}`,
    "",
    "Para ver quem está no ar agora: ./bin/ara829 sondar (só 127.0.0.1).",
    `Primeiro cartaz do saguão: ${AGENTES[0].numero} ${AGENTES[0].nome} · último: ${AGENTES[AGENTES.length - 1].numero} ${AGENTES[AGENTES.length - 1].nome}.`,
  ];
  return linhas.join("\n") + "\n";
}
