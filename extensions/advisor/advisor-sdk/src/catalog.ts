// Gerado por scripts/gen-catalog.ts a partir de api/openapi-advisor.yaml.
// Não edite à mão.
// Regenere com `bun run gen:catalog` (ou `bun run gen:types`).

import type { components } from "./schema";

type Schemas = components["schemas"];

/** As Functions (leituras) publicadas pelo Advisor. */
export type FunctionId = "advisor.me.get" | "advisor.organization.get" | "advisor.license.get" | "advisor.members.list" | "advisor.invitations.list" | "advisor.overview.get" | "advisor.audit.list" | "advisor.families.list" | "advisor.clients.list" | "advisor.client.get" | "advisor.client.history" | "advisor.client_portfolios.list" | "advisor.client_portfolio.get" | "advisor.client_portfolio.history" | "advisor.client_portfolio.ledger";

/** As Actions (escritas) publicadas pelo Advisor. */
export type ActionId = "advisor.invitation.accept" | "advisor.organization.update" | "advisor.seat.assign" | "advisor.member.update" | "advisor.invitation.create" | "advisor.invitation.revoke" | "advisor.family.create" | "advisor.client.create" | "advisor.client.update" | "advisor.client.delete" | "advisor.client_assignment.set" | "advisor.client_profile.update" | "advisor.client_portfolio.create" | "advisor.client_portfolio.delete" | "advisor.client_portfolio.import" | "advisor.client_portfolio_asset.add" | "advisor.client_portfolio_asset.remove" | "advisor.client_portfolio_transaction.add" | "advisor.client_portfolio_transaction.delete";

/** O INPUT de cada Function, do schema DELA no contrato. */
export interface FunctionInputs {
  "advisor.me.get": Schemas["FunctionInput_advisor_me_get"];
  "advisor.organization.get": Schemas["FunctionInput_advisor_organization_get"];
  "advisor.license.get": Schemas["FunctionInput_advisor_license_get"];
  "advisor.members.list": Schemas["FunctionInput_advisor_members_list"];
  "advisor.invitations.list": Schemas["FunctionInput_advisor_invitations_list"];
  "advisor.overview.get": Schemas["FunctionInput_advisor_overview_get"];
  "advisor.audit.list": Schemas["FunctionInput_advisor_audit_list"];
  "advisor.families.list": Schemas["FunctionInput_advisor_families_list"];
  "advisor.clients.list": Schemas["FunctionInput_advisor_clients_list"];
  "advisor.client.get": Schemas["FunctionInput_advisor_client_get"];
  "advisor.client.history": Schemas["FunctionInput_advisor_client_history"];
  "advisor.client_portfolios.list": Schemas["FunctionInput_advisor_client_portfolios_list"];
  "advisor.client_portfolio.get": Schemas["FunctionInput_advisor_client_portfolio_get"];
  "advisor.client_portfolio.history": Schemas["FunctionInput_advisor_client_portfolio_history"];
  "advisor.client_portfolio.ledger": Schemas["FunctionInput_advisor_client_portfolio_ledger"];
}

/** O RESULTADO de cada Function, do schema DELA no contrato. */
export interface FunctionOutputs {
  "advisor.me.get": Schemas["FunctionOutput_advisor_me_get"];
  "advisor.organization.get": Schemas["FunctionOutput_advisor_organization_get"];
  "advisor.license.get": Schemas["FunctionOutput_advisor_license_get"];
  "advisor.members.list": Schemas["FunctionOutput_advisor_members_list"];
  "advisor.invitations.list": Schemas["FunctionOutput_advisor_invitations_list"];
  "advisor.overview.get": Schemas["FunctionOutput_advisor_overview_get"];
  "advisor.audit.list": Schemas["FunctionOutput_advisor_audit_list"];
  "advisor.families.list": Schemas["FunctionOutput_advisor_families_list"];
  "advisor.clients.list": Schemas["FunctionOutput_advisor_clients_list"];
  "advisor.client.get": Schemas["FunctionOutput_advisor_client_get"];
  "advisor.client.history": Schemas["FunctionOutput_advisor_client_history"];
  "advisor.client_portfolios.list": Schemas["FunctionOutput_advisor_client_portfolios_list"];
  "advisor.client_portfolio.get": Schemas["FunctionOutput_advisor_client_portfolio_get"];
  "advisor.client_portfolio.history": Schemas["FunctionOutput_advisor_client_portfolio_history"];
  "advisor.client_portfolio.ledger": Schemas["FunctionOutput_advisor_client_portfolio_ledger"];
}

