// sonda.ts — quem da família 8xx está no ar agora?
//
// Sonda apenas 127.0.0.1 nas portas NNN0 dos agentes do catálogo,
// com GET /api/health e timeout curto. Nenhum outro endereço é
// aceito: a URL é montada aqui a partir da porta, nunca vem de fora.
// "No ar" = respondeu HTTP 200 em /api/health dentro do timeout.

import { AGENTES } from "./catalogo.ts";
import type { Agente } from "./catalogo.ts";

export interface ResultadoSonda {
  numero: number;
  nome: string;
  porta: number;
  url: string;
  noAr: boolean;
  statusHttp: number | null;
  latenciaMs: number | null;
  erro: string | null;
}

export type FetchFn = (url: string, init: { signal: AbortSignal }) => Promise<{ status: number }>;

export interface OpcoesSonda {
  timeoutMs?: number;
  fetchFn?: FetchFn;
  agora?: () => number;
}

export const TIMEOUT_PADRAO_MS = 350;
export const TIMEOUT_MIN_MS = 50;
export const TIMEOUT_MAX_MS = 5000;

export function limitarTimeout(timeoutMs: number | undefined): number {
  if (timeoutMs === undefined || !Number.isFinite(timeoutMs)) return TIMEOUT_PADRAO_MS;
  return Math.min(TIMEOUT_MAX_MS, Math.max(TIMEOUT_MIN_MS, Math.round(timeoutMs)));
}

const fetchPadrao: FetchFn = async (url, init) => {
  const resposta = await fetch(url, { ...init, redirect: "manual" });
  // Descarta o corpo para liberar a conexão; o que importa é o status.
  try {
    await resposta.body?.cancel();
  } catch {
    /* corpo já fechado */
  }
  return { status: resposta.status };
};

export async function sondarAgente(
  agente: Agente,
  opcoes: OpcoesSonda = {},
): Promise<ResultadoSonda> {
  const timeoutMs = limitarTimeout(opcoes.timeoutMs);
  const fetchFn = opcoes.fetchFn ?? fetchPadrao;
  const agora = opcoes.agora ?? (() => performance.now());
  const url = `http://127.0.0.1:${agente.porta}/`;
  const base = { numero: agente.numero, nome: agente.nome, porta: agente.porta, url };
  const inicio = agora();
  try {
    const resposta = await fetchFn(`${url}api/health`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    return {
      ...base,
      noAr: resposta.status === 200,
      statusHttp: resposta.status,
      latenciaMs: Math.max(0, Math.round(agora() - inicio)),
      erro: resposta.status === 200 ? null : `respondeu HTTP ${resposta.status} em /api/health`,
    };
  } catch (erro) {
    const nome = erro instanceof Error ? erro.name : "";
    const mensagem =
      nome === "TimeoutError" || nome === "AbortError"
        ? `sem resposta em ${timeoutMs} ms`
        : "porta fechada ou agente desligado";
    return { ...base, noAr: false, statusHttp: null, latenciaMs: null, erro: mensagem };
  }
}

/** Sonda todos em paralelo (29 portas locais, timeout curto). */
export async function sondarTodos(
  agentes: Agente[] = AGENTES,
  opcoes: OpcoesSonda = {},
): Promise<ResultadoSonda[]> {
  return Promise.all(agentes.map((a) => sondarAgente(a, opcoes)));
}

export function resumirSonda(resultados: ResultadoSonda[]): {
  total: number;
  noAr: number;
  desligados: number;
  numerosNoAr: number[];
} {
  const ligados = resultados.filter((r) => r.noAr);
  return {
    total: resultados.length,
    noAr: ligados.length,
    desligados: resultados.length - ligados.length,
    numerosNoAr: ligados.map((r) => r.numero),
  };
}
