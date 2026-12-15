// catalogo.ts — núcleo do ARA 829 Central Criativa.
//
// Catálogo estruturado da família 8xx (Criação & Mídia): os 29 agentes
// 800–828 com nome, função, linguagem, porta local e categoria, mais
// busca/filtro sem acento, estatísticas e exportação Markdown/JSON.
// Tudo determinístico e offline: este módulo não toca a rede (quem
// sonda as portas locais é sonda.ts, e só em 127.0.0.1).

export type Linguagem = "Go" | "TypeScript" | "Python" | "Rust";

export type Categoria =
  | "Imagem"
  | "Vídeo"
  | "Áudio"
  | "Design"
  | "Narrativa"
  | "Palco"
  | "Interativo";

export interface Agente {
  numero: number;
  nome: string;
  funcao: string;
  linguagem: Linguagem;
  porta: number;
  categoria: Categoria;
  palavrasChave: string[];
}

export const CATEGORIAS: Categoria[] = [
  "Imagem",
  "Vídeo",
  "Áudio",
  "Design",
  "Narrativa",
  "Palco",
  "Interativo",
];

export const LINGUAGENS: Linguagem[] = ["Go", "TypeScript", "Python", "Rust"];

// A porta de cada agente segue o padrão da família: NNN0 (800→8000).
function agente(
  numero: number,
  nome: string,
  funcao: string,
  linguagem: Linguagem,
  categoria: Categoria,
  palavrasChave: string[],
): Agente {
  return { numero, nome, funcao, linguagem, porta: numero * 10, categoria, palavrasChave };
}

export const AGENTES: Agente[] = [
  agente(800, "Estúdio de Imagens", "Edição e composição de imagens no seu computador", "Go", "Imagem", ["foto", "edição", "composição", "png", "jpg"]),
  agente(801, "Estúdio de Vídeo", "Montagem e cortes de vídeo locais", "TypeScript", "Vídeo", ["montagem", "corte", "filme", "clipe"]),
  agente(802, "Áudio & Voz", "Gravação, limpeza e análise de áudio e voz", "Python", "Áudio", ["som", "microfone", "wav", "voz"]),
  agente(803, "Música Generativa", "Composição musical por regras e algoritmos", "Rust", "Áudio", ["música", "composição", "melodia", "midi"]),
  agente(804, "Design de Marcas", "Identidade visual, logotipos e paletas de marca", "Go", "Design", ["logo", "branding", "paleta", "identidade"]),
  agente(805, "Pixel Art", "Desenho em pixels com grade, paleta e animação quadro a quadro", "TypeScript", "Imagem", ["sprite", "pixel", "retro", "jogo"]),
  agente(806, "Animação", "Animação 2D quadro a quadro e linha do tempo", "Python", "Vídeo", ["quadros", "movimento", "desenho animado", "gif"]),
  agente(807, "Roteiros", "Escrita de roteiros de cinema, série e curta", "Rust", "Narrativa", ["cinema", "cena", "diálogo", "história"]),
  agente(808, "Podcasts", "Produção, pauta e edição de episódios de podcast", "Go", "Áudio", ["episódio", "pauta", "entrevista", "áudio"]),
  agente(809, "Fotografia", "Organização, revelação e análise de fotografias", "TypeScript", "Imagem", ["foto", "câmera", "revelação", "exif"]),
  agente(810, "Edição de Vídeo", "Cortes, legendas e exportação de vídeo", "Python", "Vídeo", ["corte", "legenda", "exportação", "montagem"]),
  agente(811, "Modelagem 3D", "Modelos tridimensionais, malhas e renderização local", "Rust", "Design", ["3d", "malha", "render", "objeto"]),
  agente(812, "Game Design", "Desenho de jogos: regras, níveis e balanceamento", "Go", "Interativo", ["jogo", "nível", "regras", "protótipo"]),
  agente(813, "Quadrinhos", "Histórias em quadrinhos: quadros, balões e páginas", "TypeScript", "Narrativa", ["hq", "balão", "página", "desenho"]),
  agente(814, "Tipografia Criativa", "Letras, fontes e composição tipográfica", "Python", "Design", ["fonte", "letra", "texto", "cartaz"]),
  agente(815, "Apresentações", "Slides e apresentações com narrativa visual", "Rust", "Design", ["slide", "palestra", "deck", "palco"]),
  agente(816, "Social Criativo", "Peças e campanhas para redes sociais", "Go", "Design", ["rede social", "post", "campanha", "banner"]),
  agente(817, "Avatares", "Criação de avatares e personagens ilustrados", "TypeScript", "Imagem", ["personagem", "perfil", "ilustração", "retrato"]),
  agente(818, "Mundos Virtuais", "Cenários e mundos interativos exploráveis", "Python", "Interativo", ["mundo", "cenário", "mapa", "exploração"]),
  agente(819, "Moda", "Estilo, coleções e desenho de moda", "Rust", "Design", ["roupa", "coleção", "estilo", "tecido"]),
  agente(820, "Arquitetura Conceitual", "Conceitos de espaços, plantas e maquetes", "Go", "Design", ["planta", "espaço", "maquete", "prédio"]),
  agente(821, "Storyboards", "Quadros de cena para planejar vídeo e animação", "TypeScript", "Vídeo", ["cena", "quadro", "planejamento", "cinema"]),
  agente(822, "Dublagem", "Dublagem, sincronia labial e faixas de voz", "Python", "Áudio", ["voz", "sincronia", "dublador", "faixa"]),
  agente(823, "Trilha Sonora", "Trilhas e paisagens sonoras para cenas", "Rust", "Áudio", ["trilha", "som", "cena", "clima"]),
  agente(824, "Humor & Memes", "Piadas, memes e humor visual", "Go", "Narrativa", ["meme", "piada", "humor", "imagem"]),
  agente(825, "Poesia", "Escrita de poemas, métrica e rima", "TypeScript", "Narrativa", ["poema", "verso", "rima", "métrica"]),
  agente(826, "Teatro", "Peças, marcação de cena e produção teatral", "Python", "Palco", ["peça", "palco", "ator", "cena"]),
  agente(827, "Coreografia", "Dança e coreografia: passos, ritmos e formações", "Rust", "Palco", ["dança", "passo", "ritmo", "palco"]),
  agente(828, "Arte Generativa", "Arte por algoritmos, padrões e acaso controlado", "Go", "Imagem", ["generativo", "algoritmo", "padrão", "svg"]),
];

