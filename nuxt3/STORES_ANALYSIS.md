# DevFlow 2.0 - Análise de Stores e Fluxos de Dados

> **Data:** Janeiro 2025
> **Propósito:** Documentar arquitetura de estado, identificar problemas e propor melhorias

**Documentos relacionados:**
- [Análise de Migração](./DEVFLOW_2.0_ANALYSIS.md)
- [Plano de Tarefas](./TASKS.md)
- [Arquitetura de UI](./UI_ARCHITECTURE.md)

---

## 1. Visão Geral das Stores

### Inventário

| Store | Arquivo | Linhas | Responsabilidade |
|-------|---------|--------|------------------|
| `main` | `stores/main.ts` | 214 | Organização atual, delegação para outras stores |
| `cards` | `stores/entities/cards.ts` | 375 | Cards do Kanban (por org) |
| `projects` | `stores/entities/projects.ts` | 171 | Projetos (por org) |
| `time` | `stores/time.ts` | 280 | Time entries (flat, não por org!) |
| `wiki` | `stores/wiki.ts` | 1083 | Wiki: folders, notes, UI state |

### Hierarquia de Dependências

```
                    ┌─────────────┐
                    │  main.ts    │
                    │ (214 lines) │
                    └──────┬──────┘
                           │ delega para
              ┌────────────┼────────────┐
              ▼            ▼            ▼
       ┌──────────┐  ┌──────────┐  ┌──────────┐
       │ cards.ts │  │projects.ts│  │ time.ts  │
       │(375 lines)│  │(171 lines)│  │(280 lines)│
       └──────────┘  └──────────┘  └──────────┘
              │            │
              │  usa       │  usa
              ▼            ▼
       ┌─────────────────────────┐
       │   useDatabase.ts        │
       │   (IndexedDB/Dexie)     │
       └─────────────────────────┘

       ┌──────────┐
       │ wiki.ts  │  (independente, não delegada)
       │(1083 lines)│
       └──────────┘
              │
              │  usa
              ▼
       ┌─────────────────────────┐
       │   useDatabase.ts        │
       └─────────────────────────┘
```

---

## 2. Análise Detalhada por Store

### 2.1 Main Store (`stores/main.ts`)

**Responsabilidades:**
- Armazenar organização atual
- Armazenar membros da organização
- Delegar acesso a cards e projects para stores específicas
- Gerenciar estado de chat (legacy)

**Estado:**
```typescript
interface MainState {
  organization: Organization | null  // Org atual
  members: any[]                      // Membros da org atual
  clientPrepared: boolean             // Matrix (legacy)
  activeRoom: string | null           // Chat room (legacy)
  showVideoCall: boolean              // Jitsi (legacy)
  organizationInvite: string | null   // Convite pendente
}
```

**Getters (delegam para outras stores):**
- `cards` → `cardsStore.getCards(orgId)`
- `projects` → `projectsStore.getProjects(orgId)`
- `cardsByProject` → `cardsStore.getCardsByProject(orgId, projectId)`
- `cardsByStatus` → `cardsStore.getCardsByStatus(orgId, status)`

**Actions principais:**
- `setOrganization(org)` - Define org e salva em localStorage
- `loadOrganization(id)` - Busca org da API + carrega projetos
- `switchOrganization(org)` - Troca org (não-bloqueante)
- `loadCards()` → `cardsStore.loadCards(orgId)`
- `loadProjects()` → `projectsStore.loadProjects(orgId)`
- `activateDefaultOrganization()` - Usa localStorage ou primeira org

**Onde é usada:** 32 arquivos (praticamente todo o app)

**Problemas:**
1. `members: any[]` - Sem tipagem
2. Estados de chat não são usados (legacy)
3. Console.logs de performance (3 ocorrências)

---

### 2.2 Cards Store (`stores/entities/cards.ts`)

**Responsabilidades:**
- Gerenciar cards do Kanban por organização
- Cache com IndexedDB
- CRUD com optimistic updates

