export {
  DataBolsaWallet,
  DataBolsaWalletError,
  type ActionExecution as WalletActionExecution,
  type ActionPreview as WalletActionPreview,
  type AnyActionExecution as WalletAnyActionExecution,
  type AnyFunctionExecution as WalletAnyFunctionExecution,
  type ExecuteActionBody as WalletExecuteActionBody,
  type ExecuteFunctionBody as WalletExecuteFunctionBody,
  type FetchLike,
  type FunctionExecution as WalletFunctionExecution,
  type PreviewActionBody as WalletPreviewActionBody,
  type WalletClientOptions,
} from "./client";
/** O catálogo gerado do contrato: os ids que o cliente tipa e os schemas de cada um. */
export {
  CATALOG as WALLET_CATALOG,
  type ActionId as WalletActionId,
  type ActionInputs as WalletActionInputs,
  type ActionOutputs as WalletActionOutputs,
  type FunctionId as WalletFunctionId,
  type FunctionInputs as WalletFunctionInputs,
  type FunctionOutputs as WalletFunctionOutputs,
  type Loose,
} from "./catalog";
export type { paths as WalletPaths } from "./schema";
import { DataBolsaWallet, type FetchLike } from "./client";

/**
 * Plugin para `db.use(wallet())` de `@databolsa/sdk`: o cliente da Wallet sobre a origem e a
 * credencial do cliente core. Sem dependência entre os pacotes — o contrato é estrutural
 * (`{ baseUrl, fetch }`).
 */
export function wallet() {
  return (ctx: { baseUrl: string; fetch: FetchLike }): DataBolsaWallet => new DataBolsaWallet({ baseUrl: ctx.baseUrl, fetch: ctx.fetch });
}