export class ErroCatalogo extends Error {}

export function urlAgente(a: Agente): string {
  return `http://127.0.0.1:${a.porta}/`;
}

export function porNumero(numero: number): Agente | undefined {
  return AGENTES.find((a) => a.numero === numero);
}

/** Minúsculas sem acento, para buscar "video" e achar "Vídeo". */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export interface Filtro {
  busca?: string;
  categoria?: string;
  linguagem?: string;
}

function textoBuscavel(a: Agente): string {
  return normalizar(
    [String(a.numero), a.nome, a.funcao, a.linguagem, a.categoria, ...a.palavrasChave].join(" "),
  );
}

/**
 * Busca e filtro combinados. A busca casa cada palavra do termo
 * (sem acento) em número/nome/função/linguagem/categoria/palavras-chave.
 * Categoria e linguagem também aceitam grafia sem acento ("audio").
 */
export function filtrar(filtro: Filtro = {}, agentes: Agente[] = AGENTES): Agente[] {
  const palavras = normalizar(filtro.busca ?? "").split(/\s+/).filter(Boolean);
  const categoria = filtro.categoria ? normalizar(filtro.categoria) : "";
  const linguagem = filtro.linguagem ? normalizar(filtro.linguagem) : "";
  if (categoria && !CATEGORIAS.some((c) => normalizar(c) === categoria)) {
    throw new ErroCatalogo(
      `categoria desconhecida: ${filtro.categoria} (válidas: ${CATEGORIAS.join(", ")})`,
    );
  }
  if (linguagem && !LINGUAGENS.some((l) => normalizar(l) === linguagem)) {
    throw new ErroCatalogo(
      `linguagem desconhecida: ${filtro.linguagem} (válidas: ${LINGUAGENS.join(", ")})`,
    );
  }
  return agentes.filter((a) => {
    if (categoria && normalizar(a.categoria) !== categoria) return false;
    if (linguagem && normalizar(a.linguagem) !== linguagem) return false;
    const texto = textoBuscavel(a);
    return palavras.every((p) => texto.includes(p));
  });
}

