# DevFlow 2.0 - Plano de Testes E2E

> **Data:** Janeiro 2025
> **Propósito:** Garantir estabilidade antes das refatorações
> **Status:** Aprovado para implementação

**Documentos relacionados:**
- [Análise de Migração](./DEVFLOW_2.0_ANALYSIS.md)
- [Plano de Tarefas](./TASKS.md)
- [Análise de Stores](./STORES_ANALYSIS.md)

---

## Decisões Tomadas

| Item | Decisão |
|------|---------|
| **Framework** | Playwright |
| **Browsers** | Chrome + Firefox (sem Safari por agora) |
| **Mobile** | Não incluir ainda |
| **Visual baseline** | Gerar agora, mesmo com bugs |
| **Database** | MongoDB Memory Server (real, mas em memória) |
| **CI** | Comandos locais por agora, CI grátis documentado |

---

## 1. Comparação de Frameworks

### 1.1 Opções Principais

| Critério | Playwright | Cypress |
|----------|------------|---------|
| **Arquitetura** | Fora do browser (DevTools Protocol) | Dentro do browser (DOM) |
| **Performance** | 35-45% mais rápido em paralelo | Mais lento, serial por padrão |
| **Browsers** | Chrome, Firefox, **Safari (WebKit)** | Chrome, Firefox (sem Safari) |
| **Paralelização** | Nativa e gratuita | Pago (Dashboard) ou third-party |
| **Visual Testing** | Nativo (`toHaveScreenshot()`) | Via plugins (Percy, etc.) |
| **Debugging** | Tracing detalhado | Time-Travel Debugger |
| **Nuxt 3** | Suporte via `@nuxt/test-utils` | Suporte via `@cypress/vue` |
| **Linguagens** | JS, TS, Python, C#, Java | Apenas JS/TS |
| **CI/CD** | Excelente | Bom |
| **Curva de Aprendizado** | Moderada | Mais fácil para iniciantes |

### 1.2 Visual Regression Testing

| Critério | Playwright Nativo | Cypress + Plugin |
|----------|-------------------|------------------|
| **Screenshot comparison** | ✅ Nativo | Via Percy/Chromatic |
| **Pixel-by-pixel diff** | ✅ Pixelmatch lib | Depende do plugin |
| **Masking de elementos** | ✅ Nativo | Varia por plugin |
| **Cross-browser snapshots** | ✅ | Limitado |
| **Custo** | Gratuito | Percy/Chromatic são pagos |
| **CI consistency** | Bom (com Docker) | Bom |

### 1.3 Recomendação

**Playwright** é a melhor escolha para o DevFlow por:

1. **Visual regression nativo e gratuito** - Exatamente o que você pediu
2. **Suporte a Safari** - Importante para usuários Mac
3. **Paralelização nativa** - Testes mais rápidos no CI
4. **Melhor para refatoração** - Tracing detalhado ajuda a debugar
5. **Integração com Nuxt 3** - Via `@nuxt/test-utils`

---

## 2. Arquitetura de Testes Proposta

### 2.1 Estrutura de Diretórios

```
nuxt3/
├── tests/
│   ├── e2e/                      # Testes end-to-end
│   │   ├── auth/
│   │   │   ├── login.spec.ts
│   │   │   └── register.spec.ts
│   │   ├── projects/
│   │   │   ├── list.spec.ts
│   │   │   ├── kanban.spec.ts
│   │   │   └── archived.spec.ts
│   │   ├── time/
│   │   │   ├── tracker.spec.ts
│   │   │   └── entries.spec.ts
│   │   ├── wiki/
│   │   │   ├── sidebar.spec.ts
│   │   │   ├── notes.spec.ts
│   │   │   └── folders.spec.ts
│   │   ├── organizations/
│   │   │   ├── switch.spec.ts
│   │   │   └── settings.spec.ts
│   │   └── visual/               # Testes visuais específicos
│   │       ├── pages.spec.ts
│   │       └── components.spec.ts
│   │
│   ├── fixtures/                 # Dados de teste
│   │   ├── users.json
│   │   ├── organizations.json
│   │   ├── projects.json
│   │   └── cards.json
│   │
│   ├── utils/                    # Helpers de teste
│   │   ├── auth.ts               # Login helper
│   │   ├── database.ts           # Setup/teardown DB
│   │   └── visual.ts             # Visual testing helpers
│   │
│   └── snapshots/                # Screenshots de referência (gerados)
│       ├── auth/
│       ├── projects/
│       └── ...
│
├── playwright.config.ts          # Configuração principal
└── package.json
```