/** O INPUT de cada Action, do schema DELA no contrato. */
export interface ActionInputs {
  "advisor.invitation.accept": Schemas["ActionInput_advisor_invitation_accept"];
  "advisor.organization.update": Schemas["ActionInput_advisor_organization_update"];
  "advisor.seat.assign": Schemas["ActionInput_advisor_seat_assign"];
  "advisor.member.update": Schemas["ActionInput_advisor_member_update"];
  "advisor.invitation.create": Schemas["ActionInput_advisor_invitation_create"];
  "advisor.invitation.revoke": Schemas["ActionInput_advisor_invitation_revoke"];
  "advisor.family.create": Schemas["ActionInput_advisor_family_create"];
  "advisor.client.create": Schemas["ActionInput_advisor_client_create"];
  "advisor.client.update": Schemas["ActionInput_advisor_client_update"];
  "advisor.client.delete": Schemas["ActionInput_advisor_client_delete"];
  "advisor.client_assignment.set": Schemas["ActionInput_advisor_client_assignment_set"];
  "advisor.client_profile.update": Schemas["ActionInput_advisor_client_profile_update"];
  "advisor.client_portfolio.create": Schemas["ActionInput_advisor_client_portfolio_create"];
  "advisor.client_portfolio.delete": Schemas["ActionInput_advisor_client_portfolio_delete"];
  "advisor.client_portfolio.import": Schemas["ActionInput_advisor_client_portfolio_import"];
  "advisor.client_portfolio_asset.add": Schemas["ActionInput_advisor_client_portfolio_asset_add"];
  "advisor.client_portfolio_asset.remove": Schemas["ActionInput_advisor_client_portfolio_asset_remove"];
  "advisor.client_portfolio_transaction.add": Schemas["ActionInput_advisor_client_portfolio_transaction_add"];
  "advisor.client_portfolio_transaction.delete": Schemas["ActionInput_advisor_client_portfolio_transaction_delete"];
}

/** O RESULTADO de cada Action, do schema DELA no contrato. */
export interface ActionOutputs {
  "advisor.invitation.accept": Schemas["ActionOutput_advisor_invitation_accept"];
  "advisor.organization.update": Schemas["ActionOutput_advisor_organization_update"];
  "advisor.seat.assign": Schemas["ActionOutput_advisor_seat_assign"];
  "advisor.member.update": Schemas["ActionOutput_advisor_member_update"];
  "advisor.invitation.create": Schemas["ActionOutput_advisor_invitation_create"];
  "advisor.invitation.revoke": Schemas["ActionOutput_advisor_invitation_revoke"];
  "advisor.family.create": Schemas["ActionOutput_advisor_family_create"];
  "advisor.client.create": Schemas["ActionOutput_advisor_client_create"];
  "advisor.client.update": Schemas["ActionOutput_advisor_client_update"];
  "advisor.client.delete": Schemas["ActionOutput_advisor_client_delete"];
  "advisor.client_assignment.set": Schemas["ActionOutput_advisor_client_assignment_set"];
  "advisor.client_profile.update": Schemas["ActionOutput_advisor_client_profile_update"];
  "advisor.client_portfolio.create": Schemas["ActionOutput_advisor_client_portfolio_create"];
  "advisor.client_portfolio.delete": Schemas["ActionOutput_advisor_client_portfolio_delete"];
  "advisor.client_portfolio.import": Schemas["ActionOutput_advisor_client_portfolio_import"];
  "advisor.client_portfolio_asset.add": Schemas["ActionOutput_advisor_client_portfolio_asset_add"];
  "advisor.client_portfolio_asset.remove": Schemas["ActionOutput_advisor_client_portfolio_asset_remove"];
  "advisor.client_portfolio_transaction.add": Schemas["ActionOutput_advisor_client_portfolio_transaction_add"];
  "advisor.client_portfolio_transaction.delete": Schemas["ActionOutput_advisor_client_portfolio_transaction_delete"];
}