**Estado:**
```typescript
interface CardState {
  byOrg: Record<string, {
    cards: DBCard[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
}
```

**Padrão de cache (BOM):**
```
1. loadCards(orgId)
   │
   ├─► Se não tem dados → Tenta IndexedDB
   │
   ├─► Se stale (>5min) ou force:
   │     ├─► Se tem cache → fetchCards em background (não bloqueia)
   │     └─► Se não tem cache → await fetchCards (bloqueia)
   │
   └─► Se fresh → Usa cache
```

**Optimistic updates (BOM):**
- `createCard` - Cria com tempId, substitui com serverId
- `updateCard` - Aplica update local, rollback se erro
- `deleteCard` - Remove local, restaura se erro
- `reorderCards` - Reordena local, rollback se erro

**Onde é usada:**
- `pages/projects/index.vue`
- `pages/projects/[id].vue`
- `pages/admin/index.vue`
- `stores/main.ts` (via delegação)

**Problemas:**
1. **14 console.logs de debug** - Precisa limpar
2. Tipos `DBCard` vêm de `useDatabase` - OK

---

### 2.3 Projects Store (`stores/entities/projects.ts`)

**Responsabilidades:**
- Gerenciar projetos por organização
- Cache com IndexedDB
- CRUD com optimistic updates

**Estado:**
```typescript
interface ProjectState {
  byOrg: Record<string, {
    projects: DBProject[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
}
```

**Padrão:** Idêntico ao cards store (BOM - consistente)

**Onde é usada:**
- `pages/projects/index.vue`
- `pages/projects/[id].vue`
- `stores/main.ts` (via delegação)

**Problemas:**
1. Console.log na linha 86

---

### 2.4 Time Store (`stores/time.ts`)

**Responsabilidades:**
- Gerenciar time entries
- Timer ativo
- Projetos e cards para dropdowns

**Estado:**
```typescript
interface TimeState {
  entries: TimeEntry[]        // ⚠️ FLAT - não por org!
  activeEntry: TimeEntry | null
  projects: Project[]         // ⚠️ DUPLICADO - também tem no projectsStore
  cards: Card[]               // ⚠️ DUPLICADO - também tem no cardsStore
  loadingProjects: boolean
  loadingCards: boolean
  elapsedSeconds: number
}
```

**Problemas SÉRIOS:**

1. **Estrutura flat vs byOrg:**
   ```typescript
   // time.ts usa:
   entries: TimeEntry[]  // FLAT

   // cards.ts usa:
   byOrg: Record<string, { cards: DBCard[] }>  // POR ORG
   ```

   **Consequência:** Se usuário trocar de org, entries antigas podem aparecer até refresh.

2. **Duplicação de dados:**
   ```typescript
   // time.ts tem:
   projects: Project[]
   cards: Card[]

   // Mas já existem:
   projectsStore.byOrg[orgId].projects
   cardsStore.byOrg[orgId].cards
   ```

   **Consequência:** Dados podem ficar dessincronizados.

3. **fetchProjects/fetchCards duplicados:**
   ```typescript
   // time.ts
   async fetchProjects(organizationId?: string) {
     this.projects = await $fetch<Project[]>('/api/projects')
   }

   // Deveria usar:
   const projectsStore = useProjectsStore()
   projectsStore.getProjects(orgId)
   ```

4. **Sem IndexedDB cache**

5. **Sem optimistic updates**

**Onde é usada:**
- `pages/time/index.vue`
- `components/CompactTimerInput.vue`
- `components/TimeTrackerHeader.vue`
- `components/TimelineView.vue`
- `components/TimeEntryForm.vue`
- `components/TimeEntriesPanel.vue`
- `components/Header.vue`

**Problemas menores:**
- 2 console.logs
- `getAuthHeaders()` duplicado (também existe em useAuth)
- Interfaces com `any` (cardId, projectId, userId)

---

### 2.5 Wiki Store (`stores/wiki.ts`)

