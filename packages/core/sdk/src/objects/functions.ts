/**
 * A FAÇADE DE FUNCTIONS — `db.functions`: descobrir, descrever e executar, tipado pelo catálogo
 * do contrato.
 *
 *   const perfil = await db.functions.execute("funds.profile.get", { subject: { resolve: "HGLG11" } });
 *   const specs  = await db.functions.list({ query: "carteira do fundo" });
 *
 * Input e resultado são os schemas DA FUNCTION (`FunctionInputs`/`FunctionOutputs`, gerados de
 * `api/functions.json`), não os da rota especializada que a serve hoje: quando a rota sair, a
 * assinatura não muda. `executeAny` é a saída para uma Function publicada depois deste SDK.
 *
 * A façade de capacidades (`db.capabilities`) e a de módulos (`db.modules`) moram aqui pelo
 * mesmo motivo: são a mesma superfície de descoberta, e quem procura uma delas procura as três.
 */
import type { DataBolsaClient } from "../client";
import type { AnyFunctionId, FunctionInputs, FunctionOutputs, Loose } from "../ontology";
import type {
  ActionDescriptor,
  ActionExecution,
  ActionPreview,
  CapabilitiesResponse,
  CapabilityDescriptor,
  CapabilityDetail,
  FunctionDescriptor,
  FunctionExecution,
  FunctionsResponse,
  ModuleDetail,
  ModulesResponse,
} from "../types";

/** O sujeito de uma execução: o id publicado, ou o texto que o grafo resolve. */
export interface FunctionSubjectRef {
  entity_id?: string;
  /** Ticker, CNPJ, ISIN, código ou nome — resolvido pelo grafo, com os candidatos na recusa. */
  resolve?: string;
  kind?: string;
  subkind?: string;
}

export interface ExecuteOpts<I> {
  /** Obrigatório nas Functions com sujeito; ausente nas globais. */
  subject?: FunctionSubjectRef;
  input?: I;
  /** Corte temporal ISO; recusado quando a Function só responde o vigente. */
  at?: string;
  /** Papel escolhido quando o grão é por papel e o sujeito tem vários. */
  series?: string;
}

/** O resultado tipado de uma Function: o envelope da execução com o `result` dela. */
export type Execution<F extends AnyFunctionId> = Omit<FunctionExecution, "result"> & { result: FunctionOutputs[F] };

export interface FunctionListParams {
  /** Texto livre sobre id, título, descrição e critério de uso. */
  query?: string;
  domain?: string;
  /** Só as que aceitam este tipo de objeto como sujeito. */
  subject_kind?: string;
  subject_mode?: "object" | "resource" | "none";
  limit?: number;
}

export class Functions {
  constructor(private readonly db: DataBolsaClient) {}

  /** Os descritores curtos das Functions, ranqueados pela consulta. */
  async list(params: FunctionListParams = {}): Promise<CapabilityDescriptor[]> {
    const r = await this.db.listFunctions(params);
    return r.data;
  }

  /** O spec completo de uma Function, com `input_schema` e `output_schema`. */
  describe(id: Loose<AnyFunctionId>): Promise<FunctionDescriptor> {
    return this.db.getFunction(id);
  }

  /** Executa uma Function do catálogo, com input e resultado tipados. */
  async execute<F extends AnyFunctionId>(id: F, opts: ExecuteOpts<FunctionInputs[F]> = {}): Promise<Execution<F>> {
    return (await this.db.executeFunction(id, opts as never)) as Execution<F>;
  }

  /** `execute` sem tipo: para Function publicada DEPOIS deste SDK ser gerado. */
  executeAny(id: string, opts: ExecuteOpts<Record<string, unknown>> = {}): Promise<FunctionExecution> {
    return this.db.executeFunction(id, opts as never);
  }
}

export interface CapabilitySearchParams {
  query?: string;
  type?: "primitive" | "function" | "action" | "system";
  module?: string;
  subject_kind?: string;
  limit?: number;
}

/**
 * A busca única sobre o que a credencial alcança — primitivas e Functions do core, Functions e
 * Actions dos módulos instalados — e o spec de qualquer uma pelo id.
 */
export class Capabilities {
  constructor(private readonly db: DataBolsaClient) {}

  async discover(params: CapabilitySearchParams = {}): Promise<CapabilityDescriptor[]> {
    const r: CapabilitiesResponse = await this.db.listCapabilities(params);
    return r.data;
  }

  /** O spec completo (Function, Action ou primitiva), com `example` quando há. */
  describe(id: string): Promise<CapabilityDetail> {
    return this.db.getCapability(id);
  }
}

export interface ActionExecuteOpts {
  input?: Record<string, unknown>;
  /** `true` só depois de a pessoa ver a prévia e concordar. */
  confirmed?: boolean;
  /** Chave única deste pedido (8–128 caracteres): a mesma chave repete a primeira resposta. */
  idempotency_key?: string;
}

/**
 * As ACTIONS dos módulos instalados, pelo id qualificado — pela PORTA ÚNICA
 * (`/v1/actions/{id}…`), como as Functions. O id diz qual módulo executa; o cliente não aprende
 * o prefixo de cada extensão nem resolve o descritor antes de escrever.
 *
 *   const previa = await db.actions.preview("wallet.portfolio.create", { name: "Longo prazo" });
 *   const feita = await db.actions.execute("wallet.portfolio.create", { input: { name: "Longo prazo" }, confirmed: true });
 */
export class Actions {
  constructor(private readonly db: DataBolsaClient) {}

  /** Os descritores curtos das Actions alcançáveis; `module` recorta a uma extensão. */
  async list(params: { query?: string; module?: string; limit?: number } = {}): Promise<CapabilityDescriptor[]> {
    const r: CapabilitiesResponse = await this.db.listCapabilities({ ...params, type: "action" });
    return r.data;
  }

  /** O spec: `input_schema`, confirmação, idempotência, efeitos. */
  describe(id: string): Promise<ActionDescriptor> {
    return this.db.getAction(id);
  }

  /** O efeito que `execute` teria, sem executar. */
  preview(id: string, input: Record<string, unknown> = {}): Promise<ActionPreview> {
    return this.db.previewAction(id, { input });
  }

  /** Executa a escrita; a recusa `confirmation_required` traz a prévia em `details`. */
  execute(id: string, opts: ActionExecuteOpts = {}): Promise<ActionExecution> {
    return this.db.executeAction(id, {
      input: opts.input ?? {},
      ...(opts.confirmed !== undefined ? { confirmed: opts.confirmed } : {}),
      ...(opts.idempotency_key ? { idempotency_key: opts.idempotency_key } : {}),
    });
  }
}

/** Os módulos: o core e as extensões, com o estado de instalação no workspace da credencial. */
export class Modules {
  constructor(private readonly db: DataBolsaClient) {}

  async list(): Promise<ModulesResponse["data"]> {
    const r = await this.db.listModules();
    return r.data;
  }

  get(id: string): Promise<ModuleDetail> {
    return this.db.getModule(id);
  }
}

export type { FunctionsResponse };
