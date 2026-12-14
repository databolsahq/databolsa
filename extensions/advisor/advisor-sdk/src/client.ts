/**
 * Cliente fino da API do DataBolsa Advisor — cada método é uma operação do contrato,
 * com request/response tipados por lookup no schema gerado (openapi-typescript).
 * Autentica com a chave pessoal do membro (`db_live_...`); no portal, cookies de sessão
 * via `credentials: "include"`.
 *
 * O contrato é o PROTOCOLO dos módulos, e só ele: sete operações. Não existe método por
 * recurso — toda leitura do escritório é uma Function e toda escrita é uma Action, e o
 * catálogo (`listFunctions`, `listActions`) é quem diz o que existe.
 *
 * A API é dinâmica, o TIPO NÃO É: o id escolhe o input e o resultado, por lookup em
 * `src/catalog.ts` (gerado do contrato). Id fora do catálogo — capacidade publicada depois
 * deste SDK — vai em `executeFunctionAny`/`executeActionAny`, que devolvem `result` cru.
 *
 * ```ts
 * const advisor = new DataBolsaAdvisor({ apiKey: process.env.DATABOLSA_ADVISOR_API_KEY });
 *
 * // Quem é a credencial e em que organizações ela tem assento.
 * const { result: me } = await advisor.executeFunction("advisor.me.get", { input: {} });
 * const org = me.organizations[0].org_slug; // tipado pelo id, sem cast
 *
 * // Ler: os clientes visíveis ao chamador.
 * const clientes = await advisor.executeFunction("advisor.clients.list", { input: { org } });
 * clientes.result.data[0].name;
 *
 * // Ler um recurso: o sujeito é o `entity_id` do cliente.
 * await advisor.executeFunction("advisor.client.get", { subject: { entity_id: clientId }, input: { org } });
 *
 * // Escrever: veja o efeito antes, e confirme.
 * await advisor.previewAction("advisor.client.create", { input: { org, name: "Ana Souza" } });
 * const novo = await advisor.executeAction("advisor.client.create", { input: { org, name: "Ana Souza" }, confirmed: true });
 * novo.result.id;
 * ```
 *
 * A API age na organização DA CREDENCIAL, fixada quando a chave foi emitida. Não há como
 * apontar a mesma chave para outro escritório: emita uma chave dentro dele.
 */
import type { ActionId, ActionInputs, ActionOutputs, FunctionId, FunctionInputs, FunctionOutputs, Loose } from "./catalog";
import type { paths } from "./schema";

type JsonOf<T> = T extends { content: { "application/json": infer J } } ? J : never;
type Ok<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends {
  responses: infer R;
}
  ? R extends { 200: infer S }
    ? JsonOf<S>
    : never
  : never;
type Query<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;
type Body<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends {
  requestBody?: infer B;
}
  ? JsonOf<NonNullable<B>>
  : never;

/** O envelope cru das rotas do protocolo — `result` sem tipo, antes de o id fixá-lo. */
export type AnyFunctionExecution = Ok<"/v1/advisor/functions/{functionId}/execute", "post">;
export type AnyActionExecution = Ok<"/v1/advisor/actions/{actionId}/execute", "post">;
export type ActionPreview = Ok<"/v1/advisor/actions/{actionId}/preview", "post">;

/** O corpo da execução: `subject`, `at` e `series` como no contrato; o `input` do ID chamado. */
export type ExecuteFunctionBody<I> = Omit<Body<"/v1/advisor/functions/{functionId}/execute", "post">, "input"> & { input?: I };
export type PreviewActionBody<I> = Omit<Body<"/v1/advisor/actions/{actionId}/preview", "post">, "input"> & { input: I };
export type ExecuteActionBody<I> = Omit<Body<"/v1/advisor/actions/{actionId}/execute", "post">, "input"> & { input: I };

/** A resposta tipada: o envelope da execução com o `result` DAQUELE id. */
export type FunctionExecution<F extends FunctionId> = Omit<AnyFunctionExecution, "result"> & { result: FunctionOutputs[F] };
export type ActionExecution<A extends ActionId> = Omit<AnyActionExecution, "result"> & { result: ActionOutputs[A] };

export class DataBolsaAdvisorError extends Error {
  constructor(
    readonly status: number,
    readonly problem: { title?: string; detail?: string; code?: string } | null,
  ) {
    super(problem?.detail ?? problem?.title ?? `HTTP ${status}`);
  }
}

export interface AdvisorClientOptions {
  /** Origem da API (default: https://api.databolsa.com). Os paths já têm /v1/advisor. */
  baseUrl?: string;
  /** Chave pessoal `db_live_...`. Omitida no portal (sessão via cookie). */
  apiKey?: string;
  /*
   * NÃO existe opção de workspace. Toda credencial já traz o seu — a chave `db_live_` o fixa na
   * emissão e o access token OAuth o recebe no consentimento. Deixar o cliente apontar a mesma
   * credencial para outra organização era o caminho para uma leitura ou escrita pousar no lugar
   * errado; hoje o servidor recusa (409). Para agir noutro workspace, use uma credencial dele.
   */
  /** `include` no portal (cookie de sessão same-origin). */
  credentials?: "omit" | "same-origin" | "include";
  fetch?: typeof fetch;
}