/** Id do catálogo OU qualquer string: o contrato cresce e um SDK antigo não pode recusar o novo. */
export type Loose<T extends string> = T | (string & {});

/** O catálogo em runtime, para listar o que existe sem uma chamada de rede. */
export const CATALOG = {
  functions: [{"id":"advisor.me.get","subject":{"mode":"none"},"title":"Identidade do chamador e organizações acessíveis"},{"id":"advisor.organization.get","subject":{"mode":"none"},"title":"Cadastro da organização"},{"id":"advisor.license.get","subject":{"mode":"none"},"title":"Licença e limites vigentes"},{"id":"advisor.members.list","subject":{"mode":"none"},"title":"Assentos da organização"},{"id":"advisor.invitations.list","subject":{"mode":"none"},"title":"Convites da organização"},{"id":"advisor.overview.get","subject":{"mode":"none"},"title":"Visão geral da organização"},{"id":"advisor.audit.list","subject":{"mode":"none"},"title":"Trilha de auditoria"},{"id":"advisor.families.list","subject":{"mode":"none"},"title":"Famílias da organização"},{"id":"advisor.clients.list","subject":{"mode":"none"},"title":"Clientes visíveis ao chamador"},{"id":"advisor.client.get","subject":{"mode":"resource","type":"advisor.client"},"title":"Ficha do cliente"},{"id":"advisor.client.history","subject":{"mode":"resource","type":"advisor.client"},"title":"Evolução e retornos consolidados do cliente"},{"id":"advisor.client_portfolios.list","subject":{"mode":"resource","type":"advisor.client"},"title":"Carteiras de um cliente"},{"id":"advisor.client_portfolio.get","subject":{"mode":"resource","type":"advisor.client_portfolio"},"title":"Posições e valorização da carteira"},{"id":"advisor.client_portfolio.history","subject":{"mode":"resource","type":"advisor.client_portfolio"},"title":"Evolução e retornos da carteira"},{"id":"advisor.client_portfolio.ledger","subject":{"mode":"resource","type":"advisor.client_portfolio"},"title":"Ativos e lançamentos da carteira"}],
  actions: [{"id":"advisor.invitation.accept","confirmation":"none","title":"Aceitar convite de organização"},{"id":"advisor.organization.update","confirmation":"conditional","title":"Atualizar nome e configurações da organização"},{"id":"advisor.seat.assign","confirmation":"conditional","title":"Atribuir assento a um membro da organização"},{"id":"advisor.member.update","confirmation":"conditional","title":"Atualizar papel, nome ou situação de um membro"},{"id":"advisor.invitation.create","confirmation":"conditional","title":"Convidar membro por e-mail"},{"id":"advisor.invitation.revoke","confirmation":"required","title":"Revogar convite pendente"},{"id":"advisor.family.create","confirmation":"conditional","title":"Criar família"},{"id":"advisor.client.create","confirmation":"conditional","title":"Cadastrar cliente"},{"id":"advisor.client.update","confirmation":"conditional","title":"Atualizar cadastro ou situação do cliente"},{"id":"advisor.client.delete","confirmation":"required","title":"Excluir cliente"},{"id":"advisor.client_assignment.set","confirmation":"conditional","title":"Definir assessor responsável pelo cliente"},{"id":"advisor.client_profile.update","confirmation":"conditional","title":"Atualizar objetivos, restrições e contexto do cliente"},{"id":"advisor.client_portfolio.create","confirmation":"conditional","title":"Criar carteira para um cliente"},{"id":"advisor.client_portfolio.delete","confirmation":"required","title":"Remover carteira do cliente"},{"id":"advisor.client_portfolio.import","confirmation":"required","title":"Importar planilha no ledger da carteira"},{"id":"advisor.client_portfolio_asset.add","confirmation":"conditional","title":"Adicionar ativo à carteira"},{"id":"advisor.client_portfolio_asset.remove","confirmation":"required","title":"Remover ativo da carteira"},{"id":"advisor.client_portfolio_transaction.add","confirmation":"required","title":"Lançar transação no ledger do ativo"},{"id":"advisor.client_portfolio_transaction.delete","confirmation":"required","title":"Remover lançamento do ledger"}],
} as const;