**Responsabilidades:**
- Gerenciar folders e notes por organização
- Estado de UI (expandedFolders, selectedItem)
- Cache com IndexedDB
- CRUD com optimistic updates
- Home note, dashboard notes

**Estado:**
```typescript
interface WikiState {
  byOrg: Record<string, OrgWikiData>  // Dados por org (BOM)
  currentOrgId: string | null          // Org atual
  expandedFolders: Set<string>         // ⚠️ GLOBAL - não por org!
  selectedItem: { type; id } | null    // Item selecionado
  loadingByOrg: Record<string, boolean>
  homeNoteId: string | null            // Home note
  dashboardNoteIds: string[]           // Dashboard notes
  visitedThisSession: boolean          // Flag de visita
}
```

**Problemas SÉRIOS:**

1. **expandedFolders é global, deveria ser por org:**
   ```typescript
   // Atual:
   expandedFolders: Set<string>

   // Problema em setCurrentOrg():
   setCurrentOrg(orgId: string) {
     if (this.currentOrgId !== orgId) {
       this.expandedFolders = new Set()  // LIMPA TUDO!
     }
   }

   // Deveria ser:
   expandedByOrg: Record<string, Set<string>>
   ```

   **Este é o BUG que causa pastas não abrirem!**

2. **Store muito grande (1083 linhas):**
   - 66 linhas de interfaces
   - 57 linhas de funções de conversão
   - 134 linhas de getters
   - ~750 linhas de actions

   **Sugestão:** Separar em módulos menores:
   - `wiki/state.ts` - interfaces e estado inicial
   - `wiki/folders.ts` - actions de folders
   - `wiki/notes.ts` - actions de notes
   - `wiki/ui.ts` - actions de UI (expand, select, etc)

3. **Muitos console.logs:**
   - 6 ocorrências (linhas 717-754)

4. **Getters complexos demais:**
   ```typescript
   rootNotes(): INote[] {
     // Itera todas as pastas para achar notas órfãs
     const notesInFolders = new Set<string>()
     for (const folder of this.folders) {
       for (const child of folder.children || []) {
         if (child.itemType === 'note') {
           notesInFolders.add(child.item)
         }
       }
     }
     return this.notes.filter(...)
   }
   ```

   **Problema:** O(n*m) em cada acesso, poderia cachear.

5. **Dependência de currentOrgId nos getters:**
   ```typescript
   folders: (state): IFolder[] => {
     if (!state.currentOrgId) return []  // Retorna vazio se não tem org
     return state.byOrg[state.currentOrgId]?.folders || []
   }
   ```

   **Se currentOrgId não estiver setado, retorna arrays vazios.**

**Onde é usada:**
- `pages/wiki/index.vue`
- `pages/wiki/[id].vue`
- `pages/admin/index.vue`
- `components/wiki/WikiSidebar.vue`
- `components/wiki/FolderTreeItem.vue`
- `components/wiki/NoteTreeItem.vue`
- `components/wiki/WikiMentions.vue`

---

## 3. Fluxos de Dados

### 3.1 Fluxo de Inicialização do App

```
App inicia
    │
    ▼
layouts/default.vue monta
    │
    ├─► useAuth().initAuth()
    │       └─► Busca /api/auth/me
    │
    └─► Se autenticado:
            │
            ▼
        mainStore.activateDefaultOrganization()
            │
            ├─► Lê localStorage('lastActiveOrgId')
            │
            └─► mainStore.loadOrganization(orgId)
                    │
                    ├─► $fetch('/api/organizations/{id}')
                    │
                    └─► mainStore.loadProjects()
                            │
                            └─► projectsStore.loadProjects(orgId)
                                    │
                                    ├─► IndexedDB.getProjects(orgId)
                                    │
                                    └─► $fetch('/api/projects')
```

### 3.2 Fluxo de Troca de Organização