export function buscar(termo: string): Agente[] {
  return filtrar({ busca: termo });
}

export interface Estatisticas {
  total: number;
  primeiro: number;
  ultimo: number;
  portaMinima: number;
  portaMaxima: number;
  porCategoria: Record<Categoria, number>;
  porLinguagem: Record<Linguagem, number>;
}

export function estatisticas(agentes: Agente[] = AGENTES): Estatisticas {
  const porCategoria = Object.fromEntries(CATEGORIAS.map((c) => [c, 0])) as Record<Categoria, number>;
  const porLinguagem = Object.fromEntries(LINGUAGENS.map((l) => [l, 0])) as Record<Linguagem, number>;
  for (const a of agentes) {
    porCategoria[a.categoria] += 1;
    porLinguagem[a.linguagem] += 1;
  }
  const numeros = agentes.map((a) => a.numero);
  const portas = agentes.map((a) => a.porta);
  return {
    total: agentes.length,
    primeiro: Math.min(...numeros),
    ultimo: Math.max(...numeros),
    portaMinima: Math.min(...portas),
    portaMaxima: Math.max(...portas),
    porCategoria,
    porLinguagem,
  };
}

/** Confere invariantes do catálogo; devolve a lista de problemas (vazia = íntegro). */
export function validarCatalogo(agentes: Agente[] = AGENTES): string[] {
  const problemas: string[] = [];
  const numeros = new Set<number>();
  const portas = new Set<number>();
  for (const a of agentes) {
    if (numeros.has(a.numero)) problemas.push(`número repetido: ${a.numero}`);
    numeros.add(a.numero);
    if (portas.has(a.porta)) problemas.push(`porta repetida: ${a.porta}`);
    portas.add(a.porta);
    if (a.porta !== a.numero * 10) problemas.push(`${a.numero}: porta ${a.porta} fora do padrão NNN0`);
    if (!CATEGORIAS.includes(a.categoria)) problemas.push(`${a.numero}: categoria inválida ${a.categoria}`);
    if (!LINGUAGENS.includes(a.linguagem)) problemas.push(`${a.numero}: linguagem inválida ${a.linguagem}`);
    if (!a.nome.trim() || !a.funcao.trim()) problemas.push(`${a.numero}: nome/função vazios`);
  }
  for (let n = 800; n <= 828; n += 1) {
    if (!numeros.has(n)) problemas.push(`número ausente na família: ${n}`);
  }
  return problemas;
}

export function exportarJSON(agentes: Agente[] = AGENTES): string {
  const dados = {
    familia: "ARA 8xx · Criação & Mídia",
    central: { numero: 829, nome: "Central Criativa", porta: 8290, url: "http://127.0.0.1:8290/" },
    total: agentes.length,
    agentes: agentes.map((a) => ({ ...a, url: urlAgente(a) })),
  };
  return JSON.stringify(dados, null, 2) + "\n";
}

export function exportarMarkdown(agentes: Agente[] = AGENTES): string {
  const linhas: string[] = [
    "# Família ARA 8xx · Criação & Mídia",
    "",
    `Catálogo da Central Criativa (ARA 829): ${agentes.length} agentes locais e privados,`,
    "cada um na sua porta em 127.0.0.1. Nada sai da sua máquina.",
    "",
  ];
  for (const categoria of CATEGORIAS) {
    const doGrupo = agentes.filter((a) => a.categoria === categoria);
    if (doGrupo.length === 0) continue;
    linhas.push(`## ${categoria} (${doGrupo.length})`, "");
    linhas.push("| Nº | Agente | Função | Linguagem | Porta local |");
    linhas.push("|---:|---|---|---|---:|");
    for (const a of doGrupo) {
      linhas.push(
        `| ${a.numero} | [${a.nome}](${urlAgente(a)}) | ${a.funcao} | ${a.linguagem} | ${a.porta} |`,
      );
    }
    linhas.push("");
  }
  linhas.push("Gerado pela Central Criativa (ARA 829) em http://127.0.0.1:8290/.");
  return linhas.join("\n") + "\n";
}
