/**
 * Cliente fino da API da mesa de crédito do DataBolsa — sete métodos, um por operação do
 * contrato, com request/response tipados por lookup no schema gerado (openapi-typescript).
 * Autentica com a chave pessoal do membro (`db_live_...`); no portal da mesa, cookies de
 * sessão via `credentials: "include"`.
 *
 * NÃO há método por recurso: toda a capacidade da mesa é chamada POR ID, pelo protocolo.
 * `listFunctions`/`listActions` enumeram o que existe, `getFunction`/`getAction` trazem os
 * schemas, e a execução leva sujeito e input no corpo. A API é dinâmica, o TIPO NÃO É: o id
 * escolhe o input e o resultado, por lookup em `src/catalog.ts` (gerado do contrato). Id fora
 * do catálogo — capacidade publicada depois deste SDK — vai em `executeFunctionAny`/
 * `executeActionAny`, que devolvem `result` cru.
 *
 *   const desk = new DataBolsaCredit({ apiKey: process.env.DATABOLSA_CREDIT_API_KEY });
 *
 *   // ler as notas da mesa
 *   const notas = await desk.executeFunction("credit.notes.list", {
 *     subject: { entity_id: orgId },
 *     input: { entity_id: "12345678000195", limit: 20 },
 *   });
 *   notas.result.data[0].body; // tipado pelo id, sem cast
 *
 *   // gravar uma nota (a Action declara se exige `confirmed`)
 *   const nova = await desk.executeAction("credit.note.create", {
 *     input: { org: orgId, entity_id: "12345678000195", body: "Concentração subiu." },
 *     confirmed: true,
 *   });
 *   nova.result.id;
 *
 * O sujeito é a mesa (`subject.entity_id` = id da organização); nas três leituras
 * endereçadas por lista (`credit.watchlist.items`, `credit.watchlist.board`,
 * `credit.alerts.list`) é o id da watchlist. Recurso de outra mesa responde 404.
 *
 * A API age na mesa DA CREDENCIAL, fixada quando a chave foi emitida. Não há como apontar a
 * mesma chave para outra mesa: emita uma chave dentro dela.
 */
import type { ActionId, ActionInputs, ActionOutputs, FunctionId, FunctionInputs, FunctionOutputs, Loose } from "./catalog";
import type { paths } from "./schema";

type JsonOf<T> = T extends { content: { "application/json": infer J } } ? J : never;
/**
 * Resposta de sucesso da operação. O lookup cai no 201 quando não existe 200, em vez de
 * degradar para `never` em silêncio.
 */
type Ok<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends {
  responses: infer R;
}
  ? R extends { 200: infer S }
    ? JsonOf<S>
    : R extends { 201: infer S }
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
export type AnyFunctionExecution = Ok<"/v1/desk/functions/{functionId}/execute", "post">;
export type AnyActionExecution = Ok<"/v1/desk/actions/{actionId}/execute", "post">;
export type ActionPreview = Ok<"/v1/desk/actions/{actionId}/preview", "post">;

/** O corpo da execução: `subject`, `at` e `series` como no contrato; o `input` do ID chamado. */
export type ExecuteFunctionBody<I> = Omit<Body<"/v1/desk/functions/{functionId}/execute", "post">, "input"> & { input?: I };
export type PreviewActionBody<I> = Omit<Body<"/v1/desk/actions/{actionId}/preview", "post">, "input"> & { input: I };
export type ExecuteActionBody<I> = Omit<Body<"/v1/desk/actions/{actionId}/execute", "post">, "input"> & { input: I };

/** A resposta tipada: o envelope da execução com o `result` DAQUELE id. */
export type FunctionExecution<F extends FunctionId> = Omit<AnyFunctionExecution, "result"> & { result: FunctionOutputs[F] };
export type ActionExecution<A extends ActionId> = Omit<AnyActionExecution, "result"> & { result: ActionOutputs[A] };

export class DataBolsaCreditError extends Error {
  constructor(
    readonly status: number,
    readonly problem: { title?: string; detail?: string; code?: string } | null,
  ) {
    super(problem?.detail ?? problem?.title ?? `HTTP ${status}`);
  }
}

export interface CreditClientOptions {
  /** Origem da API (default: https://api.databolsa.com). Os paths já têm /v1/desk. */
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

export class DataBolsaCredit {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly credentials?: "omit" | "same-origin" | "include";
  private readonly fetchImpl: typeof fetch;

