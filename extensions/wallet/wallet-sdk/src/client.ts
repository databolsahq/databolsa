/**
 * Cliente fino da API da Wallet do DataBolsa — cada método é uma operação do contrato
 * `openapi-wallet.yaml`, com request/response tipados por lookup no schema gerado
 * (openapi-typescript). Autentica com a chave de API da plataforma (`db_live_...`) ou com um
 * access token OAuth do conector (os dois vão em `Authorization: Bearer`); no workspace,
 * cookies de sessão via `credentials: "include"`.
 *
 * São SETE métodos, e eles alcançam tudo o que a Wallet faz. O contrato é o PROTOCOLO do
 * módulo: as leituras são Functions (treze) e as escritas são Actions (doze), cada uma com
 * id, spec e schemas que o próprio cliente descobre — em vez de um método por rota, que é o
 * que havia até a poda de 05/09/2026. A carteira entra como `subject`, nunca no caminho.
 *
 * A API é dinâmica, o TIPO NÃO É: o id escolhe o input e o resultado, por lookup em
 * `src/catalog.ts` (gerado do contrato). Id fora do catálogo — capacidade publicada depois
 * deste SDK — vai em `executeFunctionAny`/`executeActionAny`, que devolvem `result` cru:
 *
 * ```ts
 * const wallet = new DataBolsaWallet({ apiKey: process.env.DATABOLSA_API_KEY });
 *
 * // O que existe para ler, e o que cada uma pede:
 * const { data } = await wallet.listFunctions();
 * const spec = await wallet.getFunction("wallet.portfolio.get");
 *
 * // Ler o consolidado do workspace (Function sem sujeito):
 * const meu = await wallet.executeFunction("wallet.consolidated.get", {});
 * meu.result.patrimonio; // number — o tipo veio do id, sem cast
 *
 * // Ler UMA carteira — o id vai em `subject.entity_id` (ou o nome, em `subject.resolve`):
 * const uma = await wallet.executeFunction("wallet.portfolio.get", { subject: { entity_id } });
 * uma.result.holdings[0].symbol;
 *
 * // Escrever: veja o efeito antes, depois confirme.
 * const previa = await wallet.previewAction("wallet.portfolio.create", { input: { name: "Nova" } });
 * const nova = await wallet.executeAction("wallet.portfolio.create", { input: { name: "Nova" }, confirmed: true });
 * nova.result.id; // string — o id da carteira criada
 * ```
 *
 * A carteira pertence ao WORKSPACE DA CREDENCIAL: a chave `db_live_` o fixa na emissão e o
 * access token OAuth o recebe no consentimento. O cliente não escolhe — para operar as
 * carteiras de uma organização, use uma credencial emitida nela.
 */
import type { ActionId, ActionInputs, ActionOutputs, FunctionId, FunctionInputs, FunctionOutputs, Loose } from "./catalog";
import type { paths } from "./schema";

type JsonOf<T> = T extends { content: { "application/json": infer J } } ? J : never;
type Ok<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends { responses: infer R }
  ? R extends { 200: infer S }
    ? JsonOf<S>
    : R extends { 201: infer S }
      ? JsonOf<S>
      : R extends { 204: unknown }
        ? void
        : never
  : never;
type Body<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends { requestBody?: infer B } ? JsonOf<NonNullable<B>> : never;
type Query<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;

/** O envelope cru das rotas do protocolo — `result` sem tipo, antes de o id fixá-lo. */
export type AnyFunctionExecution = Ok<"/v1/wallet/functions/{functionId}/execute", "post">;
export type AnyActionExecution = Ok<"/v1/wallet/actions/{actionId}/execute", "post">;
export type ActionPreview = Ok<"/v1/wallet/actions/{actionId}/preview", "post">;

/** O corpo da execução: `subject`, `at` e `series` como no contrato; o `input` do ID chamado. */
export type ExecuteFunctionBody<I> = Omit<Body<"/v1/wallet/functions/{functionId}/execute", "post">, "input"> & { input?: I };
export type PreviewActionBody<I> = Omit<Body<"/v1/wallet/actions/{actionId}/preview", "post">, "input"> & { input: I };
export type ExecuteActionBody<I> = Omit<Body<"/v1/wallet/actions/{actionId}/execute", "post">, "input"> & { input: I };

/** A resposta tipada: o envelope da execução com o `result` DAQUELE id. */
export type FunctionExecution<F extends FunctionId> = Omit<AnyFunctionExecution, "result"> & { result: FunctionOutputs[F] };
export type ActionExecution<A extends ActionId> = Omit<AnyActionExecution, "result"> & { result: ActionOutputs[A] };

export class DataBolsaWalletError extends Error {
  constructor(
    readonly status: number,
    readonly problem: { title?: string; detail?: string; code?: string; details?: Record<string, unknown> } | null,
  ) {
    super(problem?.detail ?? problem?.title ?? `HTTP ${status}`);
  }
}

