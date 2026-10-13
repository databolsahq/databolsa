import { describe, expect, test } from "bun:test";
import type { ApiClient } from "./api-client";
import { contribuir } from "./server";
import { buildTools } from "./tools";
import type { Operation } from "./openapi";

/**
 * A SUPERFÍCIE NÃO CRESCE COM O NÚMERO DE EXTENSÕES.
 *
 * Todo contrato de extensão publica as MESMAS sete operações de protocolo — `<ns>ListFunctions`,
 * `<ns>GetFunction`, `<ns>ExecuteFunction`, `<ns>ListActions`, `<ns>GetAction`,
 * `<ns>PreviewAction`, `<ns>ExecuteAction` — todas carimbadas `x-lifecycle: protocol`. Elas não
 * acrescentam capacidade nenhuma: o core já roteia qualquer uma pelo id qualificado
 * (`listCapabilities`, `getCapability`, `executeFunction`, `previewAction`, `executeAction`).
 *
 * Virar tool só duplica o vocabulário: com Wallet, Advisor e Credit instaladas eram 21 tools
 * para sete verbos, e um agente escolhendo entre `previewAction` e `walletPreviewAction` sem
 * nada na descrição que diga qual usar. O que a extensão contribui de verdade é o CATÁLOGO dela
 * (Functions e Actions), que chega por `listCapabilities` — não novos verbos HTTP.
 */
const op = (operationId: string, lifecycle?: string): Operation =>
  ({ operationId, method: "get", path: `/v1/x/${operationId}`, summary: operationId, params: [], tags: [], ...(lifecycle ? { lifecycle } : {}) }) as unknown as Operation;

const PROTOCOLO = ["walletListFunctions", "walletGetFunction", "walletExecuteFunction", "walletListActions", "walletGetAction", "walletPreviewAction", "walletExecuteAction"];

describe("contribuição de extensão", () => {
  test("operação `x-lifecycle: protocol` nunca vira tool — o core já a roteia pelo id", () => {
    const core = buildTools([op("listCapabilities"), op("executeFunction"), op("previewAction")], {} as ApiClient);
    const { notas } = contribuir(core, [
      { name: "databolsa.wallet", operations: PROTOCOLO.map((id) => op(id, "protocol")), apiClient: {} as ApiClient, note: "EXTENSÃO Wallet" },
    ]);
    expect(core.map((t) => t.name).filter((n) => n.startsWith("wallet"))).toEqual([]);
    expect(notas).toEqual(["EXTENSÃO Wallet (0 tools)"]);
  });

  test("três extensões instaladas não somam UMA tool à sessão", () => {
    const core = buildTools([op("listCapabilities")], {} as ApiClient);
    const antes = core.length;
    contribuir(
      core,
      ["wallet", "advisor", "credit"].map((ns) => ({
        name: `databolsa.${ns}`,
        operations: PROTOCOLO.map((id) => op(id.replace("wallet", ns), "protocol")),
        apiClient: {} as ApiClient,
      })),
    );
    expect(core.length).toBe(antes);
  });

  test("operação PRÓPRIA da extensão (sem carimbo de protocolo) continua entrando", () => {
    const core = buildTools([op("listCapabilities")], {} as ApiClient);
    contribuir(core, [{ name: "databolsa.advisor", operations: [op("advisorListClients"), op("advisorGetAction", "protocol")], apiClient: {} as ApiClient }]);
    expect(core.map((t) => t.name)).toContain("advisorListClients");
    expect(core.map((t) => t.name)).not.toContain("advisorGetAction");
  });
});