```
Header: usuário clica em outra org
    │
    ▼
mainStore.switchOrganization(org)
    │
    ├─► setOrganization(org)
    │       └─► localStorage('lastActiveOrgId', orgId)
    │
    ├─► loadProjects() [background]
    │       └─► projectsStore.loadProjects(orgId)
    │
    └─► loadCards() [background]
            └─► cardsStore.loadCards(orgId)

⚠️ PROBLEMA: timeStore e wikiStore NÃO são atualizados automaticamente!
    │
    └─► Páginas precisam reagir manualmente via watch
```

### 3.3 Fluxo da Página de Projetos

```
pages/projects/index.vue monta
    │
    ├─► mainStore.organization (computed)
    │
    ├─► watch(activeOrgId) { immediate: true }
    │       │
    │       └─► cardsStore.loadCards(orgId)
    │
    └─► mainStore.projects (getter delegado)
            │
            └─► projectsStore.getProjects(orgId)
```

### 3.4 Fluxo da Página de Time Tracking

```
pages/time/index.vue monta
    │
    ├─► mainStore.organization (computed)
    │
    ├─► watch(orgId) { immediate: true }
    │       │
    │       └─► loadTimeData()
    │               │
    │               ├─► timeStore.fetchEntries({ organizationId })
    │               │
    │               ├─► timeStore.fetchProjects(organizationId)
    │               │       └─► ⚠️ DUPLICADO - não usa projectsStore!
    │               │
    │               └─► timeStore.fetchCards(organizationId)
    │                       └─► ⚠️ DUPLICADO - não usa cardsStore!
    │
    └─► timeStore.entries (não filtrado por org!)
            └─► ⚠️ Se trocar org, pode mostrar entries antigas
```

### 3.5 Fluxo da Wiki

```
pages/wiki/[id].vue monta
    │
    ├─► route.params.id (noteId)
    │
    ├─► watch(noteId) { immediate: true }
    │       │
    │       └─► loadNote(noteId)
    │               │
    │               └─► wikiStore.fetchNote(noteId)
    │
    └─► wikiStore.notes.find(n => n.id === noteId)


WikiSidebar.vue
    │
    ├─► watch(activeOrgId) { immediate: true }
    │       │
    │       └─► wikiStore.loadAll(orgId)
    │               │
    │               └─► setCurrentOrg(orgId)
    │                       │
    │                       └─► ⚠️ LIMPA expandedFolders!
    │
    └─► wikiStore.rootFolders (getter)
    └─► wikiStore.rootNotes (getter)
```

---

## 4. Problemas Identificados (Resumo)

### 4.1 Críticos

| ID | Problema | Store | Impacto |
|----|----------|-------|---------|
| P1 | `expandedFolders` global limpa ao trocar org | wiki | Pastas não abrem |
| P2 | `time.entries` flat, não por org | time | Dados de outras orgs podem aparecer |
| P3 | Duplicação projects/cards no timeStore | time | Dados dessincronizados |

### 4.2 Importantes

| ID | Problema | Store | Impacto |
|----|----------|-------|---------|
| P4 | Console.logs em produção | todos | ~25 total |
| P5 | Wiki store muito grande | wiki | Difícil manutenção |
| P6 | Getters O(n*m) sem cache | wiki | Performance |
| P7 | Sem IndexedDB no time store | time | Sem cache offline |

### 4.3 Menores

| ID | Problema | Store | Impacto |
|----|----------|-------|---------|
| P8 | Interfaces com `any` | time | Sem type safety |
| P9 | `getAuthHeaders()` duplicado | time | Código repetido |
| P10 | Estados de chat não usados | main | Código morto |

---

## 5. Proposta de Refatoração

### 5.1 Time Store - Alinhar com padrão de cards/projects

```typescript
// stores/time.ts - PROPOSTA

interface TimeState {
  byOrg: Record<string, {
    entries: TimeEntry[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
  activeEntry: TimeEntry | null  // Global - só pode ter um timer ativo
  elapsedSeconds: number
}

// Remover:
// - projects: Project[]  → usar projectsStore
// - cards: Card[]        → usar cardsStore
// - loadingProjects      → não necessário
// - loadingCards         → não necessário
```

