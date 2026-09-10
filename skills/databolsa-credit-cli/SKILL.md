---
name: databolsa-credit-cli
description: Use the DataBolsa Credit CLI to reach a private-credit desk through its Functions and Actions protocol — organizations, members, watchlists, monitoring grids, alerts, notes, regulation terms, and the audit trail, each called by id. Discover current capabilities from the catalogue, preserve source units, protect desk data, and confirm every write.
license: Apache-2.0
metadata:
  version: "4.3.0"
---

# DataBolsa Credit CLI

Use `@databolsa/credit-cli` as a thin client to the Credit Desk API. Its
OpenAPI contract is separate from market data, Wallet, and Advisor.

The contract is a **protocol**, not a route per resource. Seven operations
carry everything the desk does:

```text
creditListFunctions   creditGetFunction   creditExecuteFunction
creditListActions     creditGetAction     creditPreviewAction   creditExecuteAction
```

Functions are the reads (`credit.notes.list`, `credit.watchlist.board`,
`credit.audit.list`, …). Actions are the writes (`credit.note.create`,
`credit.regulation_term.review`, …). Both are called by id, and the catalogue —
not a fixed inventory in this file — is what tells you which ids exist right
now.

## Credentials and desk

Read credentials from the environment. Never ask the user to paste or print a
key.

```bash
export DATABOLSA_CREDIT_API_KEY="db_live_..."
```

Use the personal member credential only within the organizations and role it
returns. A resource outside that scope answers 404; do not infer whether it
exists or probe another organization.

## Choose a launcher and discover

Use `databolsa-credit` when installed, or `npx --yes @databolsa/credit-cli`
for a one-off invocation outside a DataBolsa source checkout. Inside the source
checkout, npm can shadow the published binary with the local workspace package;
use `bun run cli:credit --` there.

```bash
databolsa-credit --list
databolsa-credit creditListFunctions --json | jq '.data[].id'
databolsa-credit creditGetFunction credit.notes.list --json
databolsa-credit creditListActions --json | jq '.data[] | {id, confirmation}'
```

`creditListFunctions` and `creditListActions` are the catalogue;
`creditGetFunction` and `creditGetAction` return the exact `input_schema`,
subject, units, confirmation rule, and audit event of one capability. Read the
spec before you build a call. Follow
[references/openapi.md](references/openapi.md) for the request shapes.

Do not guess capability ids, copy a fixed inventory, or use another contract as
a fallback.

## Subject and input

Every execution carries a subject and an input:

```json
{ "subject": { "entity_id": "org_abc123" }, "input": { "limit": 20 } }
```

The subject is the desk (`entity_id` = the organization id). Three reads —
`credit.watchlist.items`, `credit.watchlist.board`, `credit.alerts.list` — take
the watchlist id instead; the spec of each says which. Refusals carry
`details.code`: `subject_required`, `subject_not_found`, `invalid_input`,
`scope_missing`.

## Workflow

1. Use `credit.me.get` to discover accessible desks and roles.
2. Confirm the target organization before reading sensitive data.
3. List the catalogue and choose the smallest capability that answers the request.
4. Read its spec before interpreting or writing.
5. Use `--json` for filtering, comparison, or downstream processing.
6. Preserve ids, reference dates, provenance, nulls, units, and audit metadata.
7. Separate returned facts from calculations and interpretation.

Follow contract descriptions exactly: ratios commonly travel as fractions,
while some source fields use percentages. Missing data is `null`, never zero.
Do not silently normalize either convention.

## Privacy and writes

Desk membership, notes, alerts, thresholds, and research context may be
confidential. Retrieve and disclose only what the task needs. Do not place desk
data in public output, logs, source control, or unrelated tools.

Every Action is audited. Before executing one:

1. Read its spec (`creditGetAction <id>`): effects, confirmation, idempotency.
2. Run `creditPreviewAction` to show the effect without applying it.
3. Explain target, effect, visibility, and reversibility.
4. Obtain explicit confirmation immediately before execution.
5. Pass `confirmed: true` only after that, and confirm again if the target or
   payload changes.

Never write to test access. An inactive license returns 402 for writes while
reads remain available; report it instead of retrying another write. Use the
main DataBolsa CLI for public market data. The CLI does not execute trades or
move money.
