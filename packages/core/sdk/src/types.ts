import type { components, operations } from "./schema";
import type { FunctionOutputs } from "./ontology";

/** Corpo JSON da resposta 200 de uma operação do contrato. */
export type Ok<Op extends keyof operations> = operations[Op] extends {
  responses: { 200: { content: { "application/json": infer T } } };
}
  ? T
  : never;

/** Parâmetros de query de uma operação do contrato (sem o `| undefined`). */
export type Query<Op extends keyof operations> = operations[Op] extends {
  parameters: { query?: infer Q };
}
  ? NonNullable<Q>
  : never;

export type Schemas = components["schemas"];

// --- objetos de domínio (schemas do contrato) -----------------------------
export type Lineage = Schemas["Lineage"];
export type IndicatorValue = Schemas["IndicatorValue"];
export type Document = Schemas["Document"];
export type CorporateEvent = Schemas["CorporateEvent"];
export type RegimeSnapshot = Schemas["RegimeSnapshot"];
export type RegimeSignal = Schemas["RegimeSignal"];
export type SearchResult = Schemas["SearchResult"];
export type InsiderMove = Schemas["InsiderMove"];
export type OptionContract = Schemas["OptionContract"];
export type OptionExpiry = Schemas["OptionExpiry"];
export type OptionQuote = Schemas["OptionQuote"];
export type IngestSourceStatus = Schemas["IngestSourceHealth"]["status"];
export type IngestSourceHealth = Schemas["IngestSourceHealth"];
export type IngestRunSummary = Schemas["IngestRunSummary"];
export type FundProfile = Schemas["FundProfile"];
export type FundHolding = Schemas["FundHolding"];
export type InvestorFlow = Schemas["InvestorFlow"];
export type InvestorFlowMonthly = Schemas["InvestorFlowMonthly"];

export type DocumentChunk = Schemas["DocumentChunk"];

// --- respostas (corpo 200 de cada operação) -------------------------------
export type HealthResponse = Ok<"getHealth">;
export type IngestHealthResponse = Ok<"getIngestHealth">;
export type StockIndicatorsResponse = FunctionOutputs["market.indicators.latest"];
export type CorporateEventsResponse = FunctionOutputs["market.corporate_events.list"];

// Fundação: discovery e execução genérica (Functions, capacidades e módulos).
export type FunctionsResponse = Ok<"listFunctions">;
export type FunctionDescriptor = Ok<"getFunction">;
export type FunctionExecution = Ok<"executeFunction">;
export type CapabilitiesResponse = Ok<"listCapabilities">;
export type CapabilityDescriptor = CapabilitiesResponse["data"][number];
/** O spec completo de uma capacidade: Function, Action ou primitiva (`getCapability`). */
export type CapabilityDetail = Ok<"getCapability">;
export type ActionDescriptor = Schemas["ActionDescriptor"];
export type ActionPreview = Schemas["ActionPreview"];
export type ActionExecution = Schemas["ActionExecution"];
export type ModulesResponse = Ok<"listModules">;
export type ModuleDetail = Ok<"getModule">;

// Superfície de objeto — o grafo de identidade.
export type ObjectResolveResponse = Ok<"resolveObject">;
export type ObjectResponse = Ok<"getObject">;
export type ObjectLinksResponse = Ok<"listObjectLinks">;
export type ObjectLinkHistoryResponse = Ok<"getObjectLinkHistory">;
export type ObjectEvidenceResponse = Ok<"getObjectEvidence">;
export type GlobalLinksResponse = Ok<"listGlobalLinks">;
export type ObjectLinkStats = Ok<"getObjectLinkStats">;
export type ObjectCensus = Ok<"getObjectCensus">;
export type ObjectRelationsResponse = Ok<"listObjectRelations">;
export type ObjectIntersectResponse = Ok<"intersectObjects">;
export type ObjectPathResponse = Ok<"traverseObjectPath">;
export type ObjectPathsFoundResponse = Ok<"findObjectPaths">;
export type ObjectFactsResponse = Ok<"getObjectFacts">;
export type ObjectPropertiesResponse = Ok<"getObjectProperties">;
export type ObjectHistoryResponse = Ok<"getObjectHistory">;
export type FactCatalogResponse = Ok<"listFactCatalog">;

export type ObjectRankResponse = Ok<"rankObjects">;
export type ObjectListResponse = Ok<"listObjects">;
export type ObjectTableResult = Ok<"getObjectTable">;
/** A consulta reexecutável que produziu uma tabela — o mesmo `meta.query` da resposta. */
export type ObjectQuery = ObjectTableResult["meta"]["query"];
export type ObjectAggregateResponse = Ok<"aggregateObjects">;
export type ObjectEventsResponse = Ok<"getObjectEvents">;
export type TradingStatusResponse = FunctionOutputs["market.trading_status.list"];
export type DocumentsResponse = FunctionOutputs["documents.company.list"];
export type InsiderResponse = FunctionOutputs["market.insider.history"];
export type BondCurveResponse = FunctionOutputs["bonds.curves.get"];

// --- commodities (futuros da B3: boi, milho, café, etanol, soja, ouro) -------
export type CommodityCurveResponse = FunctionOutputs["commodities.curve.get"];
export type CommoditySettlementsResponse = FunctionOutputs["commodities.settlements.list"];
export type CreditOtcQuotesResponse = FunctionOutputs["credit.otc_quotes.list"];
export type FidcRegulationTerms = FunctionOutputs["credit.regulation.terms"];
export type FidcDelinquencyResponse = FunctionOutputs["credit.fidc_delinquency.distribution"];
export type FidcScrResponse = FunctionOutputs["credit.fidc_scr.distribution"];
export type FidcSectorResponse = FunctionOutputs["credit.fidc_sectors.distribution"];
export type FidcInvestorResponse = FunctionOutputs["credit.fidc_investors.distribution"];
export type FidcPricingResponse = FunctionOutputs["credit.fidc_pricing.distribution"];

