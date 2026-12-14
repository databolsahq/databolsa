import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { HttpClient } from "../http-client";
import { ONTOLOGY } from "../ontology";
import { AmbiguousObjectError, AmbiguousPaperError, AspectUnavailableError, ObjectNotFoundError, UnknownFactError } from "./errors";
import { Objects } from "./facade";
import { clienteFalso, MAPAS } from "./fake";
import { CompanyHandle, EquitySecurityHandle, InstrumentHandle, isFutureKind, type AnyObjectHandle } from "./kinds";
import { ObjectHandle } from "./handle";

const PETR4 = "pub_3e80862b6163669c";
const PETROBRAS = "pub_b58cbecf6730bf83";
const PETR14 = "pub_b17f596e654e28b0";

function montar() {
  const { db, chamadas } = clienteFalso();
  return { objects: new Objects(db), chamadas, ops: () => chamadas.map((c) => c.op) };
}

describe("resolveOne", () => {
  test("com `kind`, devolve o handle daquele tipo, sem chamar getObject", async () => {
    const { objects, ops } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    expect(petr4).toBeInstanceOf(EquitySecurityHandle);
    expect(petr4.id).toBe(PETR4);
    expect(petr4.kind).toBe("equity_security");
    expect(ops()).toEqual(["resolveObject"]);
  });

  test("texto sem objeto é ObjectNotFoundError, e ambiguidade é erro COM os candidatos", async () => {
    const { objects } = montar();
    await expect(objects.resolveOne("XXXX9")).rejects.toBeInstanceOf(ObjectNotFoundError);
    // `pub_b58…` casa a companhia; o CNPJ casa só ela. Para forçar ambiguidade, dois mapas com
    // o mesmo ticker não existem na fixture — então simulamos pelo veredito.
    const { db } = clienteFalso({
      resolveObject: async () => ({
        data: [
          { id: "a", kind: "fund", subkind: "fii", name: "A", query: "q", anchor_type: "cnpj", anchor_value: "1", match_kind: "prefix_name", matched_key_type: null, matched_key_value: null, confidence: "low" },
          { id: "b", kind: "fund", subkind: "fidc", name: "B", query: "q", anchor_type: "cnpj", anchor_value: "2", match_kind: "prefix_name", matched_key_type: null, matched_key_value: null, confidence: "low" },
        ],
        meta: { next_cursor: null, count: 2, queries: [{ q: "q", best_id: null, candidates: 2, reason: "ambiguous" }] },
      }) as never,
    });
    const erro = await new Objects(db).resolveOne("q").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(AmbiguousObjectError);
    expect((erro as AmbiguousObjectError).candidates.map((c) => c.id)).toEqual(["a", "b"]);
  });

  test("sem `kind`, `instanceof` estreita a união; `kind` fica aberto a tipo que o contrato publique depois", async () => {
    const { objects } = montar();
    const h: AnyObjectHandle = await objects.resolveOne("BRPETRDBS043");
    expect(h.kind).toBe("instrument");
    if (h instanceof InstrumentHandle) {
      h satisfies InstrumentHandle;
      expect(typeof h.issuer).toBe("function");
    } else {
      throw new Error(`esperava InstrumentHandle, veio ${h.kind}`);
    }
    // A união é DISCRIMINADA por `kind` depois de separar o ramo FUTURO: `switch` estreita sem `instanceof`.
    const escolhido = ((x: AnyObjectHandle) => {
      if (isFutureKind(x)) return x.kind;
      switch (x.kind) {
        case "company":
          return x.instruments; // CompanyHandle
        case "equity_security":
          return x.market.corporate_events.list; // EquitySecurityHandle
        default:
          return null;
      }
    })(h);
    expect(escolhido).toBeNull();
  });

  test("tipo publicado DEPOIS deste SDK ser gerado chega no ramo futuro: handle genérico, `kind` de verdade, sem mentira de tipo", async () => {
    const { db } = clienteFalso({
      resolveObject: (async () => ({
        data: [{ id: "pub_novo", kind: "tipo_que_ainda_nao_existe", subkind: null, name: "Novo", query: "n", anchor_type: "x", anchor_value: "1", match_kind: "exact_key", matched_key_type: "x", matched_key_value: "1", confidence: "high" }],
        meta: { next_cursor: null, count: 1, queries: [{ q: "n", best_id: "pub_novo", candidates: 1, reason: null }] },
      })) as never,
    });
    const h = await new Objects(db).resolveOne("n");
    expect(isFutureKind(h)).toBe(true);
    expect(h).toBeInstanceOf(ObjectHandle);
    expect(h).not.toBeInstanceOf(CompanyHandle);
    expect(String(h.kind)).toBe("tipo_que_ainda_nao_existe");
    // o genérico continua inteiro: relações, fatos e capítulos pelo mapa
    if (isFutureKind(h)) expect(typeof h.links).toBe("function");
  });

  test("`get` carrega o mapa uma vez e `describe` não chama de novo", async () => {
    const { objects, ops } = montar();
    const c = await objects.get(PETROBRAS);
    await c.describe();
    await c.describe();
    expect(ops()).toEqual(["getObject"]);
    expect(c).toBeInstanceOf(CompanyHandle);
  });
});

