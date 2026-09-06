# @databolsa/wallet-sdk

[![npm version](https://img.shields.io/npm/v/@databolsa/wallet-sdk?color=cb3837&logo=npm)](https://www.npmjs.com/package/@databolsa/wallet-sdk)
[![license](https://img.shields.io/npm/l/@databolsa/wallet-sdk?color=2ea44f)](https://github.com/databolsahq/databolsa/blob/main/LICENSE)

Cliente TypeScript tipado da Wallet do DataBolsa: carteiras, transações,
importações e análises por workspace.

## Uso

```bash
npm install @databolsa/wallet-sdk
```

```ts
import { DataBolsaWallet } from "@databolsa/wallet-sdk";

const wallet = new DataBolsaWallet({
  apiKey: process.env.DATABOLSA_API_KEY,
});

// Sete métodos alcançam tudo: o contrato é o protocolo do módulo. As leituras são
// Functions e as escritas são Actions; a carteira entra como `subject`, não no caminho.
const { data: functions } = await wallet.listFunctions();

const { data: portfolios } = await wallet.executeFunction("wallet.portfolios.list", {});
const carteira = await wallet.executeFunction("wallet.portfolio.get", {
  subject: { entity_id: portfolios[0].id },
});

// Escrita: veja o efeito antes, depois confirme.
await wallet.previewAction("wallet.portfolio.create", { input: { name: "Nova" } });
await wallet.executeAction("wallet.portfolio.create", { input: { name: "Nova" }, confirmed: true });
```

Também pode ser conectada ao cliente principal:

```ts
import { DataBolsa } from "@databolsa/sdk";
import { wallet } from "@databolsa/wallet-sdk";

const db = new DataBolsa("https://api.databolsa.com", {
  apiKey: process.env.DATABOLSA_API_KEY,
});
const account = db.use(wallet());
```

## Descobrir a superfície atual

- `listFunctions()` e `listActions()` são o catálogo vivo: id, critério de uso,
  sujeito aceito e efeito. `getFunction(id)` e `getAction(id)` devolvem o
  `input_schema` e o `output_schema` de cada uma.
- Consulte o [OpenAPI da Wallet](https://api.databolsa.com/openapi-wallet.json)
  para as sete operações do protocolo, schemas, enums e erros.
- O pacote exporta `WalletPaths`, gerado do mesmo contrato.
- Use `npx -y @databolsa/wallet-cli --list` para descoberta interativa fora do
  checkout; dentro dele, use `bun run cli:wallet -- --list`. A CLI principal
  também mantém `databolsa wallet` como atalho de conveniência.
- A credencial ou conexão OAuth já determina um único workspace. Para usar outro,
  emita outra credencial ou reconecte; não altere o alvo por opção do cliente.

Descobrir o contrato não comprova que a Wallet esteja instalada. Chamadas reais
em workspace sem a extensão respondem `404 wallet_not_installed`; suspensão
mantém leituras e recusa escritas com `403 wallet_suspended`.

`DataBolsaWalletError` expõe `status` e o corpo `problem+json` em `problem`.
A chave e os dados da carteira devem permanecer no escopo da aplicação. Confirme
antes de executar escritas destrutivas ou que alterem o ledger.

O mesmo contrato está disponível em `@databolsa/wallet-cli` e
`@databolsa/wallet-mcp`.

Apache-2.0. O DataBolsa fornece informação e contexto, não recomendação de investimento.
