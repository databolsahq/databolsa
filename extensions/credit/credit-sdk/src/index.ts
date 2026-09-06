export {
  DataBolsaCredit,
  DataBolsaCreditError,
  type ActionExecution as CreditActionExecution,
  type ActionPreview as CreditActionPreview,
  type AnyActionExecution as CreditAnyActionExecution,
  type AnyFunctionExecution as CreditAnyFunctionExecution,
  type CreditClientOptions,
  type ExecuteActionBody as CreditExecuteActionBody,
  type ExecuteFunctionBody as CreditExecuteFunctionBody,
  type FunctionExecution as CreditFunctionExecution,
  type PreviewActionBody as CreditPreviewActionBody,
} from "./client";
/** O catálogo gerado do contrato: os ids que o cliente tipa e os schemas de cada um. */
export {
  CATALOG as CREDIT_CATALOG,
  type ActionId as CreditActionId,
  type ActionInputs as CreditActionInputs,
  type ActionOutputs as CreditActionOutputs,
  type FunctionId as CreditFunctionId,
  type FunctionInputs as CreditFunctionInputs,
  type FunctionOutputs as CreditFunctionOutputs,
  type Loose,
} from "./catalog";
export type { paths as CreditPaths } from "./schema";