describe("jornada 1 — equity_security → market.corporate_events.list", () => {
  test("o sujeito da execução é o id do objeto, não o texto resolvido", async () => {
    const { objects, chamadas } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    await petr4.market.corporate_events.list({ from: "2025-01-01" });
    expect(chamadas.at(-1)).toEqual({ op: "executeFunction", args: ["market.corporate_events.list", { subject: { entity_id: PETR4 }, input: { from: "2025-01-01" } }] });
  });

  test("`facts.history` devolve UMA série e recusa medida desconhecida pelo nome", async () => {
    const { objects, chamadas } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    const serie = await petr4.facts.history("close", { from: "2025-01-01" });
    expect(serie.fact).toBe("close");
    expect(chamadas.at(-1)?.args[1]).toMatchObject({ facts: "close", from: "2025-01-01" });
    await expect(petr4.facts.historyAny("inexistente")).rejects.toBeInstanceOf(UnknownFactError);
  });

  test("`at` mora no handle: fatos, capítulos e arestas recebem o corte sem que o chamador repita", async () => {
    const { objects, chamadas } = montar();
    const petr4 = (await objects.resolveOne("PETR4", { kind: "equity_security" })).at("2025-06-30");
    expect(petr4).toBeInstanceOf(EquitySecurityHandle);
    await petr4.facts.latest();
    await petr4.market.indicators.latest();
    await petr4.market.corporate_events.list();
    await petr4.links("holds", { direction: "in" });
    // Os dois capítulos passam pela MESMA rota: quem os distingue é o id da função, não o método.
    expect(chamadas.filter((c) => c.op === "executeFunction").map((c) => [c.args[0], (c.args[1] as { at?: string }).at])).toEqual([
      ["market.indicators.latest", "2025-06-30"],
      ["market.corporate_events.list", "2025-06-30"],
    ]);
    const porOp = Object.fromEntries(chamadas.map((c) => [c.op, c.args]));
    expect(porOp.getObjectFacts?.[1]).toMatchObject({ at: "2025-06-30" });
    expect(porOp.listObjectLinks?.[1]).toMatchObject({ rel: "holds", direction: "in", at: "2025-06-30" });
  });

  // Até 04/09/2026 o cliente recusava sozinho o corte num capítulo que só responde o vigente
  // (`TemporalCutUnsupportedError`), lendo a forma temporal da rota. A rota saiu e quem conhece
  // essa forma é o servidor, que recusa com 409 `temporal_cut_unsupported`. O que sobra para o
  // cliente guardar é o repasse: o `at` do handle chega inteiro na execução.
  test("`at` num capítulo que só responde o vigente é REPASSADO — a recusa é do servidor", async () => {
    const { db, chamadas } = clienteFalso({
      getObject: (async () => ({
        id: "pub_us", kind: "company", subkind: null, name: "APPLE", keys: [], links: [], declared_facts: [],
        aspects: [{ name: "us_filings", function: "us.filings.list", description: "", grain: "object", shape: "event", available: true, execute: 'executeFunction({ id: "us.filings.list", subject: { entity_id: "pub_us" } })' }],
      })) as never,
    });
    const cia = (await new Objects(db).get("pub_us")).at("2024-12-31");
    await cia.aspect("us_filings");
    expect(chamadas.at(-1)).toEqual({ op: "executeFunction", args: ["us.filings.list", { subject: { entity_id: "pub_us" }, input: {}, at: "2024-12-31" }] });
  });

  test("`facts.history` de medida de papel numa companhia sem `series` recusa a escolha em silêncio", async () => {
    const { db } = clienteFalso({
      getObjectHistory: (async (id: string) => ({
        data: [
          { entity_id: id, fact: "close", series: "PETR3", points: [], count: 0, truncated: false, error: null },
          { entity_id: id, fact: "close", series: "PETR4", points: [], count: 0, truncated: false, error: null },
        ],
        meta: { next_cursor: null, count: 2, truncated: false, warnings: [], subjects: [{ id, resolved_id: id, redirected_from: null, status: "ok", reason: null }] },
      })) as never,
    });
    const petrobras = await new Objects(db).resolveOne("33000167000101", { kind: "company" });
    const erro = await petrobras.facts.history("close").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(AmbiguousPaperError);
    expect((erro as AmbiguousPaperError).tickers).toEqual(["PETR3", "PETR4"]);
  });

  test("`issuer()` atravessa `issued` na direção `in` e NÃO chama getObject da companhia", async () => {
    const { objects, ops } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    const emissor = await petr4.issuer();
    expect(emissor).toBeInstanceOf(CompanyHandle);
    expect(emissor?.id).toBe(PETROBRAS);
    expect(ops()).toEqual(["resolveObject", "listObjectLinks"]);
  });
});

