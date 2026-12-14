export {
  DataBolsaAdvisor,
  DataBolsaAdvisorError,
  type ActionExecution as AdvisorActionExecution,
  type ActionPreview as AdvisorActionPreview,
  type AdvisorClientOptions,
  type AnyActionExecution as AdvisorAnyActionExecution,
  type AnyFunctionExecution as AdvisorAnyFunctionExecution,
  type ExecuteActionBody as AdvisorExecuteActionBody,
  type ExecuteFunctionBody as AdvisorExecuteFunctionBody,
  type FunctionExecution as AdvisorFunctionExecution,
  type PreviewActionBody as AdvisorPreviewActionBody,
} from "./client";
/** O catálogo gerado do contrato: os ids que o cliente tipa e os schemas de cada um. */
export {
  CATALOG as ADVISOR_CATALOG,
  type ActionId as AdvisorActionId,
  type ActionInputs as AdvisorActionInputs,
  type ActionOutputs as AdvisorActionOutputs,
  type FunctionId as AdvisorFunctionId,
  type FunctionInputs as AdvisorFunctionInputs,
  type FunctionOutputs as AdvisorFunctionOutputs,
  type Loose,
} from "./catalog";
export type { paths as AdvisorPaths } from "./schema";
