/**
 * Os erros da superfície object-first. Cada um carrega o que o chamador precisa para decidir
 * o próximo passo — a lista de candidatos, os papéis entre os quais escolher, os capítulos
 * que existem — porque "não encontrado" sem o que existe no lugar é a resposta que faz um
 * agente tatear por sete ferramentas.
 */

export interface ObjectCandidateRef {
  id: string;
  kind: string;
  subkind: string | null;
  name: string | null;
}

/** `resolveOne` não achou objeto para o texto. */
export class ObjectNotFoundError extends Error {
  readonly query: string;
  constructor(query: string) {
    super(`Nenhum objeto encontrado para "${query}"`);
    this.name = "ObjectNotFoundError";
    this.query = query;
  }
}

/** `resolveOne` achou mais de um objeto plausível e se recusa a escolher em silêncio. */
export class AmbiguousObjectError extends Error {
  readonly query: string;
  readonly candidates: ObjectCandidateRef[];
  constructor(query: string, candidates: ObjectCandidateRef[]) {
    const lista = candidates.slice(0, 5).map((c) => `${c.id} (${c.kind}${c.subkind ? `/${c.subkind}` : ""}: ${c.name ?? "?"})`);
    super(`"${query}" é ambíguo entre ${candidates.length} objetos: ${lista.join(", ")}. Passe \`kind\`/\`subkind\` ou use \`objects.get(id)\`.`);
    this.name = "AmbiguousObjectError";
    this.query = query;
    this.candidates = candidates;
  }
}

/** O TIPO deste objeto não tem esse capítulo. `available` é o que o mapa publica (com ou sem dado). */
export class AspectUnavailableError extends Error {
  readonly objectId: string;
  readonly kind: string;
  readonly aspect: string;
  readonly available: string[];
  constructor(objectId: string, kind: string, aspect: string, available: string[]) {
    super(`${objectId} (${kind}) não tem o capítulo "${aspect}". Disponíveis: ${available.length ? available.join(", ") : "nenhum"}`);
    this.name = "AspectUnavailableError";
    this.objectId = objectId;
    this.kind = kind;
    this.aspect = aspect;
    this.available = available;
  }
}

/**
 * O capítulo é DE PAPEL e a companhia tem mais de um: "o preço da Petrobras" não tem resposta.
 * Escolha o papel (`paper("PETR4")` ou `{ series: "PN" }`), não some.
 */
export class AmbiguousPaperError extends Error {
  readonly aspect: string;
  readonly tickers: string[];
  constructor(aspect: string, tickers: string[]) {
    super(`"${aspect}" é por papel e esta companhia tem ${tickers.length}: ${tickers.join(", ")}. Escolha um com \`paper(ticker)\` ou \`series\`.`);
    this.name = "AmbiguousPaperError";
    this.aspect = aspect;
    this.tickers = tickers;
  }
}

/** A medida pedida não existe para este objeto (`getObjectHistory` respondeu `unknown_fact`). */
export class UnknownFactError extends Error {
  readonly objectId: string;
  readonly fact: string;
  constructor(objectId: string, fact: string, reason: string | null) {
    super(`${objectId} não publica a medida "${fact}"${reason ? `: ${reason}` : ""}`);
    this.name = "UnknownFactError";
    this.objectId = objectId;
    this.fact = fact;
  }
}

/*
 * Três erros saíram daqui em 04/09/2026, com as rotas especializadas: `TemporalCutUnsupportedError`
 * e `SubjectOverrideError` guardavam recusas que o cliente fazia lendo a rota do capítulo (corte
 * temporal não suportado, troca do sujeito pela chave da URL) e hoje são do servidor, que valida
 * `at` e `input` contra o spec da função; `UnboundAspectError` avisava que o SDK não sabia montar
 * a chamada de um capítulo, e não há mais chamada a montar — a execução é uma rota só.
 */

/** O handle tem um corte (`at`) e o chamador pediu outro no parâmetro temporal — o handle vence, e a divergência é erro. */
export class TemporalConflictError extends Error {
  constructor(
    readonly parameter: string,
    readonly handleAt: string,
    readonly requested: string,
  ) {
    super(`o handle está em ${handleAt} e a chamada pediu \`${parameter}=${requested}\`; use \`at()\` para mudar a data`);
    this.name = "TemporalConflictError";
  }
}

/** `paper(ticker)` pediu um código que ESTA companhia não emitiu — não se resolve outro papel no lugar. */
export class NotIssuedError extends Error {
  constructor(
    readonly issuerId: string,
    readonly ticker: string,
  ) {
    super(`${issuerId} não emitiu o papel ${ticker}`);
    this.name = "NotIssuedError";
  }
}