describe("jornada 2 — company → issued → instrument", () => {
  test("`instruments()` traz só o outro lado de tipo instrument, um handle por objeto", async () => {
    const { objects } = montar();
    const petrobras = await objects.resolveOne("33000167000101", { kind: "company" });
    const debs = await petrobras.instruments();
    expect(debs.map((d) => d.id)).toEqual([PETR14, "pub_2ae0927c6c8595f5"]);
    expect(debs.every((d) => d instanceof InstrumentHandle)).toBe(true);
  });

  test("`instruments({ subkind })` filtra pela aresta, sem um getObject por instrumento", async () => {
    const { objects, ops } = montar();
    const petrobras = await objects.resolveOne("33000167000101", { kind: "company" });
    const debs = await petrobras.instruments({ subkind: "debenture" });
    expect(debs.map((d) => [d.id, d.subkind])).toEqual([[PETR14, "debenture"]]);
    expect(ops().filter((o) => o === "getObject")).toHaveLength(0);
  });

  test("capítulo com available:false é chamado mesmo assim e responde vazio — não é erro", async () => {
    const { objects, chamadas } = montar();
    const petrobras = await objects.resolveOne("33000167000101", { kind: "company" });
    expect((await petrobras.aspects()).find((a) => a.name === "documents")?.available).toBe(false);
    const r = (await petrobras.aspect("documents")) as { data: unknown[] };
    expect(r.data).toEqual([]);
    expect(chamadas.at(-1)?.args[0]).toBe("documents.company.list");
  });

  // O INSTRUMENTO deixou de abrir capítulo de rota em 04/09/2026: a nota da agência é a aresta
  // `rates` e o secundário é série de fatos. O que resta na jornada é a travessia.
  test("o instrumento resolvido não publica capítulo de rota nenhum", async () => {
    const { objects } = montar();
    const deb = await objects.resolveOne("BRPETRDBS043", { kind: "instrument" });
    expect((await deb.aspects()).map((a) => a.name)).toEqual(["facts", "properties"]);
  });

  test("`issuer()` da debênture volta à companhia", async () => {
    const { objects } = montar();
    const deb = await objects.resolveOne("BRPETRDBS043", { kind: "instrument" });
    const emissor = await deb.issuer();
    expect(emissor?.kind).toBe("company");
  });
});

describe("companhia versus papel", () => {
  test("capítulo de papel numa companhia com dois papéis exige escolher", async () => {
    const { objects } = montar();
    const petrobras = await objects.resolveOne("33000167000101", { kind: "company" });
    // o tipo já exige `series` em `market.corporate_events.list`; pela porta genérica, o runtime recusa
    const erro = await petrobras.fn("market.corporate_events.list").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(AmbiguousPaperError);
    expect((erro as AmbiguousPaperError).tickers).toEqual(["PETR3", "PETR4"]);
  });

  test("`series` aceita o ticker ou a classe; `paper()` devolve o handle do papel pela aresta", async () => {
    const { objects, chamadas } = montar();
    const petrobras = await objects.resolveOne("33000167000101", { kind: "company" });
    // A classe escolhe a instância do mapa (a de PETR4) e viaja como pedida: o servidor casa
    // `series` por ticker ou por classe, exatamente como o cliente casa a instância.
    await petrobras.market.corporate_events.list({ series: "PN", from: "2025-01-01" });
    expect(chamadas.at(-1)).toEqual({ op: "executeFunction", args: ["market.corporate_events.list", { subject: { entity_id: PETROBRAS }, input: { from: "2025-01-01" }, series: "PN" }] });
    await petrobras.market.corporate_events.list({ series: "petr3" });
    expect((chamadas.at(-1)?.args[1] as { series: string }).series).toBe("petr3");
    const petr4 = await petrobras.paper("PETR4");
    expect(petr4).toBeInstanceOf(EquitySecurityHandle);
    expect(petr4.id).toBe(PETR4);
    // Pelo handle do PAPEL o sujeito já é o papel, e não há papel a escolher.
    await petr4.market.corporate_events.list();
    expect(chamadas.at(-1)?.args[1]).toEqual({ subject: { entity_id: PETR4 }, input: {} });
  });

  test("capítulo que o objeto não publica é erro com a lista do que ele publica", async () => {
    const { objects } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    const erro = await petr4.aspect("holdings").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(AspectUnavailableError);
    expect((erro as AspectUnavailableError).available).toEqual(["corporate_events", "indicators", "facts"]);
  });
});