### 2.2 Configuração Base

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',

  // Configurações globais
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // Reporter
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results.json' }],
  ],

  // Configurações de teste
  use: {
    // Base URL do app
    baseURL: 'http://localhost:3000',

    // Trace para debugging
    trace: 'on-first-retry',

    // Screenshots
    screenshot: 'only-on-failure',

    // Video
    video: 'on-first-retry',
  },

  // Visual regression settings
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,           // Tolerância de pixels
      threshold: 0.2,               // Tolerância de cor (0-1)
      animations: 'disabled',       // Desabilitar animações
    },
  },

  // Browsers para testar (Chrome e Firefox apenas)
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],

  // Dev server
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
})
```

---

## 3. Testes a Implementar

### 3.1 Autenticação (Crítico)

| Teste | Descrição | Visual |
|-------|-----------|--------|
| `auth/login.spec.ts` | Login com credenciais válidas | ✅ |
| | Login com credenciais inválidas | |
| | Redirect após login | |
| | Logout | |
| `auth/register.spec.ts` | Registro de novo usuário | ✅ |
| | Validação de campos | |
| | Email já existente | |

```typescript
// tests/e2e/auth/login.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Login', () => {
  test('should login with valid credentials', async ({ page }) => {
    await page.goto('/login')

    // Visual: página de login
    await expect(page).toHaveScreenshot('login-page.png')

    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password123')
    await page.click('[data-testid="submit"]')

    // Deve redirecionar para dashboard
    await expect(page).toHaveURL('/')

    // Visual: dashboard após login
    await expect(page).toHaveScreenshot('dashboard-after-login.png')
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login')

    await page.fill('[data-testid="email"]', 'wrong@example.com')
    await page.fill('[data-testid="password"]', 'wrongpassword')
    await page.click('[data-testid="submit"]')

    // Deve mostrar erro
    await expect(page.locator('[data-testid="error"]')).toBeVisible()

    // Visual: erro de login
    await expect(page).toHaveScreenshot('login-error.png')
  })
})
```

### 3.2 Projetos e Kanban (Crítico)

| Teste | Descrição | Visual |
|-------|-----------|--------|
| `projects/list.spec.ts` | Lista de projetos | ✅ |
| | Criar projeto | ✅ |
| | Editar projeto | |
| | Arquivar projeto | |
| `projects/kanban.spec.ts` | Visualizar Kanban | ✅ |
| | Criar card | ✅ |
| | Mover card (drag-drop) | |
| | Editar card | |
| | Arquivar card | |
| `projects/archived.spec.ts` | Lista de arquivados | ✅ |
| | Restaurar projeto | |

```typescript
// tests/e2e/projects/kanban.spec.ts
import { test, expect } from '@playwright/test'
import { login } from '../utils/auth'

