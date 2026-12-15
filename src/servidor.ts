// servidor.ts — HTTP local do ARA 829, só em 127.0.0.1:8290.
//
// Rotas: o saguão (GET /), saúde, catálogo com busca/filtro,
// exportações .md/.json, a demo offline e a sonda de portas locais
// (GET /api/sondar — fala só com 127.0.0.1 nas portas do catálogo).

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import {
  AGENTES,
  ErroCatalogo,
  estatisticas,
  exportarJSON,
  exportarMarkdown,
  filtrar,
  porNumero,
  urlAgente,
} from "./catalogo.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { limitarTimeout, resumirSonda, sondarTodos } from "./sonda.ts";
import type { FetchFn } from "./sonda.ts";

export const PORTA_PADRAO = 8290;

export interface OpcoesServidor {
  /** Injetável nos testes; em produção é o fetch real (só localhost). */
  fetchFn?: FetchFn;
}

function responder(
  res: ServerResponse,
  status: number,
  tipo: string,
  corpo: string,
): void {
  res.writeHead(status, {
    "content-type": tipo,
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  responder(res, status, "application/json; charset=utf-8", JSON.stringify(dados));
}

function erroJson(res: ServerResponse, status: number, mensagem: string): void {
  responderJson(res, status, { ok: false, erro: mensagem });
}

export function criarServidor(opcoes: OpcoesServidor = {}): Server {
  return createServer(async (req: IncomingMessage, res: ServerResponse) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const caminho = url.pathname;

      if (req.method !== "GET") {
        erroJson(res, 405, `método ${req.method} não aceito aqui; o saguão só lê (GET)`);
        return;
      }

      if (caminho === "/") {
        responder(res, 200, "text/html; charset=utf-8", paginaHtml());
        return;
      }

      if (caminho === "/api/health") {
        responderJson(res, 200, {
          ok: true,
          agente: 829,
          nome: "Central Criativa",
          familia: "ARA 8xx · Criação & Mídia",
          catalogo: AGENTES.length,
          porta: PORTA_PADRAO,
        });
        return;
      }

      if (caminho === "/api/catalogo") {
        const agentes = filtrar({
          busca: url.searchParams.get("busca") ?? undefined,
          categoria: url.searchParams.get("categoria") ?? undefined,
          linguagem: url.searchParams.get("linguagem") ?? undefined,
        });
        responderJson(res, 200, {
          ok: true,
          total: agentes.length,
          agentes: agentes.map((a) => ({ ...a, url: urlAgente(a) })),
        });
        return;
      }

      if (caminho === "/api/catalogo.json") {
        responder(res, 200, "application/json; charset=utf-8", exportarJSON());
        return;
      }

      if (caminho === "/api/catalogo.md") {
        responder(res, 200, "text/markdown; charset=utf-8", exportarMarkdown());
        return;
      }

      if (caminho === "/api/estatisticas") {
        responderJson(res, 200, { ok: true, ...estatisticas() });
        return;
      }

      if (caminho === "/api/demo") {
        responderJson(res, 200, { ok: true, demo: executarDemo() });
        return;
      }

      if (caminho === "/api/sondar") {
        const timeoutBruto = url.searchParams.get("timeout");
        const timeoutMs = limitarTimeout(
          timeoutBruto === null ? undefined : Number(timeoutBruto),
        );
        const resultados = await sondarTodos(AGENTES, {
          timeoutMs,
          fetchFn: opcoes.fetchFn,
        });
        responderJson(res, 200, {
          ok: true,
          timeoutMs,
          resumo: resumirSonda(resultados),
          resultados,
        });
        return;
      }

      const casamento = caminho.match(/^\/api\/agentes\/(\d{3})$/);
      if (casamento) {
        const agente = porNumero(Number(casamento[1]));
        if (!agente) {
          erroJson(res, 404, `agente ${casamento[1]} não está no catálogo 800–828`);
          return;
        }
        responderJson(res, 200, { ok: true, agente: { ...agente, url: urlAgente(agente) } });
        return;
      }

      erroJson(res, 404, `rota desconhecida: ${caminho}`);
    } catch (erro) {
      if (erro instanceof ErroCatalogo) {
        erroJson(res, 400, erro.message);
        return;
      }
      erroJson(res, 500, "erro interno da Central Criativa");
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 829 · Central Criativa no ar em http://127.0.0.1:${porta}/`);
    console.log("Saguão da família 8xx — Ctrl+C para apagar as luzes.");
  });
  return servidor;
}