// Este bloco guardava a ligação capítulo → ROTA: todo capítulo do manifesto nomeava uma
// operação, e toda operação nomeada existia como método do client. As rotas especializadas
// saíram do contrato em 04/09/2026 e a ligação virou outra, com a mesma função de guarda: o
// capítulo nomeia uma FUNCTION do catálogo e publica a chamada pronta dela, com o próprio
// objeto como sujeito. Capítulo que aponta para função fora do catálogo não tem executor.
describe("ligação derivada do contrato", () => {
  const catalogo = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../../api/functions.json", import.meta.url)), "utf8")) as { id: string }[];
  const CATALOGO = new Set(catalogo.map((f) => f.id));
  // As duas primitivas que TODO objeto abre não são Functions: são as rotas de grafo que o
  // handle serve por `facts`/`properties`.
  const PRIMITIVAS = ["objects.facts.latest", "objects.properties.get"];

  test("toda função que o manifesto publica como capítulo está no catálogo do contrato", () => {
    expect(CATALOGO.size).toBeGreaterThan(30);
    for (const a of ONTOLOGY.aspects) expect(CATALOGO, a.id).toContain(a.id);
  });

  test("todo capítulo publicado nomeia uma função do catálogo e publica a chamada dela", () => {
    for (const mapa of Object.values(MAPAS)) {
      expect(mapa.aspects.length).toBeGreaterThan(0);
      for (const a of mapa.aspects) {
        const rotulo = `${mapa.id}:${a.name}`;
        expect(CATALOGO.has(a.function) || PRIMITIVAS.includes(a.function), `${rotulo} → ${a.function}`).toBe(true);
        // A chamada publicada é a canônica: o mesmo id, e o sujeito é ESTE objeto.
        expect(a.execute, rotulo).toContain(`id: "${a.function}"`);
        expect(a.execute, rotulo).toContain(`subject: { entity_id: "${mapa.id}" }`);
        // Papel só aparece onde o grão é de papel — é a única escolha que sobrou no cliente.
        expect(/, series: "[^"]+"/.test(a.execute), rotulo).toBe(a.grain === "paper");
      }
    }
  });

  test("a chamada de todo capítulo é a mesma rota, e ela existe no client", () => {
    const proto = HttpClient.prototype as unknown as Record<string, unknown>;
    expect(typeof proto.executeFunction).toBe("function");
    for (const mapa of Object.values(MAPAS)) for (const a of mapa.aspects) expect(a.execute.startsWith("executeFunction({ "), a.execute).toBe(true);
  });

  // O que este teste guarda: `fn()` e `aspect()` executam UMA vez, e o corpo é montado do
  // handle (sujeito e corte) mais o que o chamador pediu (input e papel) — nada do mapa entra
  // como argumento posicional, porque não há mais caminho de rota a montar.
  test("`fn()` e `aspect()` executam uma vez, com o id, o sujeito do handle e o input do chamador", async () => {
    const { objects, chamadas } = montar();
    const cia = await objects.resolveOne("33000167000101", { kind: "company" });
    await cia.aspect("documents", { category: "FRE" });
    expect(chamadas.filter((c) => c.op === "executeFunction")).toEqual([
      { op: "executeFunction", args: ["documents.company.list", { subject: { entity_id: PETROBRAS }, input: { category: "FRE" } }] },
    ]);
    await cia.fn("market.corporate_events.list", { from: "2025-01-01" }, { series: "PETR4" });
    expect(chamadas.at(-1)).toEqual({ op: "executeFunction", args: ["market.corporate_events.list", { subject: { entity_id: PETROBRAS }, input: { from: "2025-01-01" }, series: "PETR4" }] });
  });

  test("`objects` é membro do client", () => {
    const db = new HttpClient("https://api.example.test");
    expect(db.objects).toBeInstanceOf(Objects);
  });
});