test.describe('Kanban Board', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
    await page.goto('/projects/[project-id]')
  })

  test('should display kanban columns', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="kanban-board"]')

    // Visual: kanban board
    await expect(page).toHaveScreenshot('kanban-board.png')

    // Verificar colunas
    await expect(page.locator('[data-testid="column-backlog"]')).toBeVisible()
    await expect(page.locator('[data-testid="column-active"]')).toBeVisible()
    await expect(page.locator('[data-testid="column-done"]')).toBeVisible()
  })

  test('should create a new card', async ({ page }) => {
    // Clicar em adicionar card
    await page.click('[data-testid="add-card"]')

    // Visual: modal de criação
    await expect(page.locator('[data-testid="card-modal"]')).toBeVisible()
    await expect(page).toHaveScreenshot('card-modal-create.png')

    // Preencher formulário
    await page.fill('[data-testid="card-title"]', 'Novo Card de Teste')
    await page.click('[data-testid="card-submit"]')

    // Verificar que card aparece
    await expect(page.locator('text=Novo Card de Teste')).toBeVisible()
  })

  test('should drag card between columns', async ({ page }) => {
    const card = page.locator('[data-testid="card"]').first()
    const targetColumn = page.locator('[data-testid="column-active"]')

    // Drag and drop
    await card.dragTo(targetColumn)

    // Verificar que card está na nova coluna
    await expect(targetColumn.locator('[data-testid="card"]')).toContainText('...')

    // Visual: após mover
    await expect(page).toHaveScreenshot('kanban-after-move.png')
  })
})
```

### 3.3 Time Tracking (Crítico)

| Teste | Descrição | Visual |
|-------|-----------|--------|
| `time/tracker.spec.ts` | Página de time tracking | ✅ |
| | Iniciar timer | |
| | Parar timer | |
| | Criar entrada manual | ✅ |
| `time/entries.spec.ts` | Lista de entradas | ✅ |
| | Editar entrada | |
| | Deletar entrada | |
| | Filtrar por data | |

### 3.4 Wiki (Crítico - área com bugs)

| Teste | Descrição | Visual |
|-------|-----------|--------|
| `wiki/sidebar.spec.ts` | Sidebar com folders/notes | ✅ |
| | **Expandir pasta** | ✅ |
| | **Colapsar pasta** | |
| | Criar nota | |
| | Criar pasta | |
| | Drag-drop item | |
| `wiki/notes.spec.ts` | Editar nota markdown | ✅ |
| | Editar nota page (blocks) | ✅ |
| | Auto-save | |
| `wiki/folders.spec.ts` | **Navegar em pastas aninhadas** | ✅ |
| | Mover nota entre pastas | |
| | Renomear pasta | |
| | Deletar pasta | |

```typescript
// tests/e2e/wiki/sidebar.spec.ts
import { test, expect } from '@playwright/test'
import { login } from '../utils/auth'

test.describe('Wiki Sidebar', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
    await page.goto('/wiki')
  })

  test('should display folders and notes', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="wiki-sidebar"]')

    // Visual: sidebar inicial
    await expect(page).toHaveScreenshot('wiki-sidebar.png')
  })

  // TESTE CRÍTICO - verifica o bug atual
  test('should expand and collapse folders', async ({ page }) => {
    const folder = page.locator('[data-testid="folder-item"]').first()
    const expandButton = folder.locator('[data-testid="expand-btn"]')

    // Visual: pasta fechada
    await expect(page).toHaveScreenshot('wiki-folder-collapsed.png')

    // Expandir
    await expandButton.click()

    // Verificar que expandiu
    await expect(folder.locator('[data-testid="folder-children"]')).toBeVisible()

    // Visual: pasta aberta
    await expect(page).toHaveScreenshot('wiki-folder-expanded.png')

    // Colapsar
    await expandButton.click()

    // Verificar que colapsou
    await expect(folder.locator('[data-testid="folder-children"]')).not.toBeVisible()
  })

  // TESTE CRÍTICO - verifica persistência após navegação
  test('should maintain expanded state after navigation', async ({ page }) => {
    // Expandir pasta
    const folder = page.locator('[data-testid="folder-item"]').first()
    await folder.locator('[data-testid="expand-btn"]').click()

    // Verificar expandido
    await expect(folder.locator('[data-testid="folder-children"]')).toBeVisible()

    // Navegar para outra página
    await page.goto('/projects')

    // Voltar para wiki
    await page.goto('/wiki')

    // Verificar que ainda está expandido
    // ESTE TESTE VAI FALHAR COM O BUG ATUAL!
    await expect(folder.locator('[data-testid="folder-children"]')).toBeVisible()
  })
})
```

### 3.5 Organizações

| Teste | Descrição | Visual |
|-------|-----------|--------|
| `organizations/switch.spec.ts` | Trocar de organização | |
| | Dados carregam da nova org | |
| | **Wiki mantém estado** | |
| `organizations/settings.spec.ts` | Configurações da org | ✅ |
| | Editar nome/descrição | |
| | Convidar membro | |

### 3.6 Testes Visuais de Páginas

| Página | Screenshots |
|--------|-------------|
| Login | `login-page.png` |
| Register | `register-page.png` |
| Dashboard | `dashboard.png` |
| Projects List | `projects-list.png` |
| Project Kanban | `project-kanban.png` |
| Time Tracker | `time-tracker.png` |
| Wiki | `wiki-page.png` |
| Wiki Note | `wiki-note.png` |
| Settings | `settings-page.png` |
| Profile | `profile-page.png` |

### 3.7 Testes Visuais de Componentes

| Componente | Estados a capturar |
|------------|-------------------|
| Header | Normal, com timer ativo |
| Sidebar | Expandido, colapsado |
| KanbanCard | Normal, hover, selecionado |
| CardForm | Vazio, preenchido, erro |
| TimeEntryForm | Timer, manual, timeline |
| WikiSidebar | Folders expandidos/colapsados |

---

## 4. Estratégia de Visual Regression

### 4.1 Abordagem

1. **Baseline primeiro** - Gerar screenshots de referência ANTES de refatorar
2. **CI consistente** - Usar Docker para garantir mesmo ambiente
3. **Masking dinâmico** - Ocultar elementos que mudam (timestamps, avatars)
4. **Tolerância configurada** - `maxDiffPixels: 100` para pequenas variações

### 4.2 Elementos a Mascarar

```typescript
// tests/utils/visual.ts
export const maskDynamicElements = {
  mask: [
    '[data-testid="timestamp"]',     // Timestamps
    '[data-testid="avatar"]',        // Avatares (podem variar)
    '[data-testid="elapsed-time"]',  // Timer ativo
    '.loading-spinner',              // Spinners
  ],
}

