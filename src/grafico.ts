// grafico.ts — mapa da família 8xx em SVG, gerado pelo próprio código.
//
// Colunas = categorias (Imagem, Vídeo, Áudio, Design, Narrativa,
// Palco, Interativo); cada cartaz é um agente, colorido pela
// linguagem. Determinístico byte a byte: mesmo catálogo, mesmo SVG.

import { AGENTES, CATEGORIAS, LINGUAGENS, estatisticas } from "./catalogo.ts";
import type { Linguagem } from "./catalogo.ts";

export const CORES_LINGUAGEM: Record<Linguagem, string> = {
  Go: "#2f9e8f",
  TypeScript: "#3a6fd8",
  Python: "#d8a03a",
  Rust: "#c2512f",
};

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Quebra o nome do agente em até duas linhas curtas para o cartaz. */
function linhasNome(nome: string): string[] {
  const palavras = nome.split(" ");
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of palavras) {
    if ((atual + " " + palavra).trim().length > 13 && atual) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = (atual + " " + palavra).trim();
    }
  }
  if (atual) linhas.push(atual);
  return linhas.slice(0, 3);
}

export function gerarGrafico(): string {
  const stats = estatisticas();
  const largura = 980;
  const margem = 28;
  const colunaW = (largura - margem * 2) / CATEGORIAS.length;
  const cartazH = 58;
  const cartazGap = 8;
  const topoColunas = 150;
  const maxPorCategoria = Math.max(...Object.values(stats.porCategoria));
  const altura =
    topoColunas + maxPorCategoria * (cartazH + cartazGap) + 92;

  const partes: string[] = [];
  partes.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Mapa da família ARA 8xx por categoria e linguagem">`,
  );
  partes.push(`<rect width="${largura}" height="${altura}" fill="#2a0f14"/>`);
  partes.push(
    `<rect x="10" y="10" width="${largura - 20}" height="${altura - 20}" fill="none" stroke="#d8a03a" stroke-width="3"/>`,
  );
  partes.push(
    `<rect x="18" y="18" width="${largura - 36}" height="${altura - 36}" fill="none" stroke="#d8a03a" stroke-width="1" opacity="0.55"/>`,
  );

  // Letreiro
  partes.push(
    `<text x="${largura / 2}" y="58" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="bold" fill="#f4d488" letter-spacing="3">CENTRAL CRIATIVA · 829</text>`,
  );
  partes.push(
    `<text x="${largura / 2}" y="88" text-anchor="middle" font-family="Georgia, serif" font-size="17" fill="#e8cfa0">Família ARA 8xx · Criação &amp; Mídia — ${stats.total} agentes (${stats.primeiro}–${stats.ultimo}), portas ${stats.portaMinima}–${stats.portaMaxima} em 127.0.0.1</text>`,
  );
  for (let i = 0; i < 24; i += 1) {
    const x = margem + (i * (largura - margem * 2)) / 23;
    partes.push(`<circle cx="${x.toFixed(1)}" cy="108" r="4" fill="${i % 2 ? "#f4d488" : "#b3543f"}"/>`);
  }

  // Colunas por categoria, cartazes coloridos pela linguagem
  CATEGORIAS.forEach((categoria, indice) => {
    const x = margem + indice * colunaW;
    const doGrupo = AGENTES.filter((a) => a.categoria === categoria);
    partes.push(
      `<text x="${(x + colunaW / 2).toFixed(1)}" y="${topoColunas - 14}" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#f4d488">${escapar(categoria.toUpperCase())} · ${doGrupo.length}</text>`,
    );
    doGrupo.forEach((a, linha) => {
      const y = topoColunas + linha * (cartazH + cartazGap);
      const cor = CORES_LINGUAGEM[a.linguagem];
      partes.push(
        `<g><rect x="${(x + 4).toFixed(1)}" y="${y}" width="${(colunaW - 8).toFixed(1)}" height="${cartazH}" rx="5" fill="#f7ecd2" stroke="${cor}" stroke-width="3"/>` +
          `<rect x="${(x + 4).toFixed(1)}" y="${y}" width="${(colunaW - 8).toFixed(1)}" height="16" rx="5" fill="${cor}"/>` +
          `<text x="${(x + colunaW / 2).toFixed(1)}" y="${y + 13}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#ffffff">${a.numero} · :${a.porta}</text>` +
          linhasNome(a.nome)
            .map(
              (trecho, i) =>
                `<text x="${(x + colunaW / 2).toFixed(1)}" y="${y + 31 + i * 12}" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" fill="#33231a">${escapar(trecho)}</text>`,
            )
            .join("") +
          `</g>`,
      );
    });
  });

  // Legenda por linguagem
  const yLegenda = altura - 52;
  const larguraLegenda = 190;
  const xInicio = (largura - larguraLegenda * LINGUAGENS.length) / 2;
  LINGUAGENS.forEach((linguagem, i) => {
    const x = xInicio + i * larguraLegenda;
    partes.push(
      `<rect x="${x}" y="${yLegenda - 13}" width="18" height="18" rx="3" fill="${CORES_LINGUAGEM[linguagem]}"/>` +
        `<text x="${x + 26}" y="${yLegenda + 2}" font-family="Georgia, serif" font-size="15" fill="#e8cfa0">${linguagem} · ${stats.porLinguagem[linguagem]} agentes</text>`,
    );
  });
  partes.push(
    `<text x="${largura / 2}" y="${altura - 18}" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-style="italic" fill="#c9a86a">gerado pelo próprio ARA 829 (comando grafico) · catálogo local, nada sai da máquina</text>`,
  );
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