// --- crédito: screener de debêntures + look-through de fundos ---------------
export type DebentureScreenerRow = Schemas["DebentureScreenerRow"];
export type DebentureScreenerResponse = FunctionOutputs["credit.debentures.screen"];

// --- crédito: curva de spread observada no secundário de debêntures ----------
export type CreditCurvePoint = Schemas["CreditCurvePoint"];
export type CreditCurveResponse = FunctionOutputs["credit.curve.get"];
export type MacroGearsResponse = FunctionOutputs["macro.gears.get"];
export type CryptoLiveResponse = FunctionOutputs["market.crypto_live.list"];
export type UsFilingsResponse = FunctionOutputs["us.filings.list"];
export type SearchResponse = Ok<"search">;
export type OptionsChainResponse = FunctionOutputs["market.options_chain.get"];
export type OptionExpiriesResponse = FunctionOutputs["market.option_expiries.list"];
export type OptionsQuotesResponse = FunctionOutputs["market.option_quotes.history"];
export type FundHoldingsResponse = FunctionOutputs["funds.holdings.latest"];
/** Quem se mexeu no papel, fundo a fundo, numa competência. */
export type OwnershipMoversResponse = FunctionOutputs["market.ownership_movers.rank"];
export type FundLookThroughResponse = FunctionOutputs["funds.look_through.compose"];
export type InvestorFlowResponse = FunctionOutputs["market.investor_flow.history"];
export type InvestorFlowMonthlyResponse = FunctionOutputs["market.investor_flow.monthly"];
export type MarketEventsResponse = FunctionOutputs["events.ledger.list"];
export type EventThread = FunctionOutputs["events.thread.get"];
export type MarketAnomaliesResponse = FunctionOutputs["events.anomalies.list"];
export type SimilarMarketEventsResponse = FunctionOutputs["events.similarity.search"];
export type MarketEventSearchResponse = FunctionOutputs["events.ledger.search"];

export type DocumentSearchResponse = FunctionOutputs["documents.corpus.search"];
export type DocumentReadResponse = FunctionOutputs["documents.content.read"];
export type DocumentTaxonomy = FunctionOutputs["documents.taxonomy.get"];

/** Corpo JSON da resposta 201 (criação) de uma operação do contrato. */
export type Created<Op extends keyof operations> = operations[Op] extends {
  responses: { 201: { content: { "application/json": infer T } } };
}
  ? T
  : never;







/** Filtros da busca semântica de documentos — `GET /v1/documents/search`. */
export interface SearchDocumentsParams {
  /** Papéis a filtrar; array serializado em CSV pelo HttpClient. */
  tickers?: string[] | string;
  /** Categoria bruta da fonte; descubra valores em getDocumentTaxonomy(). */
  category?: string;
  /** Taxonomia estável do DataBolsa. */
  documentKind?: "material_fact" | "market_communication" | "financial_report" | "shareholder_notice" | "shareholder_meeting" | "periodic_report" | "management_report" | "debt_instrument" | "governing_document" | "offering_document" | "regulation" | "other";
  /** Tipo de entidade que o documento descreve. `issuer` é a companhia
   *  registrada apenas para emitir dívida (não tem ticker); `securitization` é
   *  o certificado CRI/CRA/OTS, identificado pelo ISIN. */
  entityType?: "stock" | "fii" | "fiagro" | "issuer" | "securitization" | "fidc";
  /** CNPJ do emissor (14 dígitos) — chave de entidade para crédito. */
  issuerCnpj?: string;
  /** ISIN, código ANBIMA ou código de instrumento B3 do papel. */
  assetCode?: string;
  /** Família do papel; eixo independente de entityType. */
  assetFamily?: "DEB" | "CRI" | "CRA" | "OTS" | "FIDC" | "FIAGRO";
  /** Ano de referência (AAAA). */
  year?: number;
  /** Corte point-in-time pela data real de protocolo/publicação. */
  filedBefore?: string;
  /** Só documentos protocolados a partir desta data. */
  filedAfter?: string;
  /** Restringe a um protocolo exato; ainda é busca semântica dentro do documento. */
  protocol?: string;
  /** Período de referência exato (AAAA-MM-DD). */
  referenceDate?: string;
  referenceFrom?: string;
  referenceTo?: string;
  /** Subtipo bruto da fonte; descubra em getDocumentTaxonomy(). */
  docType?: string;
  /** Restringe a trechos de tabela (fatos numéricos). */
  tablesOnly?: boolean;
  /** Restringe a emissores financeiros; false restringe aos demais. */
  financialOnly?: boolean;
  /** false omite o contexto concatenado e reduz a resposta. */
  includeContext?: boolean;
  /** Máximo de trechos (1–25, default 8). */
  limit?: number;
}

/** Paginação da leitura determinística de um documento já descoberto. */
export interface ReadDocumentParams {
  /** Conector devolvido em citation.source; recomendado para identidade inequívoca. */
  source?: string;
  /** meta.next_cursor da página anterior. */
  cursor?: string;
  /** Trechos por página (1–50, default 20). */
  limit?: number;
}

/**
 * Agrupamento client-side de `from`/`to` (datas ISO) — não é um schema do
 * contrato; os endpoints os recebem como query params soltos. Único tipo
 * mantido à mão de propósito.
 */
export interface RangeParams {
  from?: string;
  to?: string;
}

// Minerais (USGS Mineral Commodity Summaries): produção e reservas por país.
export type MineralObservationsResponse = FunctionOutputs["minerals.observations.list"];
