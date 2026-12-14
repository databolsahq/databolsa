// Gerado por scripts/gen-catalog.ts a partir de api/openapi-credit.yaml.
// Não edite à mão.
// Regenere com `bun run gen:catalog` (ou `bun run gen:types`).

import type { components } from "./schema";

type Schemas = components["schemas"];

/** As Functions (leituras) publicadas pela mesa de crédito. */
export type FunctionId = "credit.me.get" | "credit.organization.get" | "credit.license.get" | "credit.members.list" | "credit.invitations.list" | "credit.audit.list" | "credit.watchlists.list" | "credit.watchlist.items" | "credit.watchlist.board" | "credit.grid.get" | "credit.alerts.list" | "credit.alert.history" | "credit.alert_rules.list" | "credit.notes.list" | "credit.regulation_terms.list" | "credit.regulation_terms.queue";

/** As Actions (escritas) publicadas pela mesa de crédito. */
export type ActionId = "credit.invitation.accept" | "credit.organization.update" | "credit.member.assign" | "credit.member.update" | "credit.invitation.create" | "credit.invitation.revoke" | "credit.watchlist.create" | "credit.watchlist.delete" | "credit.watchlist_item.add" | "credit.watchlist_item.remove" | "credit.grid.set" | "credit.alert.acknowledge" | "credit.alert_rule.upsert" | "credit.alert_rule.delete" | "credit.note.create" | "credit.note.delete" | "credit.regulation_term.propose" | "credit.regulation_term.review";

/** O INPUT de cada Function, do schema DELA no contrato. */
export interface FunctionInputs {
  "credit.me.get": Schemas["FunctionInput_credit_me_get"];
  "credit.organization.get": Schemas["FunctionInput_credit_organization_get"];
  "credit.license.get": Schemas["FunctionInput_credit_license_get"];
  "credit.members.list": Schemas["FunctionInput_credit_members_list"];
  "credit.invitations.list": Schemas["FunctionInput_credit_invitations_list"];
  "credit.audit.list": Schemas["FunctionInput_credit_audit_list"];
  "credit.watchlists.list": Schemas["FunctionInput_credit_watchlists_list"];
  "credit.watchlist.items": Schemas["FunctionInput_credit_watchlist_items"];
  "credit.watchlist.board": Schemas["FunctionInput_credit_watchlist_board"];
  "credit.grid.get": Schemas["FunctionInput_credit_grid_get"];
  "credit.alerts.list": Schemas["FunctionInput_credit_alerts_list"];
  "credit.alert.history": Schemas["FunctionInput_credit_alert_history"];
  "credit.alert_rules.list": Schemas["FunctionInput_credit_alert_rules_list"];
  "credit.notes.list": Schemas["FunctionInput_credit_notes_list"];
  "credit.regulation_terms.list": Schemas["FunctionInput_credit_regulation_terms_list"];
  "credit.regulation_terms.queue": Schemas["FunctionInput_credit_regulation_terms_queue"];
}

/** O RESULTADO de cada Function, do schema DELA no contrato. */
export interface FunctionOutputs {
  "credit.me.get": Schemas["FunctionOutput_credit_me_get"];
  "credit.organization.get": Schemas["FunctionOutput_credit_organization_get"];
  "credit.license.get": Schemas["FunctionOutput_credit_license_get"];
  "credit.members.list": Schemas["FunctionOutput_credit_members_list"];
  "credit.invitations.list": Schemas["FunctionOutput_credit_invitations_list"];
  "credit.audit.list": Schemas["FunctionOutput_credit_audit_list"];
  "credit.watchlists.list": Schemas["FunctionOutput_credit_watchlists_list"];
  "credit.watchlist.items": Schemas["FunctionOutput_credit_watchlist_items"];
  "credit.watchlist.board": Schemas["FunctionOutput_credit_watchlist_board"];
  "credit.grid.get": Schemas["FunctionOutput_credit_grid_get"];
  "credit.alerts.list": Schemas["FunctionOutput_credit_alerts_list"];
  "credit.alert.history": Schemas["FunctionOutput_credit_alert_history"];
  "credit.alert_rules.list": Schemas["FunctionOutput_credit_alert_rules_list"];
  "credit.notes.list": Schemas["FunctionOutput_credit_notes_list"];
  "credit.regulation_terms.list": Schemas["FunctionOutput_credit_regulation_terms_list"];
  "credit.regulation_terms.queue": Schemas["FunctionOutput_credit_regulation_terms_queue"];
}

