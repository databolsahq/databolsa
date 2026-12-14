# Wallet OpenAPI

The live contract is the source of truth:

```text
https://api.databolsa.com/openapi-wallet.json
```

It has **seven operations** — the module protocol, and nothing else. Reads are
Functions and writes are Actions; each one carries its own id, criteria, and
schemas. So the contract tells you how to call the protocol, while the catalogue
tells you what there is to call. Discover capabilities first, and query the
contract only when an exact envelope, parameter, or error matters.

## Discover capabilities (start here)

```bash
databolsa-wallet walletListFunctions --json | jq '.data[] | {id, title, criterio, subject}'
databolsa-wallet walletListActions   --json | jq '.data[] | {id, title, confirmation, effects}'
```

Then read the schemas of the one you picked:

```bash
databolsa-wallet walletGetFunction wallet.portfolio.get --json | jq '{subject, input_schema, output_schema}'
databolsa-wallet walletGetAction   wallet.portfolio.create --json | jq '{input_schema, confirmation, idempotency, effects}'
```

`input_schema` and `output_schema` are JSON Schema. They are the exact request
and response of that capability — there is no per-operation path to look up.

## Inspect one protocol operation

```bash
OPERATION=walletExecuteFunction
curl -fsSL https://api.databolsa.com/openapi-wallet.json | jq --arg operation "$OPERATION" '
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

Confirm the generated shell interface with:

```bash
databolsa-wallet walletExecuteFunction --help
```

For a reusable schema, use the component name found in an operation's `$ref`:

```bash
SCHEMA=FunctionDescriptor
curl -fsSL https://api.databolsa.com/openapi-wallet.json | jq --arg schema "$SCHEMA" \
  '.components.schemas[$schema]'
```

Do not load or reproduce the entire contract. Preserve descriptions, required
fields, currencies, units, nulls, valuation semantics, permissions, and errors.
Discovery alone does not establish Wallet access in a workspace.