export class DataBolsaAdvisor {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly credentials?: "omit" | "same-origin" | "include";
  private readonly fetchImpl: typeof fetch;

  constructor(opts: AdvisorClientOptions = {}) {
    this.baseUrl = (opts.baseUrl ?? "https://api.databolsa.com").replace(/\/+$/, "");
    this.apiKey = opts.apiKey;
    this.credentials = opts.credentials;
    this.fetchImpl = opts.fetch ?? fetch;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    query?: Record<string, string | undefined>,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [k, v] of Object.entries(query ?? {})) if (v != null) url.searchParams.set(k, v);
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
      const problem = (await res.json().catch(() => null)) as {
        title?: string;
        detail?: string;
        code?: string;
      } | null;
      throw new DataBolsaAdvisorError(res.status, problem);
    }
    return (await res.json()) as T;
  }

  /* -------------------------- protocolo de Functions -------------------------- */

  /**
   * Catálogo de Functions do módulo: descritores curtos (id, título, critério de uso,
   * sujeito, scopes e a rota de execução). É por aqui que se descobre o que existe —
   * não há inventário fixo no cliente.
   */
  listFunctions(query: { query?: string; domain?: string; subject_kind?: string; subject_mode?: "object" | "resource" | "none"; limit?: number } = {}) {
    return this.request<Ok<"/v1/advisor/functions", "get">>("GET", "/v1/advisor/functions", undefined, {
      query: query.query,
      domain: query.domain,
      subject_kind: query.subject_kind,
      subject_mode: query.subject_mode,
      limit: query.limit === undefined ? undefined : String(query.limit),
    });
  }

  /** Spec de uma Function: sujeito aceito, `input_schema` e `output_schema`. */
  getFunction(functionId: Loose<FunctionId>) {
    return this.request<Ok<"/v1/advisor/functions/{functionId}", "get">>("GET", `/v1/advisor/functions/${enc(functionId)}`);
  }

  /** Executa uma Function: o id escolhe o `input` aceito e o `result` devolvido. */
  executeFunction<F extends FunctionId>(functionId: F, body: ExecuteFunctionBody<FunctionInputs[F]> = {}): Promise<FunctionExecution<F>> {
    return this.request<FunctionExecution<F>>("POST", `/v1/advisor/functions/${enc(functionId)}/execute`, body);
  }

  /** `executeFunction` sem tipo: para Function publicada DEPOIS deste SDK ser gerado. */
  executeFunctionAny(functionId: string, body: ExecuteFunctionBody<Record<string, unknown>> = {}): Promise<AnyFunctionExecution> {
    return this.request<AnyFunctionExecution>("POST", `/v1/advisor/functions/${enc(functionId)}/execute`, body);
  }

  /** Catálogo de Actions do módulo: descritores curtos (id, efeito, confirmação, rota de execução). */
  listActions(query?: Query<"/v1/advisor/actions", "get">) {
    return this.request<Ok<"/v1/advisor/actions", "get">>("GET", "/v1/advisor/actions", undefined, query);
  }

  /** Spec de uma Action: `input_schema`, confirmação, idempotência, efeitos e evento de auditoria. */
  getAction(actionId: Loose<ActionId>) {
    return this.request<Ok<"/v1/advisor/actions/{actionId}", "get">>("GET", `/v1/advisor/actions/${enc(actionId)}`);
  }

  /** O efeito que `executeAction` teria, sem executar; mostre à pessoa antes de confirmar. */
  previewAction<A extends ActionId>(actionId: A, body: PreviewActionBody<ActionInputs[A]>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/advisor/actions/${enc(actionId)}/preview`, body);
  }

  /** `previewAction` sem tipo, para Action publicada depois deste SDK. */
  previewActionAny(actionId: string, body: PreviewActionBody<Record<string, unknown>>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/advisor/actions/${enc(actionId)}/preview`, body);
  }

  /**
   * Executa a escrita: `confirmed: true` quando a Action exige confirmação; `idempotency_key`
   * para repetir com segurança. O id escolhe o `input` exigido e o `result` devolvido.
   */
  executeAction<A extends ActionId>(actionId: A, body: ExecuteActionBody<ActionInputs[A]>): Promise<ActionExecution<A>> {
    return this.request<ActionExecution<A>>("POST", `/v1/advisor/actions/${enc(actionId)}/execute`, body);
  }

  /** `executeAction` sem tipo: para Action publicada DEPOIS deste SDK ser gerado. */
  executeActionAny(actionId: string, body: ExecuteActionBody<Record<string, unknown>>): Promise<AnyActionExecution> {
    return this.request<AnyActionExecution>("POST", `/v1/advisor/actions/${enc(actionId)}/execute`, body);
  }
}

function enc(segment: string): string {
  return encodeURIComponent(segment);
}
