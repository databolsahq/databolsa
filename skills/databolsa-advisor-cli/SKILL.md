---
name: databolsa-advisor-cli
description: Use the DataBolsa Advisor CLI to read or manage an advisory office's organizations, members, clients, portfolios, and audit trail. The contract is a protocol of seven operations — discover Functions to read and Actions to write, then execute one by id. Confirm all writes and keep client data within the requested scope.
license: Apache-2.0
compatibility: Node.js 18+ and network access. A DataBolsa Advisor member credential is required.
metadata:
  version: "4.3.0"
---

# DataBolsa Advisor CLI

Use `databolsa-advisor` as a thin client to the Advisor API. The Advisor
OpenAPI contract is separate from the market-data contract, and it is a
**protocol of seven operations** rather than one route per resource: every read
is a Function and every write is an Action, both called by id.

| Read | Write |
| --- | --- |
| `advisorListFunctions` — catalogue | `advisorListActions` — catalogue |
| `advisorGetFunction <id>` — schemas | `advisorGetAction <id>` — schemas, confirmation, effects |
| `advisorExecuteFunction <id>` | `advisorPreviewAction <id>`, then `advisorExecuteAction <id>` |

The catalogue is the inventory. Never assume an id; list first.

## Credentials and scope

Credentials must come from the environment. Never ask the user to paste or
print a key.

```bash
export DATABOLSA_ADVISOR_API_KEY="db_live_..."
```

The personal key follows the member's role and client visibility. The
`advisor.me.get` Function shows the organizations the credential can use. Every
other Function and Action takes that organization id or slug in its `input`.

## Choose a launcher and discover

Use `databolsa-advisor` when installed, or `npx --yes
@databolsa/advisor-cli` for a one-off invocation outside a DataBolsa source
checkout. Inside the source checkout, npm can shadow the published binary with
the local workspace package; use `bun run cli:advisor --` there.

```bash
databolsa-advisor --list
databolsa-advisor advisorListFunctions --json
npx --yes @databolsa/advisor-cli advisorListActions --json
bun run cli:advisor -- advisorListFunctions --json # source checkout
```

`--list` shows the seven protocol operations; `advisorListFunctions` and
`advisorListActions` show what the office can actually read and write. When the
exact input field, response field, enum, or error matters, read that one spec
with `advisorGetFunction <id>` or `advisorGetAction <id>`, or inspect the
contract directly. Follow [references/openapi.md](references/openapi.md).

Do not copy a catalogue into the task, invent Function or Action ids, or use a
market-data operation as an Advisor fallback.

## Workflow

1. Identify the organization by executing `advisor.me.get`.
2. List the catalogue and pick the smallest Function that answers the request.
3. Read its spec before executing, and the Action's spec before any write.
4. Preserve returned ids, timestamps, units, visibility, and audit metadata.
5. Use `--json` for filtering, comparison, or downstream tools.

```bash
databolsa-advisor advisorExecuteFunction advisor.me.get --json
databolsa-advisor advisorListFunctions --query clientes --json
databolsa-advisor advisorGetFunction advisor.clients.list --json
```

A Function that acts on one client or portfolio needs that resource in
`subject.entity_id`; the rest take only `input`. Resources outside the
organization or the member's client visibility answer 404; do not infer whether
they exist. An expired license blocks writes with 402 while reads remain
available. Portfolio positions are derived from the transaction ledger, so
correct the ledger rather than trying to set a position.

## Client data

Names, documents, profiles, restrictions, and portfolio values are personal
data controlled by the office. Retrieve and disclose only what the task needs.
Do not place them in public output, logs, source control, or unrelated tools.

## Writes

Every write changes the office's real data and enters its audit trail. Each
Action's spec declares its effects, whether confirmation is required, its
idempotency, and the audit event it records. Before creating, updating,
inviting, importing, reconciling, or deleting:

1. Read the spec with `advisorGetAction <id>`.
2. Run `advisorPreviewAction <id>` and show the target, effect, visibility, and
   reversibility it reports.
3. Show the exact command without credentials.
4. Obtain explicit confirmation immediately before execution, then execute with
   `confirmed: true`.
5. Confirm again if the target or payload changes.

Never write to test access. `preview` never writes; use it freely.

## Boundaries

The CLI does not execute trades or move money. Treat its output as evidence for
the professional's analysis, not advice to an end client. Market data lives in
the main `databolsa` CLI.
