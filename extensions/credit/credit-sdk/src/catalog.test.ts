/**
 * O catálogo gerado é o contrato — e o cliente é tipado POR ID.
 *
 * Em runtime: os ids de `CATALOG` e os de `x-functions`/`x-actions` do
 * `api/openapi-credit.yaml` são o MESMO conjunto, nos dois sentidos. Catálogo gerado de um
 * contrato antigo deixa de casar aqui, antes de virar um SDK publicado que promete uma
 * capacidade que a API não tem (ou esconde uma que ela tem).
 *
 * Em tipo: os `@ts-expect-error` abaixo só passam no `bun run typecheck` se o id realmente
 * escolher o input e recusar o que não está no schema dele. Eles não executam nada — a
 * asserção é a compilação.
 */
import { describe, expect, test } from "bun:test";
import { parse } from "yaml";
import { CATALOG } from "./catalog";
import { DataBolsaCredit } from "./client";

interface Contrato {
  "x-functions": { id: string }[];
  "x-actions": { id: string }[];
}
const contrato = parse(await Bun.file(new URL("../../../../api/openapi-credit.yaml", import.meta.url)).text()) as Contrato;

/** Os ids, como `string[]`: a comparação é de CONJUNTO, não da união literal do catálogo. */
const ids = (itens: readonly { id: string }[]): string[] => itens.map((i) => i.id).sort();

describe("catálogo da mesa de crédito", () => {
  test("os ids de Function são exatamente os do contrato", () => {
    expect(ids(CATALOG.functions)).toEqual(ids(contrato["x-functions"]));
  });

  test("os ids de Action são exatamente os do contrato", () => {
    expect(ids(CATALOG.actions)).toEqual(ids(contrato["x-actions"]));
  });

  test("cada descritor traz sujeito, confirmação e título", () => {
    for (const f of CATALOG.functions) {
      expect(f.title.length).toBeGreaterThan(0);
      expect(["none", "resource", "object"]).toContain(f.subject.mode);
    }
    for (const a of CATALOG.actions) {
      expect(a.title.length).toBeGreaterThan(0);
      expect(["none", "conditional", "required"]).toContain(a.confirmation);
    }
  });

  test("o id escolhe o input e o resultado (asserções de TIPO, não de runtime)", () => {
    const tipado = async (desk: DataBolsaCredit) => {
      const notas = await desk.executeFunction("credit.notes.list", {
        subject: { entity_id: "org_1" },
        input: { entity_id: "12345678000195", limit: 20 },
      });
      notas.result.data[0]?.body satisfies string | undefined;

      // @ts-expect-error `campo_inexistente` não está no input_schema de credit.notes.list
      await desk.executeFunction("credit.notes.list", { input: { campo_inexistente: 1 } });

      // @ts-expect-error id que o contrato não publica: use executeFunctionAny
      await desk.executeFunction("credit.ainda.nao.publicada", {});
      await desk.executeFunctionAny("credit.ainda.nao.publicada", { input: { qualquer: 1 } });

      const nova = await desk.executeAction("credit.note.create", {
        input: { org: "org_1", entity_id: "12345678000195", body: "Concentração subiu." },
        confirmed: true,
      });
      nova.result.id satisfies string;

      // @ts-expect-error `body` é obrigatório no input_schema de credit.note.create
      await desk.executeAction("credit.note.create", { input: { org: "org_1", entity_id: "12345678000195" } });

      // @ts-expect-error id fora do catálogo: use executeActionAny
      await desk.executeAction("credit.ainda.nao.publicada", { input: {} });
      await desk.executeActionAny("credit.ainda.nao.publicada", { input: {} });

      // Loose: o spec de um id novo continua alcançável sem regenerar o SDK.
      await desk.getFunction("credit.ainda.nao.publicada");
    };
    expect(typeof tipado).toBe("function");
  });
});
