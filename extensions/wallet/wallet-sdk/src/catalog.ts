// Gerado por scripts/gen-catalog.ts a partir de api/openapi-wallet.yaml.
// Não edite à mão.
// Regenere com `bun run gen:catalog` (ou `bun run gen:types`).

import type { components } from "./schema";

type Schemas = components["schemas"];

/** As Functions (leituras) publicadas pela Wallet. */
export type FunctionId = "wallet.session.get" | "wallet.portfolios.list" | "wallet.portfolio.get" | "wallet.portfolio.history" | "wallet.portfolio.xray" | "wallet.portfolio.costs" | "wallet.portfolio.entitlements" | "wallet.portfolio.look_through" | "wallet.portfolio.factor_exposure" | "wallet.portfolio.transactions" | "wallet.portfolio.imports" | "wallet.portfolio.import_rows" | "wallet.import_template.get" | "wallet.consolidated.get" | "wallet.consolidated.history" | "wallet.suitability.get";

/** As Actions (escritas) publicadas pela Wallet. */
export type ActionId = "wallet.suitability.update" | "wallet.portfolio.create" | "wallet.portfolio.update" | "wallet.portfolio.delete" | "wallet.asset.add" | "wallet.asset.remove" | "wallet.asset.update" | "wallet.transaction.create" | "wallet.transaction.update" | "wallet.transaction.delete" | "wallet.import.create" | "wallet.position.reconcile" | "wallet.position.balance_reconcile";

/** O INPUT de cada Function, do schema DELA no contrato. */
export interface FunctionInputs {
  "wallet.session.get": Schemas["FunctionInput_wallet_session_get"];
  "wallet.portfolios.list": Schemas["FunctionInput_wallet_portfolios_list"];
  "wallet.portfolio.get": Schemas["FunctionInput_wallet_portfolio_get"];
  "wallet.portfolio.history": Schemas["FunctionInput_wallet_portfolio_history"];
  "wallet.portfolio.xray": Schemas["FunctionInput_wallet_portfolio_xray"];
  "wallet.portfolio.costs": Schemas["FunctionInput_wallet_portfolio_costs"];
  "wallet.portfolio.entitlements": Schemas["FunctionInput_wallet_portfolio_entitlements"];
  "wallet.portfolio.look_through": Schemas["FunctionInput_wallet_portfolio_look_through"];
  "wallet.portfolio.factor_exposure": Schemas["FunctionInput_wallet_portfolio_factor_exposure"];
  "wallet.portfolio.transactions": Schemas["FunctionInput_wallet_portfolio_transactions"];
  "wallet.portfolio.imports": Schemas["FunctionInput_wallet_portfolio_imports"];
  "wallet.portfolio.import_rows": Schemas["FunctionInput_wallet_portfolio_import_rows"];
  "wallet.import_template.get": Schemas["FunctionInput_wallet_import_template_get"];
  "wallet.consolidated.get": Schemas["FunctionInput_wallet_consolidated_get"];
  "wallet.consolidated.history": Schemas["FunctionInput_wallet_consolidated_history"];
  "wallet.suitability.get": Schemas["FunctionInput_wallet_suitability_get"];
}

/** O RESULTADO de cada Function, do schema DELA no contrato. */
export interface FunctionOutputs {
  "wallet.session.get": Schemas["FunctionOutput_wallet_session_get"];
  "wallet.portfolios.list": Schemas["FunctionOutput_wallet_portfolios_list"];
  "wallet.portfolio.get": Schemas["FunctionOutput_wallet_portfolio_get"];
  "wallet.portfolio.history": Schemas["FunctionOutput_wallet_portfolio_history"];
  "wallet.portfolio.xray": Schemas["FunctionOutput_wallet_portfolio_xray"];
  "wallet.portfolio.costs": Schemas["FunctionOutput_wallet_portfolio_costs"];
  "wallet.portfolio.entitlements": Schemas["FunctionOutput_wallet_portfolio_entitlements"];
  "wallet.portfolio.look_through": Schemas["FunctionOutput_wallet_portfolio_look_through"];
  "wallet.portfolio.factor_exposure": Schemas["FunctionOutput_wallet_portfolio_factor_exposure"];
  "wallet.portfolio.transactions": Schemas["FunctionOutput_wallet_portfolio_transactions"];
  "wallet.portfolio.imports": Schemas["FunctionOutput_wallet_portfolio_imports"];
  "wallet.portfolio.import_rows": Schemas["FunctionOutput_wallet_portfolio_import_rows"];
  "wallet.import_template.get": Schemas["FunctionOutput_wallet_import_template_get"];
  "wallet.consolidated.get": Schemas["FunctionOutput_wallet_consolidated_get"];
  "wallet.consolidated.history": Schemas["FunctionOutput_wallet_consolidated_history"];
  "wallet.suitability.get": Schemas["FunctionOutput_wallet_suitability_get"];
}

