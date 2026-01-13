# DevFlow 2.0 - Plano de Tarefas

> **Status:** Em construção
> **Documentos relacionados:**
> - [Análise de Migração](./DEVFLOW_2.0_ANALYSIS.md)
> - [Arquitetura de UI](./UI_ARCHITECTURE.md)
> - [Análise de Stores](./STORES_ANALYSIS.md) ← **Fluxos de dados**
> - [Plano de Testes](./TESTING_PLAN.md) ← **Testes E2E**

---

## Índice

### 🧪 Testes (PRIMEIRO - antes de qualquer refatoração)
1. [T009 - Configurar Playwright](#t009---configurar-playwright) ✅ Detalhado
2. [T010 - Testes E2E do Wiki](#t010---testes-e2e-do-wiki) - A detalhar
3. [T011 - Testes E2E de Auth e Org](#t011---testes-e2e-de-auth) - A detalhar
4. [T012 - Baseline visual de todas as páginas](#t012---baseline-visual) - A detalhar

### 🔴 Críticos (Bugs)
5. [T001 - Corrigir bug de pastas do Wiki](#t001---corrigir-bug-de-pastas-do-wiki) ✅ Detalhado

### Stores e Dados
6. [T002 - Desabilitar feature de Chat](#t002---desabilitar-feature-de-chat) ✅ Detalhado
7. [T003 - Refatorar Time Store (padrão byOrg)](#t003---refatorar-time-store) - A detalhar
8. [T004 - Time Store: usar projectsStore/cardsStore](#t004---time-store-remover-duplicação) - A detalhar

### Limpeza de Código
9. [T005 - Remover console.logs de produção](#t005---remover-consolelogs) - A detalhar
10. [T006 - Remover estados legacy do main store](#t006---limpar-main-store) - A detalhar

### Refatoração
11. [T007 - Dividir wiki store em módulos](#t007---dividir-wiki-store) - A detalhar
12. [T008 - Melhorar tipagem TypeScript](#t008---melhorar-tipagem) - A detalhar

---

## T009 - Configurar Playwright

| Campo | Valor |
|-------|-------|
| **Prioridade** | 🔴 Alta |
| **Tipo** | Infraestrutura |
| **Feature** | Testes |
| **Status** | Pendente |

### Descrição

Configurar o Playwright para testes E2E com visual regression. Esta tarefa DEVE ser feita ANTES de qualquer correção de bugs ou refatoração.

### Por que primeiro?

1. Capturar baseline visual do estado atual (mesmo com bugs)
2. Garantir que correções não quebram outras partes
3. Validar que refatorações não mudam comportamento

### Passos de Implementação

#### 1. Instalar dependências

```bash
cd nuxt3
yarn add -D @playwright/test mongodb-memory-server
npx playwright install chromium firefox
```

#### 2. Criar playwright.config.ts

```typescript
// nuxt3/playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results.json' }],
  ],

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,
      threshold: 0.2,
      animations: 'disabled',
    },
  },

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

  webServer: {
    command: 'yarn dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
})
```

#### 3. Criar estrutura de diretórios

```bash
mkdir -p tests/e2e/auth tests/e2e/projects tests/e2e/time tests/e2e/wiki tests/e2e/visual
mkdir -p tests/utils tests/fixtures
```

#### 4. Criar helper de autenticação

```typescript
// tests/utils/auth.ts
import { Page } from '@playwright/test'

export async function login(page: Page, email = 'test@example.com', password = 'password123') {
  await page.goto('/login')
  await page.fill('[data-testid="email"]', email)
  await page.fill('[data-testid="password"]', password)
  await page.click('[data-testid="submit"]')
  await page.waitForURL('/')
}
```

#### 5. Criar helper de database

```typescript
// tests/utils/database.ts
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'

let mongoServer: MongoMemoryServer

export async function setupTestDatabase() {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  process.env.MONGODB_URI = uri
  await mongoose.connect(uri)
}

export async function teardownTestDatabase() {
  await mongoose.disconnect()
  await mongoServer.stop()
}

export async function seedTestData() {
  const users = require('../fixtures/users.json')
  const orgs = require('../fixtures/organizations.json')
  await mongoose.connection.collection('users').insertMany(users)
  await mongoose.connection.collection('organizations').insertMany(orgs)
}
```

#### 6. Criar fixtures de teste

```json
// tests/fixtures/users.json
[
  {
    "_id": "test-user-1",
    "email": "test@example.com",
    "password": "$2b$10$hashedpassword",
    "name": "Test User",
    "organizations": ["test-org-1"]
  }
]
```

#### 7. Adicionar scripts ao package.json

```json
{
  "scripts": {
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "test:report": "playwright show-report",
    "test:update-snapshots": "playwright test --update-snapshots",
    "test:chrome": "playwright test --project=chromium",
    "test:firefox": "playwright test --project=firefox",
    "test:wiki": "playwright test tests/e2e/wiki/",
    "test:auth": "playwright test tests/e2e/auth/",
    "test:visual": "playwright test tests/e2e/visual/"
  }
}
```

#### 8. Criar primeiro teste (smoke test)

```typescript
// tests/e2e/auth/login.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Login', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login')
    await expect(page).toHaveScreenshot('login-page.png')
  })
})
```

#### 9. Adicionar ao .gitignore

```
# Playwright
playwright-report/
test-results/
tests/snapshots/**/*.png
!tests/snapshots/**/*-expected.png
```

### Arquivos a Criar

| Arquivo | Descrição |
|---------|-----------|
| `playwright.config.ts` | Configuração principal |
| `tests/utils/auth.ts` | Helper de login |
| `tests/utils/database.ts` | Setup do MongoDB Memory Server |
| `tests/fixtures/users.json` | Usuários de teste |
| `tests/fixtures/organizations.json` | Organizações de teste |
| `tests/e2e/auth/login.spec.ts` | Primeiro teste |

### Teste de Validação

1. [ ] `yarn test` roda sem erros
2. [ ] Screenshot é gerado em `tests/snapshots/`
3. [ ] `yarn test:report` abre relatório HTML
4. [ ] Teste falha se mudar algo visual na página

### Referências

- [TESTING_PLAN.md](./TESTING_PLAN.md) - Plano completo de testes

---

## T001 - Corrigir bug de pastas do Wiki

| Campo | Valor |
|-------|-------|
| **Prioridade** | 🔴 Alta |
| **Tipo** | Bug fix |
| **Estimativa** | 30 min |
| **Feature** | Wiki |
| **Status** | Pendente |

### Descrição do Problema

As pastas do Wiki não expandem/colapsam corretamente. O usuário reportou:
- Pastas não abrem mais ao clicar
- Só consegue ver notas que estão fora de pastas (na raiz)
- O conteúdo dentro das pastas fica inacessível

### Causa Raiz

**Arquivo:** `stores/wiki.ts`
**Linhas:** 345-350

```typescript
setCurrentOrg(orgId: string) {
  if (this.currentOrgId !== orgId) {
    this.currentOrgId = orgId
    this.expandedFolders = new Set()  // ← PROBLEMA: Limpa o estado expandido
    this.selectedItem = null
  }
}
```

**Fluxo do bug:**

```
1. Usuário acessa /wiki
   ↓
2. WikiSidebar monta com watch(activeOrgId, ..., { immediate: true })
   ↓
3. Watch dispara loadAll(orgId)
   ↓
4. loadAll() chama setCurrentOrg(orgId)
   ↓
5. Se currentOrgId era null → limpa expandedFolders
   ↓
6. Todas as pastas "fecham" (estado perdido)
```

**Por que `currentOrgId` pode ser null:**
- Primeira visita à página
- Navegação entre páginas pode resetar o store
- Refresh da página

### Solução Proposta

Mudar a estrutura de `expandedFolders` de um único `Set` para um `Record` por organização:

**Estado atual:**
```typescript
interface WikiState {
  expandedFolders: Set<string>  // Um único Set global
  // ...
}
```

**Estado proposto:**
```typescript
interface WikiState {
  expandedByOrg: Record<string, Set<string>>  // Um Set por organização
  // ...
}
```

### Arquivos a Modificar

| Arquivo | Mudança |
|---------|---------|
| `stores/wiki.ts` | Refatorar estado e actions |

### Implementação Detalhada

#### 1. Alterar interface WikiState

```typescript
// stores/wiki.ts - linha ~74
export interface WikiState {
  byOrg: Record<string, OrgWikiData>
  currentOrgId: string | null
  expandedByOrg: Record<string, Set<string>>  // MUDANÇA
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loadingByOrg: Record<string, boolean>
  homeNoteId: string | null
  dashboardNoteIds: string[]
  visitedThisSession: boolean
}
```

#### 2. Alterar estado inicial

```typescript
// stores/wiki.ts - linha ~185
state: (): WikiState => ({
  byOrg: {},
  currentOrgId: null,
  expandedByOrg: {},  // MUDANÇA
  selectedItem: null,
  loadingByOrg: {},
  homeNoteId: null,
  dashboardNoteIds: [],
  visitedThisSession: false,
}),
```

#### 3. Adicionar getter para expandedFolders

```typescript
// stores/wiki.ts - adicionar nos getters
expandedFolders(): Set<string> {
  if (!this.currentOrgId) return new Set()
  return this.expandedByOrg[this.currentOrgId] || new Set()
},
```

#### 4. Modificar setCurrentOrg

```typescript
// stores/wiki.ts - linha ~345
setCurrentOrg(orgId: string) {
  if (this.currentOrgId !== orgId) {
    this.currentOrgId = orgId
    // NÃO limpar expandedFolders - apenas inicializar se não existir
    if (!this.expandedByOrg[orgId]) {
      this.expandedByOrg[orgId] = new Set()
    }
    this.selectedItem = null
  }
},
```

#### 5. Modificar toggleFolder

```typescript
// stores/wiki.ts - linha ~838
toggleFolder(id: string) {
  if (!this.currentOrgId) return

  // Garantir que existe um Set para esta org
  if (!this.expandedByOrg[this.currentOrgId]) {
    this.expandedByOrg[this.currentOrgId] = new Set()
  }

  // Criar novo Set para garantir reatividade
  const currentSet = this.expandedByOrg[this.currentOrgId]
  const newSet = new Set(currentSet)

  if (newSet.has(id)) {
    newSet.delete(id)
  } else {
    newSet.add(id)
  }

  this.expandedByOrg[this.currentOrgId] = newSet
},
```

#### 6. Modificar expandToNote (se existir)

```typescript
// stores/wiki.ts - linha ~849
expandToNote(noteId: string) {
  if (!this.currentOrgId) return

  const note = this.notes.find(n => n.id === noteId)
  if (note?.folder) {
    if (!this.expandedByOrg[this.currentOrgId]) {
      this.expandedByOrg[this.currentOrgId] = new Set()
    }

    const newSet = new Set(this.expandedByOrg[this.currentOrgId])
    let currentId: string | null = note.folder

    while (currentId) {
      newSet.add(currentId)
      const folder = this.folders.find(f => f.id === currentId)
      currentId = folder?.parent || null
    }

    this.expandedByOrg[this.currentOrgId] = newSet
  }
},
```

### Teste de Validação

1. [ ] Acessar `/wiki` - pastas devem carregar
2. [ ] Clicar em uma pasta - deve expandir e mostrar conteúdo
3. [ ] Clicar novamente - deve colapsar
4. [ ] Navegar para outra página e voltar - estado deve persistir
5. [ ] Trocar de organização e voltar - cada org mantém seu estado
6. [ ] Refresh da página - estado pode resetar (aceitável por agora)

### Referências

- [UI_ARCHITECTURE.md - Seção 2.3](./UI_ARCHITECTURE.md#23-bug-do-wiki---pastas-não-abrem)
- [DEVFLOW_2.0_ANALYSIS.md - Seção 2.4](./DEVFLOW_2.0_ANALYSIS.md#24-wiki--notes)

---

## T002 - Desabilitar feature de Chat

| Campo | Valor |
|-------|-------|
| **Prioridade** | 🟡 Média |
| **Tipo** | Feature toggle |
| **Estimativa** | 15 min |
| **Feature** | Chat |
| **Status** | Pendente |

### Descrição

A feature de Chat (integração com Matrix) não foi migrada para o Nuxt 3. Atualmente existe apenas como placeholder. Para evitar confusão do usuário, devemos:

1. Remover o toggle de Chat das configurações
2. Remover ou esconder o link de Chat da navegação
3. Manter os arquivos para implementação futura

### Estado Atual

**Arquivos existentes (manter para futuro):**
- `pages/chat/[id].vue` - Página placeholder
- `components/chat/JitsiMeet.vue` - Componente de vídeo
- `components/ChatJitsiMeet.vue` - Wrapper

**Toggle nas settings:**
- `pages/settings/index.vue` - Linha 75-89 tem toggle "Chat"

**Navegação:**
- Verificar se há link para chat em `components/Nav.vue` ou `components/Sidebar.vue`

### Arquivos a Modificar

| Arquivo | Mudança |
|---------|---------|
| `pages/settings/index.vue` | Remover seção de toggle do Chat |
| `components/Nav.vue` | Verificar/remover link de chat |
| `components/Sidebar.vue` | Verificar/remover link de chat |
| `composables/useFeatures.ts` | Opcional: definir `chatEnabled: false` como default |

### Implementação Detalhada

#### 1. Remover toggle de Chat das Settings

**Arquivo:** `pages/settings/index.vue`

Remover ou comentar o bloco (linhas ~69-90):

```vue
<!-- REMOVER ESTE BLOCO -->
<div class="setting-item">
  <div class="setting-info">
    <span class="setting-label">Chat</span>
    <span class="setting-desc">
      Habilitar chat Matrix
      <span v-if="chatSettingSource !== 'user'" class="setting-source">
        ({{ chatSettingSource === 'organization' ? 'configuracao da org' : 'padrao' }})
      </span>
    </span>
  </div>
  <ToggleSwitch
    :model-value="userChatEnabled"
    @update:model-value="updateUserSetting('chatEnabled', $event)"
  />
</div>
```

Também remover código relacionado no `<script>`:
- `userChatEnabled` computed
- `chatSettingSource` computed
- Import de `isChatEnabled` do useFeatures (se não usado em outro lugar)

#### 2. Verificar navegação

Buscar por links para `/chat` em:
- `components/Nav.vue`
- `components/Sidebar.vue`
- `components/Header.vue`

Se encontrar, remover ou envolver com `v-if="false"` para manter código.

#### 3. (Opcional) Forçar chatEnabled = false

**Arquivo:** `composables/useFeatures.ts`

```typescript
// Garantir que chat está sempre desabilitado
const isChatEnabled = computed(() => false)
```

### Decisões de Design

| Decisão | Escolha | Razão |
|---------|---------|-------|
| Deletar arquivos de chat? | **Não** | Preservar para implementação futura |
| Remover rotas? | **Não** | Página pode mostrar "Em breve" se acessada diretamente |
| Remover da navegação? | **Sim** | Evitar confusão do usuário |
| Manter useFeatures? | **Sim** | Útil para outras features |

### Teste de Validação

1. [ ] Página de Settings não mostra toggle de Chat
2. [ ] Navegação não mostra link para Chat
3. [ ] Acessar `/chat/123` diretamente - deve funcionar (pode mostrar placeholder)
4. [ ] Build de produção funciona sem erros

### Referências

- [DEVFLOW_2.0_ANALYSIS.md - Seção 2.5](./DEVFLOW_2.0_ANALYSIS.md#25-chat--comunicação)

---

## Tarefas Pendentes (a detalhar)

### Bugs e Correções
- [ ] T003 - Remover console.logs de produção (97 ocorrências)
- [ ] T004 - Verificar OAuth GitHub funciona

### Qualidade de Código
- [ ] T005 - Refatorar CardForm.vue (1283 linhas → sub-componentes)
- [ ] T006 - Refatorar OrganizationInfo.vue (633 linhas → sub-componentes)
- [ ] T007 - Melhorar tipagem TypeScript (remover `any`)
- [ ] T008 - Alinhar time.ts store com padrão de cards.ts (byOrg)

### UI/UX
- [ ] T009 - Block editor polish
- [ ] T010 - Verificar responsividade mobile
- [ ] T011 - Loading states consistentes
- [ ] T012 - Empty states em todas as listas

### Infraestrutura
- [ ] T013 - Configurar Playwright para testes E2E
- [ ] T014 - Testes visuais das páginas principais
- [ ] T015 - Build de produção e deploy

### Componentes Base
- [ ] T016 - Criar BaseDialog.vue
- [ ] T017 - Criar DataState.vue (loading/empty/error)
- [ ] T018 - Criar EmptyState.vue
- [ ] T019 - Criar PageHeader.vue

---

## Legenda

| Prioridade | Significado |
|------------|-------------|
| 🔴 Alta | Bloqueia uso normal da aplicação |
| 🟡 Média | Importante mas não bloqueia |
| 🟢 Baixa | Melhoria, pode esperar |

| Status | Significado |
|--------|-------------|
| Pendente | Não iniciado |
| Em progresso | Sendo trabalhado |
| Em revisão | Aguardando validação |
| Concluído | Finalizado e testado |