// Uso nos testes
await expect(page).toHaveScreenshot('page.png', maskDynamicElements)
```

### 4.3 Database para Testes

**Escolha: MongoDB Memory Server**

O `mongodb-memory-server` cria uma instância MongoDB real em memória. Vantagens:
- Testa queries reais (não é mock)
- Rápido (em memória)
- Isolado (cada teste pode ter DB limpo)
- Sem setup externo (não precisa de MongoDB instalado)

```bash
# Instalação
npm install -D mongodb-memory-server
```

```typescript
// tests/utils/database.ts
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'

let mongoServer: MongoMemoryServer

export async function setupTestDatabase() {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()

  // Setar variável de ambiente para o app usar
  process.env.MONGODB_URI = uri

  await mongoose.connect(uri)
}

export async function teardownTestDatabase() {
  await mongoose.disconnect()
  await mongoServer.stop()
}

export async function clearDatabase() {
  const collections = mongoose.connection.collections
  for (const key in collections) {
    await collections[key].deleteMany({})
  }
}

export async function seedTestData() {
  // Importar fixtures
  const users = require('../fixtures/users.json')
  const orgs = require('../fixtures/organizations.json')
  const projects = require('../fixtures/projects.json')

  // Inserir dados
  await mongoose.connection.collection('users').insertMany(users)
  await mongoose.connection.collection('organizations').insertMany(orgs)
  await mongoose.connection.collection('projects').insertMany(projects)
}
```

```typescript
// playwright.config.ts - global setup
import { setupTestDatabase, seedTestData } from './tests/utils/database'

