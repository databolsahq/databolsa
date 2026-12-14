# @databolsa/credit-cli

[![npm version](https://img.shields.io/npm/v/@databolsa/credit-cli?color=cb3837&logo=npm)](https://www.npmjs.com/package/@databolsa/credit-cli)
[![license](https://img.shields.io/npm/l/@databolsa/credit-cli?color=2ea44f)](https://github.com/databolsahq/databolsa/blob/main/LICENSE)

CLI da mesa de crédito do DataBolsa. O contrato é o protocolo do módulo — sete
operações —, e cada uma vira um comando; parâmetros e ajuda são gerados do
OpenAPI. O que a mesa faz vem do catálogo: `creditListFunctions` enumera as
leituras, `creditListActions` as escritas, e cada capacidade é chamada por id.

## Uso e descoberta

```bash
npm install -g @databolsa/credit-cli

databolsa-credit --list
databolsa-credit creditListFunctions --json
databolsa-credit creditGetFunction credit.watchlists.list --json
databolsa-credit creditListActions --json
```

Sem instalação global, use `npx -y @databolsa/credit-cli`. Dentro do checkout
do DataBolsa, onde o npm pode sombrear o pacote publicado com o workspace local,
use `bun run cli:credit -- <operação>`.

Use `--list` para as sete operações e `<operação> --help` para argumentos, enums
e defaults. Para saber quais capacidades a mesa expõe, leia o catálogo com
`creditListFunctions`/`creditListActions` e o `input_schema` de uma delas com
`creditGetFunction <id>`. O
[OpenAPI da mesa](https://api.databolsa.com/openapi-credit.json) descreve os
schemas e unidades exatos.

## Configuração

| Variável | Uso |
| --- | --- |
| `DATABOLSA_CREDIT_API_URL` | Origem da API; padrão `https://api.databolsa.com`. |
| `DATABOLSA_CREDIT_API_KEY` | Chave pessoal do membro. |

Use `--json` para scripts. Recursos fora do escopo respondem 404. Licença
vencida bloqueia escritas com 402, mas mantém leituras. Toda escrita é auditada:
confirme alvo e efeito antes de executá-la. Preserve unidades e valores ausentes
como descritos pelo contrato.

Para dados públicos de crédito e mercado, use `@databolsa/cli`. O mesmo
contrato da mesa também está em `@databolsa/credit-sdk` e
`@databolsa/credit-mcp`.

## Skill para agentes

```bash
npx skills add databolsahq/databolsa --skill databolsa-credit-cli
```

A skill orienta o agente a descobrir o contrato atual, preservar unidades e
confidencialidade e pedir confirmação antes de qualquer escrita.

Apache-2.0. A CLI não executa ordens nem movimenta dinheiro.