  constructor(opts: CreditClientOptions = {}) {
    this.baseUrl = (opts.baseUrl ?? "https://api.databolsa.com").replace(/\/+$/, "");
    this.apiKey = opts.apiKey;
    this.credentials = opts.credentials;
    this.fetchImpl = opts.fetch ?? fetch;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    query?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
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
      const problem = (await res.json().catch(() => null)) as {
        title?: string;
        detail?: string;
        code?: string;
      } | null;
      throw new DataBolsaCreditError(res.status, problem);
    }
    return (await res.json()) as T;
  }

  /**
   * Catálogo de Functions do módulo: toda a leitura da mesa, com descritor curto (id,
   * sujeito, rota de execução). É o que faz uma sessão de agente nascer com o catálogo em
   * vez de uma tool por recurso.
   */
  listFunctions(params?: { query?: string; domain?: string; subject_kind?: string; subject_mode?: "object" | "resource" | "none"; limit?: number }) {
    return this.request<Ok<"/v1/desk/functions", "get">>("GET", "/v1/desk/functions", undefined, {
      query: params?.query,
      domain: params?.domain,
      subject_kind: params?.subject_kind,
      subject_mode: params?.subject_mode,
      limit: params?.limit,
    });
  }

  /** Spec de uma Function: sujeito aceito, `input_schema` e `output_schema`. */
  getFunction(functionId: Loose<FunctionId>) {
    return this.request<Ok<"/v1/desk/functions/{functionId}", "get">>("GET", `/v1/desk/functions/${enc(functionId)}`);
  }

  /**
   * `subject.entity_id` é o id da mesa (ou da watchlist, nas Functions endereçadas por lista).
   * O id escolhe o `input` aceito e o `result` devolvido.
   */
  executeFunction<F extends FunctionId>(functionId: F, body: ExecuteFunctionBody<FunctionInputs[F]> = {}): Promise<FunctionExecution<F>> {
    return this.request<FunctionExecution<F>>("POST", `/v1/desk/functions/${enc(functionId)}/execute`, body);
  }

  /** `executeFunction` sem tipo: para Function publicada DEPOIS deste SDK ser gerado. */
  executeFunctionAny(functionId: string, body: ExecuteFunctionBody<Record<string, unknown>> = {}): Promise<AnyFunctionExecution> {
    return this.request<AnyFunctionExecution>("POST", `/v1/desk/functions/${enc(functionId)}/execute`, body);
  }

  /** Catálogo de Actions do módulo: descritores curtos (id, efeito, confirmação, rota de execução). */
  listActions(query?: Query<"/v1/desk/actions", "get">) {
    return this.request<Ok<"/v1/desk/actions", "get">>("GET", "/v1/desk/actions", undefined, query);
  }

  /** Spec de uma Action: `input_schema`, confirmação, idempotência, efeitos e evento de auditoria. */
  getAction(actionId: Loose<ActionId>) {
    return this.request<Ok<"/v1/desk/actions/{actionId}", "get">>("GET", `/v1/desk/actions/${enc(actionId)}`);
  }

  /** O efeito que `executeAction` teria, sem executar; mostre à pessoa antes de confirmar. */
  previewAction<A extends ActionId>(actionId: A, body: PreviewActionBody<ActionInputs[A]>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/desk/actions/${enc(actionId)}/preview`, body);
  }

  /** `previewAction` sem tipo, para Action publicada depois deste SDK. */
  previewActionAny(actionId: string, body: PreviewActionBody<Record<string, unknown>>): Promise<ActionPreview> {
    return this.request<ActionPreview>("POST", `/v1/desk/actions/${enc(actionId)}/preview`, body);
  }

  /**
   * Executa a escrita: `confirmed: true` quando a Action exige confirmação; `idempotency_key`
   * para repetir com segurança. O id escolhe o `input` exigido e o `result` devolvido.
   */
  executeAction<A extends ActionId>(actionId: A, body: ExecuteActionBody<ActionInputs[A]>): Promise<ActionExecution<A>> {
    return this.request<ActionExecution<A>>("POST", `/v1/desk/actions/${enc(actionId)}/execute`, body);
  }

  /** `executeAction` sem tipo: para Action publicada DEPOIS deste SDK ser gerado. */
  executeActionAny(actionId: string, body: ExecuteActionBody<Record<string, unknown>>): Promise<AnyActionExecution> {
    return this.request<AnyActionExecution>("POST", `/v1/desk/actions/${enc(actionId)}/execute`, body);
  }
}

function enc(segment: string): string {
  return encodeURIComponent(segment);
}
