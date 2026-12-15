// main.ts — CLI do ARA 829 Central Criativa.
//
//   bin/ara829 demo [--json]                 demonstração determinística (offline)
//   bin/ara829 catalogo [--formato md|json]  exporta o catálogo (aceita filtros)
//   bin/ara829 buscar <termo...>             busca no catálogo, sem acento
//   bin/ara829 sondar [--timeout ms] [--json] quem está no ar (só 127.0.0.1)
//   bin/ara829 grafico [arquivo]             mapa da família em SVG
//   bin/ara829 serve [--porta 8290]          saguão web local
//   bin/ara829 help                          esta ajuda

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ErroCatalogo, exportarJSON, exportarMarkdown, filtrar, urlAgente } from "./catalogo.ts";
import type { Agente } from "./catalogo.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";
import { limitarTimeout, resumirSonda, sondarTodos } from "./sonda.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 829 · Central Criativa ${VERSAO}
O saguão da família 8xx: todos os cartazes, quem está no ar e a bilheteria.

Catálogo e hub da família ARA 8xx de Criação & Mídia (TypeScript no
Node 22+, zero dependências): os 29 agentes 800–828 com busca, filtro
por categoria/linguagem, sonda das portas locais e exportação do
catálogo. Tudo em 127.0.0.1 — nada sai desta máquina.

Uso:
  ./bin/ara829 demo                  demonstração offline (não sonda a rede)
  ./bin/ara829 demo --json           a mesma demo em JSON
  ./bin/ara829 catalogo              catálogo completo em Markdown
  ./bin/ara829 catalogo --formato json
  ./bin/ara829 catalogo --categoria Palco --linguagem Rust
  ./bin/ara829 buscar vídeo voz      busca sem precisar de acento
  ./bin/ara829 sondar                quem responde em 127.0.0.1:NNN0 agora
  ./bin/ara829 sondar --json --timeout 500
  ./bin/ara829 serve                 saguão web em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara829 serve --porta 8290
  ./bin/ara829 grafico               imprime assets/grafico.svg
  ./bin/ara829 grafico arq.svg       grava o mapa da família em arq.svg
  ./bin/ara829 help                  esta ajuda
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function linhaAgente(a: Agente): string {
  return `${a.numero}  ${a.nome} — ${a.funcao} [${a.categoria} · ${a.linguagem} · ${urlAgente(a)}]`;
}

async function comandoSondar(args: string[]): Promise<number> {
  const timeoutMs = limitarTimeout(
    opcao(args, "--timeout") === undefined ? undefined : Number(opcao(args, "--timeout")),
  );
  const resultados = await sondarTodos(undefined, { timeoutMs });
  const resumo = resumirSonda(resultados);
  if (args.includes("--json")) {
    console.log(JSON.stringify({ timeoutMs, resumo, resultados }, null, 2));
    return 0;
  }
  console.log(`Sonda da Central Criativa — /api/health em 127.0.0.1:NNN0 (timeout ${timeoutMs} ms)`);
  for (const r of resultados) {
    console.log(
      r.noAr
        ? `  ● ${r.numero} ${r.nome} — NO AR em ${r.url} (${r.latenciaMs} ms)`
        : `  ○ ${r.numero} ${r.nome} — desligado (${r.erro})`,
    );
  }
  console.log(
    `Resumo: ${resumo.noAr} de ${resumo.total} agentes no ar` +
      (resumo.numerosNoAr.length ? ` (${resumo.numerosNoAr.join(", ")})` : "") +
      ".",
  );
  return 0;
}

export async function executar(argv: string[]): Promise<number> {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "versao":
        console.log(`ara829 ${VERSAO}`);
        return 0;
      case "demo":
        if (args.includes("--json")) {
          console.log(JSON.stringify(executarDemo(), null, 2));
        } else {
          process.stdout.write(relatorioDemo());
        }
        return 0;
      case "catalogo": {
        const formato = opcao(args, "--formato") ?? "md";
        const agentes = filtrar({
          busca: opcao(args, "--busca"),
          categoria: opcao(args, "--categoria"),
          linguagem: opcao(args, "--linguagem"),
        });
        if (formato === "md" || formato === "markdown") {
          process.stdout.write(exportarMarkdown(agentes));
        } else if (formato === "json") {
          process.stdout.write(exportarJSON(agentes));
        } else {
          throw new ErroCatalogo(`formato desconhecido: ${formato} (use md ou json)`);
        }
        return 0;
      }
      case "buscar": {
        const termo = args.filter((a) => !a.startsWith("--")).join(" ");
        if (!termo) throw new ErroCatalogo("uso: ./bin/ara829 buscar <termo...>");
        const achados = filtrar({ busca: termo });
        console.log(`Busca por "${termo}": ${achados.length} agente(s)`);
        for (const a of achados) console.log(`  ${linhaAgente(a)}`);
        return 0;
      }
      case "sondar":
        return await comandoSondar(args);
      case "grafico": {
        const svg = gerarGrafico();
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, svg, "utf8");
          console.log(`mapa da família gravado em ${destino} (${Buffer.byteLength(svg)} bytes)`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const porta = Number(opcao(args, "--porta") ?? PORTA_PADRAO);
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroCatalogo(`porta inválida: ${opcao(args, "--porta")}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 2;
    }
  } catch (erro) {
    if (erro instanceof ErroCatalogo) {
      console.error(`erro: ${erro.message}`);
      return 2;
    }
    throw erro;
  }
}

const executadoDireto =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (executadoDireto) {
  executar(process.argv.slice(2)).then(
    (codigo) => {
      if (codigo !== 0) process.exitCode = codigo;
    },
    (erro) => {
      console.error(erro);
      process.exitCode = 1;
    },
  );
}
