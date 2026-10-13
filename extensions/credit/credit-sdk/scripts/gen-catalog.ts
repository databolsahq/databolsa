/**
 * Gera `src/catalog.ts` a partir de `api/openapi-credit.yaml` — o mesmo contrato de onde sai
 * `src/schema.ts`. Roda depois de `gen:schema`, como parte de `bun run gen:types`.
 *
 * O que sai é TIPO, não cliente: `FunctionId`/`ActionId` (os ids publicados pela mesa de crédito),
 * `FunctionInputs`/`FunctionOutputs`/`ActionInputs`/`ActionOutputs` (os schemas DE CADA ID,
 * por lookup em `components["schemas"]`) e a constante `CATALOG`, para listar o que existe sem
 * chamar a API. Id que não está no contrato continua alcançável pelos métodos `*Any` do
 * cliente, de propósito: o módulo publica capacidade nova e um SDK antigo não pode recusá-la.
 */
import { parse } from "yaml";

const entrada = new URL("../../../../api/openapi-credit.yaml", import.meta.url);
const saida = new URL("../src/catalog.ts", import.meta.url);

interface Ref {
  $ref: string;
}
interface FunctionSpec {
  id: string;
  title?: string;
  subject: { mode: "none" } | { mode: "resource"; type: string } | { mode: "object"; kinds?: string[] };
  input: Ref;
  output: Ref;
}
interface ActionSpec {
  id: string;
  title?: string;
  confirmation: "none" | "conditional" | "required";
  input: Ref;
  output: Ref;
}
interface Contrato {
  "x-functions"?: FunctionSpec[];
  "x-actions"?: ActionSpec[];
  components: { schemas: Record<string, unknown> };
}

const doc = parse(await Bun.file(entrada).text()) as Contrato;
const funcoes = doc["x-functions"] ?? [];
const acoes = doc["x-actions"] ?? [];
if (funcoes.length === 0) throw new Error("[gen-catalog] contrato sem x-functions");

/** O componente apontado pelo `$ref`; ausente no contrato é erro de BUILD, não `never` silencioso. */
const componente = (ref: Ref, dono: string): string => {
  const nome = ref.$ref.split("/").pop() ?? "";
  if (!(nome in doc.components.schemas)) throw new Error(`[gen-catalog] ${dono} aponta para ${nome}, que não existe em components.schemas`);
  return nome;
};

const literal = (v: string) => JSON.stringify(v);
const uniao = (vals: string[]) => (vals.length ? vals.map(literal).join(" | ") : "never");
const mapa = (itens: { id: string; ref: string }[]) => itens.map((i) => `  ${literal(i.id)}: Schemas[${literal(i.ref)}];`);

const linhas: string[] = [
  "// Gerado por scripts/gen-catalog.ts a partir de api/openapi-credit.yaml.",
  "// Não edite à mão.",
  "// Regenere com `bun run gen:catalog` (ou `bun run gen:types`).",
  "",
  'import type { components } from "./schema";',
  "",
  'type Schemas = components["schemas"];',
  "",
  "/** As Functions (leituras) publicadas pela mesa de crédito. */",
  `export type FunctionId = ${uniao(funcoes.map((f) => f.id))};`,
  "",
  "/** As Actions (escritas) publicadas pela mesa de crédito. */",
  `export type ActionId = ${uniao(acoes.map((a) => a.id))};`,
  "",
  "/** O INPUT de cada Function, do schema DELA no contrato. */",
  "export interface FunctionInputs {",
  ...mapa(funcoes.map((f) => ({ id: f.id, ref: componente(f.input, f.id) }))),
  "}",
  "",
  "/** O RESULTADO de cada Function, do schema DELA no contrato. */",
  "export interface FunctionOutputs {",
  ...mapa(funcoes.map((f) => ({ id: f.id, ref: componente(f.output, f.id) }))),
  "}",
  "",
  "/** O INPUT de cada Action, do schema DELA no contrato. */",
  "export interface ActionInputs {",
  ...mapa(acoes.map((a) => ({ id: a.id, ref: componente(a.input, a.id) }))),
  "}",
  "",
  "/** O RESULTADO de cada Action, do schema DELA no contrato. */",
  "export interface ActionOutputs {",
  ...mapa(acoes.map((a) => ({ id: a.id, ref: componente(a.output, a.id) }))),
  "}",
  "",
  "/** Id do catálogo OU qualquer string: o contrato cresce e um SDK antigo não pode recusar o novo. */",
  "export type Loose<T extends string> = T | (string & {});",
  "",
  "/** O catálogo em runtime, para listar o que existe sem uma chamada de rede. */",
  "export const CATALOG = {",
  `  functions: ${JSON.stringify(funcoes.map((f) => ({ id: f.id, subject: f.subject, title: f.title ?? f.id })))},`,
  `  actions: ${JSON.stringify(acoes.map((a) => ({ id: a.id, confirmation: a.confirmation, title: a.title ?? a.id })))},`,
  "} as const;",
  "",
];

await Bun.write(saida, linhas.join("\n"));
console.log(`[gen-catalog] ${funcoes.length} functions, ${acoes.length} actions → src/catalog.ts`);