export interface WalletClientOptions {
  /** Origem da API (default: https://api.databolsa.com). Os paths já têm /v1. */
  baseUrl?: string;
  /** Chave `db_live_...` ou access token OAuth. Omitida no workspace (sessão via cookie). */
  apiKey?: string;
  /*
   * NÃO existe opção de workspace. Toda credencial já traz o seu — a chave `db_live_` o fixa na
   * emissão e o access token OAuth o recebe no consentimento. Deixar o cliente apontar a mesma
   * credencial para outra organização era o caminho para uma leitura ou escrita pousar no lugar
   * errado; hoje o servidor recusa (409). Para agir noutro workspace, use uma credencial dele.
   */
  credentials?: "omit" | "same-origin" | "include";
  fetch?: FetchLike;
}

export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export class DataBolsaWallet {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly credentials?: "omit" | "same-origin" | "include";
  private readonly fetchImpl: FetchLike;

  constructor(opts: WalletClientOptions = {}) {
    this.baseUrl = (opts.baseUrl ?? "https://api.databolsa.com").replace(/\/+$/, "");
    this.apiKey = opts.apiKey;
    this.credentials = opts.credentials;
    this.fetchImpl = opts.fetch ?? fetch;
  }

  private async request<T>(method: string, path: string, body?: unknown, query?: Record<string, unknown>): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [k, v] of Object.entries(query ?? {})) if (v != null) url.searchParams.set(k, String(v));
    const res = await this.fetchImpl(url, {
      method,
      credentials: this.credentials,
      headers: {
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
      const problem = (await res.json().catch(() => null)) as { title?: string; detail?: string; code?: string; details?: Record<string, unknown> } | null;
      throw new DataBolsaWalletError(res.status, problem);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  /* --------------------------------- leituras --------------------------------- */

  /** Catálogo de Functions da Wallet (id, critério de uso, sujeito e rota de execução). */
  listFunctions(query?: Query<"/v1/wallet/functions", "get">) {
    return this.request<Ok<"/v1/wallet/functions", "get">>("GET", "/v1/wallet/functions", undefined, query);
  }

  /** Spec de uma Function: sujeito aceito, `input_schema` e `output_schema`. */
  getFunction(functionId: Loose<FunctionId>) {
    return this.request<Ok<"/v1/wallet/functions/{functionId}", "get">>("GET", `/v1/wallet/functions/${enc(functionId)}`);
  }

  /**
   * Executa uma Function no sujeito informado (`subject.entity_id` = id da carteira). O id
   * escolhe o `input` aceito e o `result` devolvido.
   */
  executeFunction<F extends FunctionId>(functionId: F, body: ExecuteFunctionBody<FunctionInputs[F]> = {}): Promise<FunctionExecution<F>> {
    return this.request<FunctionExecution<F>>("POST", `/v1/wallet/functions/${enc(functionId)}/execute`, body);
  }

  /** `executeFunction` sem tipo: para Function publicada DEPOIS deste SDK ser gerado. */
  executeFunctionAny(functionId: string, body: ExecuteFunctionBody<Record<string, unknown>> = {}): Promise<AnyFunctionExecution> {
    return this.request<AnyFunctionExecution>("POST", `/v1/wallet/functions/${enc(functionId)}/execute`, body);
  }

  /* --------------------------------- escritas --------------------------------- */

  /** Catálogo de Actions do módulo: descritores curtos (id, efeito, confirmação, rota de execução). */
  listActions(query?: Query<"/v1/wallet/actions", "get">) {
    return this.request<Ok<"/v1/wallet/actions", "get">>("GET", "/v1/wallet/actions", undefined, query);
  }

  /** Spec de uma Action: `input_schema`, confirmação, idempotência, efeitos e evento de auditoria. */
  getAction(actionId: Loose<ActionId>) {
    return this.request<Ok<"/v1/wallet/actions/{actionId}", "get">>("GET", `/v1/wallet/actions/${enc(actionId)}`);
  }

  /** O efeito que `executeAction` teria, sem executar; mostre à pessoa antes de confirmar. */
  previewAction<A extends ActionId>(actionId: A, body: PreviewActionBody<ActionInputs[A]>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/wallet/actions/${enc(actionId)}/preview`, body);
  }

  /** `previewAction` sem tipo, para Action publicada depois deste SDK. */
  previewActionAny(actionId: string, body: PreviewActionBody<Record<string, unknown>>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/wallet/actions/${enc(actionId)}/preview`, body);
  }

  /**
   * Executa a escrita: `confirmed: true` quando a Action exige confirmação; `idempotency_key`
   * para repetir com segurança. O id escolhe o `input` exigido e o `result` devolvido.
   */
  executeAction<A extends ActionId>(actionId: A, body: ExecuteActionBody<ActionInputs[A]>): Promise<ActionExecution<A>> {
    return this.request<ActionExecution<A>>("POST", `/v1/wallet/actions/${enc(actionId)}/execute`, body);
  }

  /** `executeAction` sem tipo: para Action publicada DEPOIS deste SDK ser gerado. */
  executeActionAny(actionId: string, body: ExecuteActionBody<Record<string, unknown>>): Promise<AnyActionExecution> {
    return this.request<AnyActionExecution>("POST", `/v1/wallet/actions/${enc(actionId)}/execute`, body);
  }
}

function enc(segment: string): string {
  return encodeURIComponent(segment);
}