export default defineConfig({
  globalSetup: async () => {
    await setupTestDatabase()
    await seedTestData()
  },
  globalTeardown: async () => {
    await teardownTestDatabase()
  },
  // ...
})
```

**Fixtures de teste:**

```json
// tests/fixtures/users.json
[
  {
    "_id": "test-user-1",
    "email": "test@example.com",
    "password": "$2b$10$...",  // hash de "password123"
    "name": "Test User",
    "organizations": ["test-org-1"]
  }
]
```

```json
// tests/fixtures/organizations.json
[
  {
    "_id": "test-org-1",
    "name": "Test Organization",
    "members": [{ "user": "test-user-1", "role": "owner" }]
  }
]
```

### 4.4 Comandos Locais

Scripts locais para rodar testes sem CI:

```json
// package.json
{
  "scripts": {
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "test:report": "playwright show-report",
    "test:update-snapshots": "playwright test --update-snapshots",

    // Por área
    "test:auth": "playwright test tests/e2e/auth/",
    "test:projects": "playwright test tests/e2e/projects/",
    "test:wiki": "playwright test tests/e2e/wiki/",
    "test:time": "playwright test tests/e2e/time/",
    "test:visual": "playwright test tests/e2e/visual/",

    // Por browser
    "test:chrome": "playwright test --project=chromium",
    "test:firefox": "playwright test --project=firefox",

    // Combinações úteis
    "test:wiki:debug": "playwright test tests/e2e/wiki/ --debug",
    "test:quick": "playwright test --project=chromium tests/e2e/auth/ tests/e2e/wiki/sidebar.spec.ts"
  }
}
```

**Workflow de desenvolvimento:**

```bash
# 1. Rodar teste específico durante desenvolvimento
yarn test:wiki:debug

# 2. Rodar todos os testes antes de commit
yarn test

# 3. Atualizar screenshots após mudança visual intencional
yarn test:update-snapshots

# 4. Ver relatório de falhas
yarn test:report
```

### 4.5 CI Gratuito (Para Futuro)

Quando quiser implementar CI, existem opções gratuitas:

#### GitLab CI (Gratuito - 400 min/mês)

```yaml
# .gitlab-ci.yml
stages:
  - test

e2e-tests:
  stage: test
  image: mcr.microsoft.com/playwright:v1.40.0-jammy
  script:
    - cd nuxt3
    - npm ci
    - npx playwright install --with-deps
    - npm run test
  artifacts:
    when: always
    paths:
      - nuxt3/playwright-report/
    expire_in: 7 days
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == "dev"
```

**Vantagens GitLab CI:**
- 400 minutos/mês grátis (shared runners)
- Pode usar runner próprio (ilimitado)
- Artifacts incluídos
- Integração com merge requests

#### GitHub Actions (Gratuito - 2000 min/mês para repos públicos)

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on:
  pull_request:
    branches: [dev, main]
  push:
    branches: [dev]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: nuxt3/package-lock.json

      - name: Install dependencies
        run: npm ci
        working-directory: ./nuxt3

      - name: Install Playwright browsers
        run: npx playwright install --with-deps
        working-directory: ./nuxt3

      - name: Run tests
        run: npm run test
        working-directory: ./nuxt3

      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: nuxt3/playwright-report/
          retention-days: 7
```

**Vantagens GitHub Actions:**
- 2000 min/mês para repos públicos (grátis)
- 500 min/mês para repos privados (grátis)
- Pode usar self-hosted runner (ilimitado)

#### Self-Hosted Runner (Gratuito - Ilimitado)

Se quiser CI ilimitado sem pagar, pode rodar um runner na própria máquina:

**GitLab Runner:**
```bash
# Instalar
brew install gitlab-runner  # Mac
# ou
curl -L https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh | sudo bash
sudo apt-get install gitlab-runner  # Linux

# Registrar
gitlab-runner register

# Rodar como serviço
gitlab-runner install
gitlab-runner start
```

**GitHub Self-Hosted:**
```bash
# Ir em Settings > Actions > Runners > New self-hosted runner
# Seguir instruções para download e configuração
```

**Vantagens do self-hosted:**
- Minutos ilimitados
- Mais rápido (sem fila)
- Acesso a recursos locais
- Funciona offline

**Desvantagens:**
- Precisa manter máquina ligada
- Segurança (cuidado com repos públicos)

#### Docker Local (Simula CI)

Para testar localmente como seria no CI:

```bash
# Rodar testes em container igual ao CI
docker run --rm -it \
  -v $(pwd):/app \
  -w /app/nuxt3 \
  mcr.microsoft.com/playwright:v1.40.0-jammy \
  bash -c "npm ci && npx playwright test"
```

