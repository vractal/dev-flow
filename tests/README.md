# Testes E2E - DevFlow

Testes end-to-end usando [Playwright](https://playwright.dev/) com banco de dados isolado.

## Como Funciona

Quando você roda `yarn test`, o sistema automaticamente:

1. **Inicia MongoDB Memory Server** - banco em memória, isolado
2. **Inicia Nuxt dev server** - conectado ao banco de teste
3. **Registra usuário de teste** - via UI (testa o fluxo real)
4. **Salva sessão autenticada** - para testes que precisam de login
5. **Roda os testes**
6. **Limpa tudo** - para MongoDB e servidor

## Comandos

```bash
# Rodar todos os testes
yarn test

# Rodar com interface visual (debug)
yarn test:ui

# Rodar mostrando o browser
yarn test:headed

# Atualizar screenshots de referência
yarn test:update-snapshots
```

## Rodar testes de uma pasta específica

```bash
# Sintaxe: yarn test <caminho>
yarn test tests/e2e/auth/
yarn test tests/e2e/wiki/
yarn test tests/e2e/projects/
yarn test tests/e2e/time/
yarn test tests/e2e/visual/
```

## Rodar um arquivo específico

```bash
yarn test tests/e2e/auth/login.spec.ts
```

## Rodar um teste específico por nome

```bash
yarn test -g "should display login page"
```

## Opções úteis

```bash
# Só testes públicos (sem auth)
yarn test --project=public

# Só Chrome (autenticado)
yarn test --project=chromium

# Só Firefox (autenticado)
yarn test --project=firefox

# Com debug passo-a-passo
yarn test --debug

# Ver relatório após rodar
npx playwright show-report
```

## Estrutura de pastas

```
tests/
├── e2e/
│   ├── auth/       # Testes de login, registro (públicos)
│   ├── projects/   # Testes de projetos e kanban (autenticados)
│   ├── time/       # Testes de time tracking (autenticados)
│   ├── wiki/       # Testes do wiki (autenticados)
│   └── visual/     # Testes de screenshot (públicos)
├── utils/          # Helpers (auth, database, visual)
├── global-setup.ts # Setup: MongoDB + registro + auth
├── global-teardown.ts # Cleanup
└── README.md
```

## Projects (Configurações de Teste)

| Project | Auth | Descrição |
|---------|------|-----------|
| `public` | ❌ | Testes de auth/ e visual/ (sem login) |
| `chromium` | ✅ | Testes autenticados no Chrome |
| `firefox` | ✅ | Testes autenticados no Firefox |

## Visual Regression

Os testes de visual regression comparam screenshots. Na primeira execução:

```bash
# Gerar screenshots de referência
yarn test:update-snapshots
```

Depois, `yarn test` vai comparar com as referências e falhar se houver diferenças.

## Usuário de Teste

O setup cria automaticamente um usuário:

- **Email:** `test@devflow.test`
- **Senha:** `TestPassword123!`
- **Nome:** `Test User`

Este usuário é criado via UI no registro, testando o fluxo real.

## Requisitos

```bash
# Instalar browsers (primeira vez)
npx playwright install chromium firefox
```

**Nota:** O servidor de dev NÃO precisa estar rodando. O setup inicia automaticamente com o banco de teste.
