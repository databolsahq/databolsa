# Credit OpenAPI

The live contract is the source of truth:

```text
https://api.databolsa.com/openapi-credit.json
```

It holds **seven** operations — the Functions and Actions protocol. The desk's
own capabilities are not in the contract: they live in the catalogue that
`creditListFunctions` and `creditListActions` return, and each one carries its
own `input_schema`. So the contract tells you how to call, and the catalogue
tells you what to call.

## Read the catalogue

```bash
databolsa-credit creditListFunctions --json | jq '.data[] | {id, title, subject}'
databolsa-credit creditListActions   --json | jq '.data[] | {id, confirmation, audit_event}'
```

Narrow it with `--query`, `--subject_kind`, or `--subject_mode`.

## Read one capability's spec

```bash
databolsa-credit creditGetFunction credit.notes.list --json
databolsa-credit creditGetAction   credit.note.create --json
```

The response carries `input_schema`, `output_schema`, the subject mode and
kind, the temporal shape, required scopes and — for Actions — `effects`,
`confirmation`, `idempotency`, and `audit_event`. Read it instead of guessing
field names, enums, or units.

## Execute

Execution takes the capability id plus a JSON body:

```http
POST /v1/desk/functions/credit.notes.list/execute
{ "subject": { "entity_id": "org_abc123" }, "input": { "limit": 20 } }

POST /v1/desk/actions/credit.note.create/execute
{ "input": { "org": "org_abc123", "entity_id": "12345678000195", "body": "..." },
  "confirmed": true }
```

Preview a write first with `POST /v1/desk/actions/{actionId}/preview` and the
same body minus `confirmed`; it returns the effect without applying it.

## Inspect one contract operation

```bash
OPERATION=creditExecuteFunction
curl -fsSL https://api.databolsa.com/openapi-credit.json | jq --arg operation "$OPERATION" '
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
      responses: .value.responses
    }
'
```

Preserve descriptions, required fields, source units, nulls, permissions,
RFC 9457 errors, and audit semantics. A resource outside the caller's desk
answers 404, never 403.
