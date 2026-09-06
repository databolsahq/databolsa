---
name: databolsa-wallet-cli
description: Use the DataBolsa Wallet CLI to read or manage personal and organization portfolios, transactions, imports, reconciliation, costs, history, x-ray, and suitability. Reads are Functions and writes are Actions, both discovered from the module catalogue; protect financial data and confirm every write.
license: Apache-2.0
metadata:
  version: "4.2.0"
---

# DataBolsa Wallet CLI

Use `@databolsa/wallet-cli` as a thin client to the Wallet API. Treat portfolio
output as private financial data and evidence, not advice.

The contract is the module **protocol**: seven CLI operations that reach
everything the Wallet does. Reads are **Functions** (`wallet.portfolio.get`,
`wallet.consolidated.get`, `wallet.suitability.get`, …) and writes are
**Actions** (`wallet.portfolio.create`, `wallet.transaction.create`, …). You
discover them from the catalogue and run them by id — a portfolio is a
`subject`, never a path segment.

## Credentials and workspace

Read credentials from the environment. Never ask the user to paste or print a
key.

```bash
export DATABOLSA_API_KEY="db_live_..."
```

The credential or OAuth connection determines exactly one workspace. Do not
set a header or environment variable to make the same credential roam across
workspaces. To use another personal or organization workspace, issue a credential
for it or reconnect OAuth. If the bound workspace is inaccessible, report the
error; never retry against another workspace.

## Choose a launcher

Use the installed binary when available:

```bash
databolsa-wallet --list
```

For a one-off invocation outside a DataBolsa source checkout:

```bash
npx --yes @databolsa/wallet-cli --list
```

Inside a DataBolsa source checkout, npm can resolve the local workspace package
without exposing its unbuilt binary. Use the repository script instead:

```bash
bun run cli:wallet -- --list
bun run cli:wallet -- walletListFunctions --json
```

## Discover before you call

`--list` shows the seven protocol operations. The capabilities live one level
in, in the module catalogue:

```bash
databolsa-wallet walletListFunctions --json | jq '.data[] | {id, title, criterio, subject}'
databolsa-wallet walletListActions   --json | jq '.data[] | {id, title, confirmation, effects}'
```

Read the schemas of the one you picked before calling it:

```bash
databolsa-wallet walletGetFunction wallet.portfolio.get --json | jq '{subject, input_schema, output_schema}'
```

Then execute. A Function addressed to one portfolio takes it as `subject`
(`entity_id`, or `resolve` with the exact portfolio name):

```bash
databolsa-wallet walletExecuteFunction wallet.portfolios.list --json
databolsa-wallet walletExecuteFunction wallet.portfolio.get --json '{"subject":{"entity_id":"<id>"}}'
databolsa-wallet walletExecuteFunction wallet.consolidated.get --json
```

Never guess an id, an input field, or a subject. If a name matches more than one
portfolio the call refuses with `subject_ambiguous` — ask which one, do not pick.
For an exact body, field, enum, unit, or error, follow
[references/openapi.md](references/openapi.md).

`databolsa wallet <operation>` is a convenience alias for the same contract.
Prefer the standalone package in scripts. Do not infer that other extensions
are main-CLI subcommands.

Discovery does not prove Wallet access. List and help can work while a real call
returns:

- `404 wallet_not_installed` when Wallet is unavailable;
- `403 wallet_suspended` for writes while suspended; reads remain available;
- `403 wallet_scope_missing` or `wallet_resource_forbidden` without access.

Report the error without probing another workspace or claiming the resource
does not exist.

## Workflow

1. Confirm personal or organization workspace.
2. List the Functions and pick the smallest one that answers the request; read
   its `criterio` when two look close.
3. Inspect its `input_schema` and `subject`; do not guess flags or bodies.
4. Use `--json` for filtering, comparison, or downstream processing.
5. Preserve ids, identity, dates, currencies, units, nulls, valuation method,
   and quality flags.
6. Separate returned facts from calculations and interpretation.

Positions are computed from the transaction ledger. Correct transactions or use
documented reconciliation instead of trying to overwrite a computed position.

## Privacy and writes

Retrieve and disclose only data required by the task. Prefer percentages and
aggregates when exact quantities, costs, or total wealth are unnecessary. Do not
place portfolio data in public output, logs, source control, or unrelated tools.

Every write is an Action, and an Action states its own effects and whether it
requires confirmation. Preview is a real call that changes nothing: it returns
the target as it stands and what would change.

```bash
databolsa-wallet walletGetAction wallet.portfolio.delete --json | jq '{confirmation, effects}'
databolsa-wallet walletPreviewAction wallet.portfolio.delete --json '{"input":{"portfolio_id":"<id>"}}'
databolsa-wallet walletExecuteAction wallet.portfolio.delete --json '{"input":{"portfolio_id":"<id>"},"confirmed":true}'
```

Before any create, update, import, reconcile, or delete:

1. Read the Action spec and run `walletPreviewAction`.
2. Show the person the preview: target, effect, visibility, and reversibility.
3. Show the exact command without credentials.
4. Obtain explicit confirmation immediately before execution, then pass
   `confirmed: true`. Never set it on the person's behalf.
5. Confirm again if the target, file, workspace, or payload changes.

`executeAction` accepts an `idempotency_key` — reuse it to retry safely instead
of repeating a write you are unsure landed.

Never write to test access. Use `--file <path>` only when help documents it and
the user confirmed the file. The CLI does not execute trades or move money.