/** O INPUT de cada Action, do schema DELA no contrato. */
export interface ActionInputs {
  "credit.invitation.accept": Schemas["ActionInput_credit_invitation_accept"];
  "credit.organization.update": Schemas["ActionInput_credit_organization_update"];
  "credit.member.assign": Schemas["ActionInput_credit_member_assign"];
  "credit.member.update": Schemas["ActionInput_credit_member_update"];
  "credit.invitation.create": Schemas["ActionInput_credit_invitation_create"];
  "credit.invitation.revoke": Schemas["ActionInput_credit_invitation_revoke"];
  "credit.watchlist.create": Schemas["ActionInput_credit_watchlist_create"];
  "credit.watchlist.delete": Schemas["ActionInput_credit_watchlist_delete"];
  "credit.watchlist_item.add": Schemas["ActionInput_credit_watchlist_item_add"];
  "credit.watchlist_item.remove": Schemas["ActionInput_credit_watchlist_item_remove"];
  "credit.grid.set": Schemas["ActionInput_credit_grid_set"];
  "credit.alert.acknowledge": Schemas["ActionInput_credit_alert_acknowledge"];
  "credit.alert_rule.upsert": Schemas["ActionInput_credit_alert_rule_upsert"];
  "credit.alert_rule.delete": Schemas["ActionInput_credit_alert_rule_delete"];
  "credit.note.create": Schemas["ActionInput_credit_note_create"];
  "credit.note.delete": Schemas["ActionInput_credit_note_delete"];
  "credit.regulation_term.propose": Schemas["ActionInput_credit_regulation_term_propose"];
  "credit.regulation_term.review": Schemas["ActionInput_credit_regulation_term_review"];
}

/** O RESULTADO de cada Action, do schema DELA no contrato. */
export interface ActionOutputs {
  "credit.invitation.accept": Schemas["ActionOutput_credit_invitation_accept"];
  "credit.organization.update": Schemas["ActionOutput_credit_organization_update"];
  "credit.member.assign": Schemas["ActionOutput_credit_member_assign"];
  "credit.member.update": Schemas["ActionOutput_credit_member_update"];
  "credit.invitation.create": Schemas["ActionOutput_credit_invitation_create"];
  "credit.invitation.revoke": Schemas["ActionOutput_credit_invitation_revoke"];
  "credit.watchlist.create": Schemas["ActionOutput_credit_watchlist_create"];
  "credit.watchlist.delete": Schemas["ActionOutput_credit_watchlist_delete"];
  "credit.watchlist_item.add": Schemas["ActionOutput_credit_watchlist_item_add"];
  "credit.watchlist_item.remove": Schemas["ActionOutput_credit_watchlist_item_remove"];
  "credit.grid.set": Schemas["ActionOutput_credit_grid_set"];
  "credit.alert.acknowledge": Schemas["ActionOutput_credit_alert_acknowledge"];
  "credit.alert_rule.upsert": Schemas["ActionOutput_credit_alert_rule_upsert"];
  "credit.alert_rule.delete": Schemas["ActionOutput_credit_alert_rule_delete"];
  "credit.note.create": Schemas["ActionOutput_credit_note_create"];
  "credit.note.delete": Schemas["ActionOutput_credit_note_delete"];
  "credit.regulation_term.propose": Schemas["ActionOutput_credit_regulation_term_propose"];
  "credit.regulation_term.review": Schemas["ActionOutput_credit_regulation_term_review"];
}