Isso garante que os testes rodam igual no CI e na máquina local.

---

## 5. Implementação Passo a Passo

### Fase 1: Setup (1-2 horas)

```bash
# 1. Instalar Playwright
cd nuxt3
npm install -D @playwright/test

# 2. Instalar browsers
npx playwright install

# 3. Criar configuração
npx playwright init
```

**Arquivos a criar:**
- [ ] `playwright.config.ts`
- [ ] `tests/e2e/` (diretório)
- [ ] `tests/utils/auth.ts`
- [ ] `tests/fixtures/users.json`

### Fase 2: Testes de Auth (2-3 horas)

- [ ] `tests/e2e/auth/login.spec.ts`
- [ ] `tests/e2e/auth/register.spec.ts`
- [ ] Adicionar `data-testid` nos componentes de auth

### Fase 3: Testes de Projetos (3-4 horas)

- [ ] `tests/e2e/projects/list.spec.ts`
- [ ] `tests/e2e/projects/kanban.spec.ts`
- [ ] Adicionar `data-testid` no Kanban

### Fase 4: Testes de Wiki (3-4 horas) - CRÍTICO

- [ ] `tests/e2e/wiki/sidebar.spec.ts`
- [ ] `tests/e2e/wiki/folders.spec.ts`
- [ ] `tests/e2e/wiki/notes.spec.ts`
- [ ] Adicionar `data-testid` nos componentes de wiki

### Fase 5: Testes de Time (2-3 horas)

- [ ] `tests/e2e/time/tracker.spec.ts`
- [ ] `tests/e2e/time/entries.spec.ts`

### Fase 6: Visual Regression (2-3 horas)

- [ ] `tests/e2e/visual/pages.spec.ts`
- [ ] Gerar baseline screenshots
- [ ] Configurar masking de elementos dinâmicos

### Fase 7: CI/CD (1-2 horas)

- [ ] Criar `Dockerfile.test`
- [ ] Criar `.github/workflows/e2e.yml`
- [ ] Configurar artifacts para reports

---

## 6. Prioridade de Implementação

### Ordem recomendada:

1. **Setup básico** - Playwright funcionando
2. **Testes de Wiki** - Área com bugs, precisa baseline antes da correção
3. **Testes de Auth** - Fundamental, usado em todos os outros
4. **Testes de Projetos/Kanban** - Core do app
5. **Testes de Time** - Área que vai ser refatorada
6. **Visual regression completo** - Capturar todas as páginas
7. **CI/CD** - Automatizar

### Cobertura mínima antes de refatorar:

| Área | Testes necessários |
|------|-------------------|
| Wiki | Expandir/colapsar pasta, navegar, persistência |
| Auth | Login, logout |
| Org Switch | Trocar org, verificar dados |
| Time | Lista de entries, criar entry |

---

## 7. Decisões Finalizadas

| Pergunta | Decisão | Justificativa |
|----------|---------|---------------|
| **Browsers** | Chrome + Firefox | Safari pode ser adicionado depois |
| **Mobile** | Não por agora | Foco em desktop primeiro |
| **CI** | Comandos locais | Usar GitLab/GitHub CI depois se necessário |
| **Visual baseline** | Gerar agora | Capturar estado atual para detectar regressões |
| **Database** | MongoDB Memory Server | Real mas em memória, rápido e isolado |

---

## Fontes

- [Playwright Visual Comparisons](https://playwright.dev/docs/test-snapshots)
- [Cypress vs Playwright 2025](https://bugbug.io/blog/test-automation-tools/cypress-vs-playwright/)
- [Playwright Visual Regression Testing Guide](https://www.browserstack.com/guide/visual-regression-testing-using-playwright)
- [Playwright vs Cypress Comparison](https://www.frugaltesting.com/blog/playwright-vs-cypress-the-ultimate-2025-e2e-testing-showdown)
- [Visual Testing with Playwright - CSS Tricks](https://css-tricks.com/automated-visual-regression-testing-with-playwright/)