### 5.2 Wiki Store - Corrigir expandedFolders

```typescript
// stores/wiki.ts - PROPOSTA

interface WikiState {
  byOrg: Record<string, OrgWikiData>
  currentOrgId: string | null
  expandedByOrg: Record<string, Set<string>>  // MUDANÇA: por org
  selectedItem: { type; id } | null
  loadingByOrg: Record<string, boolean>
  // ...
}

// Getter
expandedFolders(): Set<string> {
  if (!this.currentOrgId) return new Set()
  return this.expandedByOrg[this.currentOrgId] || new Set()
}

// setCurrentOrg NÃO limpa mais
setCurrentOrg(orgId: string) {
  if (this.currentOrgId !== orgId) {
    this.currentOrgId = orgId
    if (!this.expandedByOrg[orgId]) {
      this.expandedByOrg[orgId] = new Set()
    }
    this.selectedItem = null
  }
}
```

### 5.3 Wiki Store - Dividir em módulos

```
stores/
├── wiki/
│   ├── index.ts         # Re-exporta tudo
│   ├── types.ts         # Interfaces
│   ├── state.ts         # Estado inicial
│   ├── getters.ts       # Getters
│   ├── folders.ts       # Actions de folders
│   ├── notes.ts         # Actions de notes
│   └── ui.ts            # Actions de UI
│
└── wiki.ts              # (manter para compatibilidade, re-exporta)
```

### 5.4 Main Store - Limpar estados legacy

```typescript
// stores/main.ts - PROPOSTA

interface MainState {
  organization: Organization | null
  members: Member[]  // Tipar corretamente
  organizationInvite: string | null
  // REMOVER:
  // clientPrepared: boolean   // Chat legacy
  // activeRoom: string | null // Chat legacy
  // showVideoCall: boolean    // Chat legacy
}
```

---

## 6. Matriz de Uso das Stores

| Página/Componente | main | cards | projects | time | wiki |
|-------------------|------|-------|----------|------|------|
| layouts/default.vue | ✓ | | | | |
| pages/index.vue | | | | | |
| pages/login.vue | ✓ | | | | |
| pages/register.vue | ✓ | | | | |
| pages/projects/index.vue | ✓ | ✓ | ✓ | | |
| pages/projects/[id].vue | ✓ | ✓ | ✓ | | |
| pages/projects/archived.vue | ✓ | | | | |
| pages/time/index.vue | ✓ | | | ✓ | |
| pages/wiki/index.vue | ✓ | | | | ✓ |
| pages/wiki/[id].vue | ✓ | | | | ✓ |
| pages/admin/index.vue | ✓ | ✓ | | | ✓ |
| pages/chat/[id].vue | ✓ | | | | |
| pages/organizations/*.vue | ✓ | | | | |
| pages/pessoas/*.vue | ✓ | | | | |
| components/Header.vue | ✓ | | | ✓ | |
| components/Kanban*.vue | ✓ | | | | |
| components/Time*.vue | ✓ | | | ✓ | |
| components/wiki/*.vue | ✓ | | | | ✓ |
| components/form/CardForm.vue | ✓ | | | | |
| components/Organizations*.vue | ✓ | | | | |

---

## 7. Próximos Passos

### Fase 1: Correções Críticas
1. [ ] **T001** - Corrigir `expandedFolders` no wiki store
2. [ ] **T0XX** - Refatorar time store para usar padrão `byOrg`
3. [ ] **T0XX** - Time store: usar projectsStore/cardsStore em vez de duplicar

### Fase 2: Limpeza
4. [ ] Remover console.logs (~25 ocorrências)
5. [ ] Remover estados de chat do main store
6. [ ] Remover `getAuthHeaders()` duplicado do time store

### Fase 3: Refatoração
7. [ ] Dividir wiki store em módulos
8. [ ] Adicionar IndexedDB ao time store
9. [ ] Melhorar tipagem (remover `any`)

---

## Discussão

_Espaço para notas..._