/** O INPUT de cada Action, do schema DELA no contrato. */
export interface ActionInputs {
  "wallet.suitability.update": Schemas["ActionInput_wallet_suitability_update"];
  "wallet.portfolio.create": Schemas["ActionInput_wallet_portfolio_create"];
  "wallet.portfolio.update": Schemas["ActionInput_wallet_portfolio_update"];
  "wallet.portfolio.delete": Schemas["ActionInput_wallet_portfolio_delete"];
  "wallet.asset.add": Schemas["ActionInput_wallet_asset_add"];
  "wallet.asset.remove": Schemas["ActionInput_wallet_asset_remove"];
  "wallet.asset.update": Schemas["ActionInput_wallet_asset_update"];
  "wallet.transaction.create": Schemas["ActionInput_wallet_transaction_create"];
  "wallet.transaction.update": Schemas["ActionInput_wallet_transaction_update"];
  "wallet.transaction.delete": Schemas["ActionInput_wallet_transaction_delete"];
  "wallet.import.create": Schemas["ActionInput_wallet_import_create"];
  "wallet.position.reconcile": Schemas["ActionInput_wallet_position_reconcile"];
  "wallet.position.balance_reconcile": Schemas["ActionInput_wallet_position_balance_reconcile"];
}

/** O RESULTADO de cada Action, do schema DELA no contrato. */
export interface ActionOutputs {
  "wallet.suitability.update": Schemas["ActionOutput_wallet_suitability_update"];
  "wallet.portfolio.create": Schemas["ActionOutput_wallet_portfolio_create"];
  "wallet.portfolio.update": Schemas["ActionOutput_wallet_portfolio_update"];
  "wallet.portfolio.delete": Schemas["ActionOutput_wallet_portfolio_delete"];
  "wallet.asset.add": Schemas["ActionOutput_wallet_asset_add"];
  "wallet.asset.remove": Schemas["ActionOutput_wallet_asset_remove"];
  "wallet.asset.update": Schemas["ActionOutput_wallet_asset_update"];
  "wallet.transaction.create": Schemas["ActionOutput_wallet_transaction_create"];
  "wallet.transaction.update": Schemas["ActionOutput_wallet_transaction_update"];
  "wallet.transaction.delete": Schemas["ActionOutput_wallet_transaction_delete"];
  "wallet.import.create": Schemas["ActionOutput_wallet_import_create"];
  "wallet.position.reconcile": Schemas["ActionOutput_wallet_position_reconcile"];
  "wallet.position.balance_reconcile": Schemas["ActionOutput_wallet_position_balance_reconcile"];
}

/** Id do catálogo OU qualquer string: o contrato cresce e um SDK antigo não pode recusar o novo. */
export type Loose<T extends string> = T | (string & {});

/** O catálogo em runtime, para listar o que existe sem uma chamada de rede. */
export const CATALOG = {
  functions: [{"id":"wallet.session.get","subject":{"mode":"none"},"title":"Workspace da credencial"},{"id":"wallet.portfolios.list","subject":{"mode":"none"},"title":"Carteiras do workspace"},{"id":"wallet.portfolio.get","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Detalhe da carteira"},{"id":"wallet.portfolio.history","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Histórico mensal da carteira"},{"id":"wallet.portfolio.xray","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Raio-X de concentração"},{"id":"wallet.portfolio.costs","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Raio-X de custos recorrentes"},{"id":"wallet.portfolio.entitlements","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Proventos a que a carteira teve direito"},{"id":"wallet.portfolio.look_through","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Exposição efetiva"},{"id":"wallet.portfolio.factor_exposure","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Exposição a fatores de risco da carteira"},{"id":"wallet.portfolio.transactions","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Ledger de um ativo"},{"id":"wallet.portfolio.imports","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Imports da carteira"},{"id":"wallet.portfolio.import_rows","subject":{"mode":"resource","type":"wallet.portfolio"},"title":"Linhas de um import"},{"id":"wallet.import_template.get","subject":{"mode":"none"},"title":"Template de importação manual"},{"id":"wallet.consolidated.get","subject":{"mode":"none"},"title":"Patrimônio consolidado"},{"id":"wallet.consolidated.history","subject":{"mode":"none"},"title":"Histórico mensal consolidado"},{"id":"wallet.suitability.get","subject":{"mode":"none"},"title":"Perfil de investidor"}],
  actions: [{"id":"wallet.suitability.update","confirmation":"conditional","title":"Definir perfil de investidor"},{"id":"wallet.portfolio.create","confirmation":"conditional","title":"Criar carteira"},{"id":"wallet.portfolio.update","confirmation":"conditional","title":"Editar carteira"},{"id":"wallet.portfolio.delete","confirmation":"required","title":"Apagar carteira"},{"id":"wallet.asset.add","confirmation":"conditional","title":"Adicionar ativo à carteira"},{"id":"wallet.asset.remove","confirmation":"required","title":"Remover ativo da carteira"},{"id":"wallet.asset.update","confirmation":"conditional","title":"Definir a taxa contratada do ativo"},{"id":"wallet.transaction.create","confirmation":"required","title":"Lançar transação"},{"id":"wallet.transaction.update","confirmation":"required","title":"Editar transação"},{"id":"wallet.transaction.delete","confirmation":"required","title":"Apagar transação"},{"id":"wallet.import.create","confirmation":"required","title":"Importar planilha para a carteira"},{"id":"wallet.position.reconcile","confirmation":"required","title":"Reconciliar posição à quantidade declarada"},{"id":"wallet.position.balance_reconcile","confirmation":"required","title":"Reconciliar posição ao saldo do extrato"}],
} as const;