/** Id do catálogo OU qualquer string: o contrato cresce e um SDK antigo não pode recusar o novo. */
export type Loose<T extends string> = T | (string & {});

/** O catálogo em runtime, para listar o que existe sem uma chamada de rede. */
export const CATALOG = {
  functions: [{"id":"credit.me.get","subject":{"mode":"none"},"title":"Identidade do chamador na mesa"},{"id":"credit.organization.get","subject":{"mode":"resource","type":"credit.organization"},"title":"Perfil da mesa"},{"id":"credit.license.get","subject":{"mode":"resource","type":"credit.organization"},"title":"Licença da mesa"},{"id":"credit.members.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Assentos da mesa"},{"id":"credit.invitations.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Convites da mesa"},{"id":"credit.audit.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Trilha de auditoria da mesa"},{"id":"credit.watchlists.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Watchlists da mesa"},{"id":"credit.watchlist.items","subject":{"mode":"resource","type":"credit.watchlist"},"title":"Posições acompanhadas na watchlist"},{"id":"credit.watchlist.board","subject":{"mode":"resource","type":"credit.watchlist"},"title":"Quadro da watchlist com os números do informe"},{"id":"credit.grid.get","subject":{"mode":"resource","type":"credit.organization"},"title":"Colunas da grade e catálogo de métricas"},{"id":"credit.alerts.list","subject":{"mode":"resource","type":"credit.watchlist"},"title":"Alertas da watchlist na competência mais recente"},{"id":"credit.alert.history","subject":{"mode":"resource","type":"credit.organization"},"title":"Ledger de alertas já observados"},{"id":"credit.alert_rules.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Regras de alerta da mesa"},{"id":"credit.notes.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Notas da mesa"},{"id":"credit.regulation_terms.list","subject":{"mode":"resource","type":"credit.organization"},"title":"Limiares do regulamento de uma classe"},{"id":"credit.regulation_terms.queue","subject":{"mode":"resource","type":"credit.organization"},"title":"Fila de limiares da mesa inteira"}],
  actions: [{"id":"credit.invitation.accept","confirmation":"none","title":"Aceitar convite de mesa"},{"id":"credit.organization.update","confirmation":"conditional","title":"Atualizar a mesa"},{"id":"credit.member.assign","confirmation":"conditional","title":"Atribuir assento na mesa"},{"id":"credit.member.update","confirmation":"conditional","title":"Alterar papel ou situação de um assento"},{"id":"credit.invitation.create","confirmation":"conditional","title":"Convidar alguém para a mesa"},{"id":"credit.invitation.revoke","confirmation":"required","title":"Revogar convite pendente"},{"id":"credit.watchlist.create","confirmation":"conditional","title":"Criar watchlist"},{"id":"credit.watchlist.delete","confirmation":"required","title":"Remover watchlist"},{"id":"credit.watchlist_item.add","confirmation":"conditional","title":"Incluir posições na watchlist"},{"id":"credit.watchlist_item.remove","confirmation":"required","title":"Remover posição da watchlist"},{"id":"credit.grid.set","confirmation":"conditional","title":"Definir as colunas da grade"},{"id":"credit.alert.acknowledge","confirmation":"none","title":"Dar baixa ou silenciar um alerta"},{"id":"credit.alert_rule.upsert","confirmation":"conditional","title":"Criar ou atualizar uma regra de alerta"},{"id":"credit.alert_rule.delete","confirmation":"required","title":"Remover regra de alerta"},{"id":"credit.note.create","confirmation":"conditional","title":"Escrever nota sobre uma classe ou cedente"},{"id":"credit.note.delete","confirmation":"required","title":"Remover nota"},{"id":"credit.regulation_term.propose","confirmation":"conditional","title":"Propor um limiar do regulamento"},{"id":"credit.regulation_term.review","confirmation":"conditional","title":"Confirmar ou rejeitar um limiar proposto"}],
} as const;
