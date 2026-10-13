/**
 * O catálogo gerado é o contrato — e o cliente é tipado POR ID.
 *
 * Em runtime: os ids de `CATALOG` e os de `x-functions`/`x-actions` do
 * `api/openapi-wallet.yaml` são o MESMO conjunto, nos dois sentidos. Catálogo gerado de um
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
import { DataBolsaWallet } from "./client";

interface Contrato {
  "x-functions": { id: string }[];
  "x-actions": { id: string }[];
}
const contrato = parse(await Bun.file(new URL("../../../../api/openapi-wallet.yaml", import.meta.url)).text()) as Contrato;

/** Os ids, como `string[]`: a comparação é de CONJUNTO, não da união literal do catálogo. */
const ids = (itens: readonly { id: string }[]): string[] => itens.map((i) => i.id).sort();

describe("catálogo da Wallet", () => {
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
    const tipado = async (wallet: DataBolsaWallet) => {
      const uma = await wallet.executeFunction("wallet.portfolio.get", { subject: { entity_id: "pub_1" }, input: { include: "closed" } });
      uma.result.patrimonio satisfies number;
      uma.result.id satisfies string;

      // @ts-expect-error `campo_inexistente` não está no input_schema de wallet.portfolio.get
      await wallet.executeFunction("wallet.portfolio.get", { input: { campo_inexistente: 1 } });

      // @ts-expect-error id que o contrato não publica: use executeFunctionAny
      await wallet.executeFunction("wallet.ainda.nao.publicada", {});
      await wallet.executeFunctionAny("wallet.ainda.nao.publicada", { input: { qualquer: 1 } });

      const nova = await wallet.executeAction("wallet.portfolio.create", { input: { name: "Nova" }, confirmed: true });
      nova.result.id satisfies string;
      nova.result.ledger_assets satisfies number;

      // @ts-expect-error `visibility` só aceita o enum do contrato
      await wallet.executeAction("wallet.portfolio.create", { input: { name: "Nova", visibility: "secreta" } });

      // @ts-expect-error id fora do catálogo: use executeActionAny
      await wallet.executeAction("wallet.ainda.nao.publicada", { input: {} });
      await wallet.executeActionAny("wallet.ainda.nao.publicada", { input: {} });

      // Loose: o spec de um id novo continua alcançável sem regenerar o SDK.
      await wallet.getFunction("wallet.ainda.nao.publicada");
    };
    expect(typeof tipado).toBe("function");
  });
});
