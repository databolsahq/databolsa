import { expect, test } from "bun:test";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { bindArgs, parseGlobals } from "./args";
import { buildCommands, findCommand } from "./commands";
import { extractOperations } from "./openapi";

/**
 * Todo comando escrito nas SKILLS públicas das CLIs precisa passar pelo parser real.
 *
 * A skill da Wallet documentava `walletExecuteFunction <id> --json '{"subject":…}'`, com o
 * corpo posicional depois de `--json`. A CLI recusava com "Argumento inesperado": corpo
 * estruturado é opção (`--subject`, `--input`), e `--json` só pede saída em JSON. A primeira
 * leitura de quem seguia a skill falhava, e a versão declarada era a MESMA da CLI, então
 * nada indicava incompatibilidade. As duas coisas envelheciam em arquivos diferentes e nada
 * ficava vermelho.
 *
 * Isto lê os blocos ```bash das skills, extrai as linhas que invocam um binário de CLI e as
 * liga ao contrato correspondente pelo MESMO caminho de código do runtime (`parseGlobals` +
 * `findCommand` + `bindArgs`). Não faz rede: só sintaxe e nomes de opção.
 */

const RAIZ = new URL("../../../../", import.meta.url);
const SKILLS = fileURLToPath(new URL("mirror/overlay/skills/", RAIZ));

/** binário documentado → contrato que a casca daquela CLI carrega. */
const CONTRATO: Record<string, string> = {
  databolsa: "api/openapi.yaml",
  "databolsa-wallet": "api/openapi-wallet.yaml",
  "databolsa-advisor": "api/openapi-advisor.yaml",
  "databolsa-credit": "api/openapi-credit.yaml",
};

type Contrato = {
  comandos: ReturnType<typeof buildCommands>;
  /** Cada wrapper só pode invocar o catálogo do seu protocolo. */
  funcoes: Set<string>;
  acoes: Set<string>;
};

function contratoDe(caminho: string): Contrato {
  const doc = parse(readFileSync(fileURLToPath(new URL(caminho, RAIZ)), "utf8")) as {
    "x-functions"?: Array<{ id?: string }>;
    "x-actions"?: Array<{ id?: string }>;
  };
  const ids = (rows: Array<{ id?: string }> | undefined) =>
    new Set((rows ?? []).flatMap((c) => (c?.id ? [c.id] : [])));
  return {
    comandos: buildCommands(extractOperations(doc)),
    funcoes: ids(doc["x-functions"]),
    acoes: ids(doc["x-actions"]),
  };
}

/**
 * As operações do PROTOCOLO cujo primeiro posicional é o id de uma capacidade. A sintaxe
 * passar não basta: `walletExecuteFunction wallet.session.get` fica verde no parser mesmo
 * quando o contrato versionado não tem essa Function — que foi exatamente o buraco por onde
 * a skill e o OpenAPI saíram de sincronia.
 */
const INVOCA_CAPACIDADE = /(GetFunction|ExecuteFunction|GetAction|PreviewAction|ExecuteAction)$/;

/** As linhas de comando dos blocos ```bash, já sem continuação de linha nem pipe. */
function linhasDeComando(markdown: string): string[] {
  const out: string[] = [];
  const blocos = markdown.matchAll(/```bash\n([\s\S]*?)```/g);
  for (const [, corpo] of blocos) {
    // junta continuações `\` numa linha só, como o shell faz
    const texto = corpo!.replace(/\\\n\s*/g, " ");
    for (const linha of texto.split("\n")) {
      const t = linha.trim();
      if (!t || t.startsWith("#")) continue;
      // o que vai depois de um pipe é jq/grep, não a CLI
      out.push(t.split(" | ")[0]!.trim());
    }
  }
  return out;
}

/** argv de uma linha de shell, respeitando aspas simples e duplas. */
function argv(linha: string): string[] {
  const out: string[] = [];
  const re = /'([^']*)'|"((?:[^"\\]|\\.)*)"|(\S+)/g;
  for (const m of linha.matchAll(re)) out.push(m[1] ?? m[2]?.replace(/\\(.)/g, "$1") ?? m[3]!);
  return out;
}

test("todo comando documentado nas skills chega ao parser da CLI sem erro de sintaxe", () => {
  if (!existsSync(SKILLS)) return; // árvore sem o overlay do mirror
  const problemas: string[] = [];
  const cache = new Map<string, Contrato>();
  let conferidos = 0;
  let capacidadesConferidas = 0;

  for (const dir of readdirSync(SKILLS)) {
    const skill = fileURLToPath(new URL(`${dir}/SKILL.md`, `file://${SKILLS}`));
    if (!existsSync(skill)) continue;
    for (const linha of linhasDeComando(readFileSync(skill, "utf8"))) {
      const [bin, ...resto] = argv(linha);
      const contrato = CONTRATO[bin ?? ""];
      if (!contrato) continue; // export, curl, npx, bun run…
      if (!cache.has(contrato)) cache.set(contrato, contratoDe(contrato));
      const contratoCarregado = cache.get(contrato)!;
      const { comandos: cmds } = contratoCarregado;

      const g = parseGlobals(resto);
      if (!g.command) continue; // `databolsa-wallet --list`
      const spec = findCommand(cmds, g.command);
      if (!spec) {
        problemas.push(`${dir}: operação \`${g.command}\` não existe em ${contrato}`);
        continue;
      }
      conferidos++;
      let bound: ReturnType<typeof bindArgs> | null = null;
      try {
        bound = bindArgs(spec, g.rest);
      } catch (e) {
        problemas.push(`${dir}: ${linha}\n    → ${(e as Error).message}`);
      }
      if (!bound || !INVOCA_CAPACIDADE.test(spec.operationId)) continue;
      const funcoes = /(?:Get|Execute)Function$/.test(spec.operationId);
      const capacidades = funcoes ? contratoCarregado.funcoes : contratoCarregado.acoes;
      if (capacidades.size === 0) continue;
      // O id da capacidade é o primeiro posicional; `bindArgs` já o substituiu no path.
      const id = g.rest.find((t) => !t.startsWith("--") && capacidades.has(t)) ?? g.rest.find((t) => /^[a-z]+\.[a-z_]+\.[a-z_]+$/.test(t));
      if (!id) continue;
      capacidadesConferidas++;
      const catalogo = funcoes ? "x-functions" : "x-actions";
      if (!capacidades.has(id)) problemas.push(`${dir}: \`${id}\` não está em ${catalogo} de ${contrato}`);
    }
  }

  expect(problemas).toEqual([]);
  // Guarda contra o teste passar por não ter achado nada (skill renomeada, bloco reescrito).
  expect(conferidos).toBeGreaterThan(5);
  expect(capacidadesConferidas).toBeGreaterThan(2);
});
