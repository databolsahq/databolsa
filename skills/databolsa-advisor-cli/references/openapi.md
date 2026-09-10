# Advisor OpenAPI

The live Advisor contract is the source of truth:

```text
https://api.databolsa.com/openapi-advisor.json
```

It is separate from `openapi.json`, which covers market data, and it is small on
purpose: seven operations, all protocol. What the office can read and write is
not in the contract — it is in the catalogue the contract serves.

```text
GET  /v1/advisor/functions              catalogue of reads
GET  /v1/advisor/functions/{id}         one Function's spec
POST /v1/advisor/functions/{id}/execute run it

GET  /v1/advisor/actions                catalogue of writes
GET  /v1/advisor/actions/{id}           one Action's spec
POST /v1/advisor/actions/{id}/preview   the effect, without writing
POST /v1/advisor/actions/{id}/execute   run it
```

## Inspect what the office can do

Prefer the catalogue over the contract: it is the inventory, and it stays current
without a redeploy.

```bash
databolsa-advisor advisorListFunctions --json | jq '.data[] | {id, title, criterio}'
databolsa-advisor advisorListActions --json | jq '.data[] | {id, title, confirmation}'
```

## Inspect one Function or Action

The spec carries the executable contract: accepted subject, `input_schema`,
`output_schema`, temporal shape, pagination, authority, and stability. For an
Action it also carries effects, confirmation, idempotency, and the audit event.

```bash
databolsa-advisor advisorGetFunction advisor.client_portfolio.ledger --json
databolsa-advisor advisorGetAction advisor.client.create --json
```

## Inspect the protocol itself

Only when the exact HTTP shape matters — a status code, an error envelope, a
parameter description. Replace `advisorExecuteFunction` with the operation id
returned by `--list`:

```bash
OPERATION=advisorExecuteFunction
curl -fsSL https://api.databolsa.com/openapi-advisor.json | jq --arg operation "$OPERATION" '
  .paths | to_entries[]
  | .key as $path
  | .value | to_entries[]
  | select(.value.operationId == $operation)
  | {
      path: $path,
      method: (.key | ascii_upcase),
      summary: .value.summary,
      description: .value.description,
      parameters: (.value.parameters // []),
      requestBody: (.value.requestBody // null),
      responses: .value.responses
    }
'
```

## Inspect one reusable schema

Use the component name found in an operation's `$ref`:

```bash
SCHEMA=FunctionExecution
curl -fsSL https://api.databolsa.com/openapi-advisor.json | jq --arg schema "$SCHEMA"   '.components.schemas[$schema]'
```

Do not load or reproduce the entire contract or the entire catalogue. Preserve
descriptions, required fields, units, and error semantics. Refusals carry
`details.code`: `subject_required`, `subject_not_found`,
`temporal_cut_unsupported`, `invalid_input`, `scope_missing`,
`confirmation_required`, `idempotency_conflict`. A 404 does not reveal whether an
out-of-scope resource exists; 402 blocks writes when the organization license is
not active. Every write is audited and requires user confirmation.