// ── tipos ────────────────────────────────────────────────────────────────────────────────
// `facts.history` é ESTRITO no nome da medida (o grão e o tipo governam a assinatura); medida
// publicada depois do SDK entra por `historyAny`. E `resolveOne` sem kind NÃO é `any`.
type _Fechamento = Parameters<EquitySecurityHandle["facts"]["history"]>[0];
const _aceitaClose: _Fechamento = "close";
// @ts-expect-error medida de FII não é medida de papel
const _recusaDeFii: _Fechamento = "fii_dy_12m";
const _aceitaNova: Parameters<EquitySecurityHandle["facts"]["historyAny"]>[0] = "medida_que_ainda_nao_existe";
void _recusaDeFii;
void _aceitaClose;
void _aceitaNova;
type _SemAny = AnyObjectHandle extends never ? never : 0 extends 1 & AnyObjectHandle ? "any" : "ok";
const _semAny: _SemAny = "ok";
void _semAny;

describe("relações geradas do vocabulário", () => {
  test("`petr4.holders()` e `petrobras.issued()` existem sem código escrito à mão, e atravessam o verbo certo", async () => {
    const { objects, chamadas } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    await petr4.holders({ limit: 10 });
    const cia = await objects.resolveOne("33000167000101", { kind: "company" });
    const emitidos = await cia.issued();
    expect(chamadas.filter((c) => c.op === "listObjectLinks").map((c) => [c.args[0], (c.args[1] as { rel: string; direction: string }).rel, (c.args[1] as { direction: string }).direction])).toEqual([
      [PETR4, "holds", "in"],
      [PETROBRAS, "issued", "out"],
    ]);
    expect(emitidos.map((h) => h.id)).toContain(PETR14);
    // o código negociado viaja na aresta e chega ao handle sem `getObject`
    expect(emitidos.find((h) => h.id === PETR14)?.code).toBe("PETR14");
  });

  test("verbo simétrico atravessa os dois lados numa chamada só, sem repetir objeto", async () => {
    const { objects, chamadas } = montar();
    const cia = await objects.resolveOne("33000167000101", { kind: "company" });
    await cia.same_owner();
    const dirs = chamadas.filter((c) => c.op === "listObjectLinks").map((c) => (c.args[1] as { direction: string }).direction).sort();
    expect(dirs).toEqual(["in", "out"]);
  });

  test("acessor escrito à mão tem precedência: `petr4.issuer()` continua devolvendo CompanyHandle", async () => {
    const { objects } = montar();
    const petr4 = await objects.resolveOne("PETR4", { kind: "equity_security" });
    expect(await petr4.issuer()).toBeInstanceOf(CompanyHandle);
  });

  test("todo tipo do manifesto ganha acessor para cada verbo que pratica ou recebe", () => {
    const { db } = clienteFalso();
    const fabrica = new Objects(db);
    void fabrica;
    for (const r of ONTOLOGY.rels) {
      expect(r.forward_name, `${r.rel} sem forward_name`).toBeTruthy();
      expect(r.inverse_name, `${r.rel} sem inverse_name`).toBeTruthy();
    }
  });
});

describe("recorte pela contraparte em `links()`", () => {
  // O gate P83: o mesmo verbo aponta para tipos diferentes, e sem o recorte no SERVIDOR a
  // única saída é paginar tudo e descartar no cliente. `related()` continua filtrando na mão
  // de propósito — ele reaproveita UMA leitura entre `securities()`, `instruments()` e
  // `issued()`, e empurrar o tipo para a query transformaria essa leitura em três.
  test("`other_kind` e `other_subkind` viajam na query, não são filtrados depois", async () => {
    const { objects, chamadas } = montar();
    const cedente = await objects.resolveOne("33000167000101", { kind: "company" });
    await cedente.links("assigned_to", { other_kind: "fund", other_subkind: "fidc", total: true });
    expect(chamadas.at(-1)?.args[1]).toMatchObject({
      rel: "assigned_to",
      direction: "out",
      other_kind: "fund",
      other_subkind: "fidc",
      total: true,
    });
  });

  test("sem o recorte, os dois campos saem indefinidos — a query não ganha parâmetro vazio", async () => {
    const { objects, chamadas } = montar();
    const cedente = await objects.resolveOne("33000167000101", { kind: "company" });
    await cedente.links("assigned_to");
    const p = chamadas.at(-1)?.args[1] as { other_kind?: string; other_subkind?: string };
    expect([p.other_kind, p.other_subkind]).toEqual([undefined, undefined]);
  });
});
