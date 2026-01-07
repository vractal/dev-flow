# DevFlow 2.0 - Arquitetura de UI e Padrões

> **Data:** Janeiro 2025
> **Status:** Documento de planejamento

**Documentos relacionados:**
- [Plano de Tarefas](./TASKS.md) ← **Ações a executar**
- [Análise de Migração](./DEVFLOW_2.0_ANALYSIS.md)

---

## 1. Padrões Atuais

### 1.1 Stack de UI

| Tecnologia | Uso |
|------------|-----|
| **Vue 3** | Framework principal |
| **Composition API** | `<script setup lang="ts">` em todos os componentes |
| **PrimeVue** | Biblioteca de componentes base |
| **SCSS** | Estilos com variáveis CSS |
| **Pinia** | State management |

### 1.2 Sistema de Temas

**Variáveis CSS definidas em `assets/css/main.scss`:**

```scss
:root {
  // Backgrounds
  --app-bg-primary: #0d1117;
  --app-bg-secondary: #161b22;
  --app-bg-tertiary: #21262d;

  // Text
  --app-text-primary: #f0f6fc;
  --app-text-secondary: #c9d1d9;
  --app-text-muted: #8b949e;

  // Borders
  --app-border-color: #30363d;
  --app-border-hover: #484f58;

  // Primary (accent color - customizável)
  --app-primary: var(--accent-color, #02d35f);
  --app-primary-bg: rgba(var(--accent-rgb), 0.1);

  // Semantic colors
  --app-success: #3fb950;
  --app-warning: #d29922;
  --app-danger: #f85149;
  --app-info: #58a6ff;
}
```

**Temas suportados:**
- Dark (padrão)
- Light

**Cores de destaque customizáveis:**
- Green (padrão)
- Blue
- Purple
- Orange
- Pink
- Cyan

### 1.3 Componentes PrimeVue Utilizados

| Componente | Uso | Arquivo Exemplo |
|------------|-----|-----------------|
| `Button` | Botões primários/secundários | Todos |
| `Dialog` | Modais | `WikiSidebar.vue`, `CardForm.vue` |
| `SelectButton` | Toggle groups | `settings/index.vue` |
| `ToggleSwitch` | On/off switches | `OrganizationInfo.vue` |
| `Checkbox` | Checkboxes | `WikiSidebar.vue` |
| `InputText` | Inputs de texto | Forms |
| `Textarea` | Áreas de texto | `CardForm.vue` |
| `Dropdown` | Selects | `CompactTimerInput.vue` |
| `ProgressSpinner` | Loading | Vários |
| `Menu` | Context menus | - |
| `Toast` | Notificações | - |

### 1.4 Estrutura de Componentes Atual

```
components/
├── Layout
│   ├── Header.vue          # Header global com org selector
│   ├── Sidebar.vue         # Navegação lateral
│   ├── Nav.vue             # Links de navegação
│   └── Logo.vue            # Logo do app
│
├── Forms
│   ├── form/CardForm.vue   # Form de card (MUITO GRANDE - 1283 linhas)
│   ├── form/ProjectForm.vue
│   └── form/CommentForm.vue
│
├── Kanban
│   ├── Kanban.vue          # Board completo
│   └── KanbanCard.vue      # Card individual
│
├── Time Tracking
│   ├── CompactTimerInput.vue
│   ├── TimeEntryForm.vue
│   ├── TimeTrackerHeader.vue
│   ├── TimelineView.vue
│   ├── TimeGraphLast7Days.vue
│   └── TimeGraphProjects.vue
│
├── Wiki
│   ├── wiki/WikiSidebar.vue    # Sidebar completa
│   ├── wiki/FolderTreeItem.vue # Item de pasta (recursivo)
│   ├── wiki/NoteTreeItem.vue   # Item de nota
│   ├── wiki/BlockEditor.vue    # Editor de blocos
│   └── wiki/WikiMentions.vue   # Dropdown de menções
│
├── Organizations
│   ├── organizations/OrganizationInfo.vue  # Info + edit (GRANDE - 633 linhas)
│   └── organizations/OrganizationsList.vue
│
└── Shared
    ├── AppAvatar.vue
    ├── Upload.vue
    ├── Comments.vue
    └── BarChart.vue
```

### 1.5 Padrões de Código Atuais

#### Componente típico:

```vue
<template>
  <div class="component-name">
    <!-- conteúdo -->
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'

// Props tipados
const props = defineProps<{
  item: ItemType
  disabled?: boolean
}>()

// Emits tipados
const emit = defineEmits<{
  'update': [value: string]
  'close': []
}>()

// Stores
const mainStore = useMainStore()

// Refs
const loading = ref(false)

// Computeds
const isActive = computed(() => ...)

// Functions
function handleClick() { ... }

// Lifecycle
onMounted(() => { ... })
</script>

<style scoped>
.component-name {
  /* Usar variáveis CSS */
  background: var(--app-bg-secondary);
  color: var(--app-text-secondary);
}
</style>
```

#### Modais (padrão atual com Teleport):

```vue
<Teleport to="body">
  <Transition name="modal">
    <div v-if="visible" class="modal-overlay" @click.self="close">
      <div class="modal-content">
        <!-- conteúdo -->
      </div>
    </div>
  </Transition>
</Teleport>
```

#### Modais com PrimeVue Dialog:

```vue
<Dialog
  v-model:visible="showDialog"
  modal
  header="Título"
  :style="{ width: '400px' }"
  class="dark-dialog"
>
  <!-- conteúdo -->
  <template #footer>
    <Button label="Cancelar" text @click="showDialog = false" />
    <Button label="Salvar" @click="save" />
  </template>
</Dialog>
```

### 1.6 Stores (Pinia)

**Padrão de store com cache por organização:**

```typescript
// stores/entities/cards.ts
interface CardState {
  byOrg: Record<string, OrgCards>
  loadingByOrg: Record<string, boolean>
}

export const useCardsStore = defineStore('cards', {
  state: (): CardState => ({
    byOrg: {},
    loadingByOrg: {},
  }),

  getters: {
    getCards: (state) => (orgId: string) => {
      return state.byOrg[orgId]?.cards || []
    },
  },

  actions: {
    async loadCards(orgId: string, force = false) {
      // 1. Check cache
      // 2. Load from IndexedDB if available
      // 3. Fetch from API if stale
    },
  },
})
```

### 1.7 Composables

| Composable | Responsabilidade |
|------------|------------------|
| `useAuth` | Autenticação, user, tokens |
| `useApi` | HTTP client com auth headers |
| `useDatabase` | IndexedDB (Dexie) para cache |
| `useFeatures` | Feature flags |
| `useUserPreferences` | Tema, accent color, preferências |

---

## 2. Problemas Identificados

### 2.1 Componentes Muito Grandes

| Componente | Linhas | Problema |
|------------|--------|----------|
| `CardForm.vue` | **1283** | Faz tudo: form, members, tags, comments, files |
| `wiki/[id].vue` | 1138 | Página complexa mas aceitável |
| `stores/wiki.ts` | 1083 | Muitas actions, difícil de manter |
| `BlockEditor.vue` | 977 | Editor complexo, aceitável |
| `WikiSidebar.vue` | 905 | Inclui dialogs inline |
| `OrganizationInfo.vue` | 633 | Avatar + form + stats + settings + invite |

### 2.2 Inconsistências

1. **Modais**: Alguns usam Teleport custom, outros usam PrimeVue Dialog
2. **Loading states**: Alguns usam ProgressSpinner, outros não têm
3. **Error handling**: Inconsistente entre componentes
4. **Tipagem**: Muitos `any` em vez de tipos específicos

### 2.3 Bug do Wiki - Pastas não abrem

**Causa raiz identificada:**

```typescript
// stores/wiki.ts linha 345-350
setCurrentOrg(orgId: string) {
  if (this.currentOrgId !== orgId) {
    this.currentOrgId = orgId
    this.expandedFolders = new Set()  // <-- LIMPA expandedFolders!
    this.selectedItem = null
  }
}
```

**Problema:** Quando `loadAll(orgId)` é chamado:
1. Chama `setCurrentOrg(orgId)`
2. Se `currentOrgId` for diferente (ou null), limpa `expandedFolders`
3. O watch em `WikiSidebar` tem `immediate: true`, então dispara logo no mount
4. Se o usuário trocar de página e voltar, o `currentOrgId` pode ter sido resetado

**Solução proposta:**
1. Persistir `expandedFolders` por organização: `expandedByOrg: Record<string, Set<string>>`
2. Ou usar localStorage para persistir estado expandido
3. Não limpar `expandedFolders` se já é a mesma org

---

## 3. Arquitetura Proposta

### 3.1 Estrutura de Componentes Sugerida

```
components/
├── base/                      # Componentes base (wrappers do PrimeVue)
│   ├── BaseButton.vue
│   ├── BaseDialog.vue         # Dialog padronizado
│   ├── BaseInput.vue
│   ├── BaseSelect.vue
│   └── BaseLoading.vue
│
├── layout/
│   ├── AppHeader.vue
│   ├── AppSidebar.vue
│   ├── AppNav.vue
│   └── AppLogo.vue
│
├── shared/                    # Componentes reutilizáveis
│   ├── Avatar.vue
│   ├── EmptyState.vue
│   ├── LoadingState.vue
│   ├── ErrorState.vue
│   ├── ConfirmDialog.vue
│   └── PageHeader.vue
│
├── forms/                     # Componentes de formulário
│   ├── FormField.vue          # Label + input + error
│   ├── MembersSelect.vue
│   ├── TagsInput.vue
│   ├── ProjectSelect.vue
│   └── DateTimePicker.vue
│
├── cards/                     # Feature: Kanban
│   ├── CardForm.vue           # Simplificado
│   ├── CardFormSections/      # Sub-componentes
│   │   ├── CardBasicInfo.vue
│   │   ├── CardMembers.vue
│   │   ├── CardTags.vue
│   │   ├── CardComments.vue
│   │   └── CardAttachments.vue
│   ├── Kanban.vue
│   └── KanbanCard.vue
│
├── time/                      # Feature: Time Tracking
│   ├── TimerInput.vue
│   ├── TimeEntryForm.vue
│   ├── TimeStats.vue
│   ├── TimelineView.vue
│   └── TimeCharts/
│       ├── Last7DaysChart.vue
│       └── ProjectsChart.vue
│
├── wiki/                      # Feature: Wiki
│   ├── WikiSidebar.vue        # Simplificado
│   ├── WikiTree/
│   │   ├── TreeFolder.vue
│   │   ├── TreeNote.vue
│   │   └── TreeItem.vue
│   ├── WikiEditor/
│   │   ├── MarkdownEditor.vue
│   │   ├── BlockEditor.vue
│   │   └── EditorToolbar.vue
│   └── WikiDialogs/
│       ├── NewNoteDialog.vue
│       ├── NewFolderDialog.vue
│       └── WelcomeDialog.vue
│
└── organizations/             # Feature: Organizations
    ├── OrgInfo.vue            # Simplificado
    ├── OrgSections/
    │   ├── OrgAvatar.vue
    │   ├── OrgStats.vue
    │   ├── OrgSettings.vue
    │   └── OrgInvite.vue
    └── OrgList.vue
```

### 3.2 Padrão de Modal Unificado

Criar um componente base `BaseDialog`:

```vue
<!-- components/base/BaseDialog.vue -->
<template>
  <Dialog
    v-model:visible="internalVisible"
    modal
    :header="title"
    :style="{ width }"
    :class="['app-dialog', dialogClass]"
    :closable="closable"
    :draggable="false"
  >
    <slot />

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <template v-else-if="showDefaultFooter" #footer>
      <Button v-if="showCancel" label="Cancelar" text @click="cancel" />
      <Button :label="confirmLabel" :loading="loading" @click="confirm" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  visible: boolean
  title?: string
  width?: string
  confirmLabel?: string
  showCancel?: boolean
  showDefaultFooter?: boolean
  closable?: boolean
  loading?: boolean
  dialogClass?: string
}>(), {
  title: '',
  width: '450px',
  confirmLabel: 'Confirmar',
  showCancel: true,
  showDefaultFooter: true,
  closable: true,
  loading: false,
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'confirm': []
  'cancel': []
}>()

const internalVisible = computed({
  get: () => props.visible,
  set: (v) => emit('update:visible', v),
})

function confirm() { emit('confirm') }
function cancel() { emit('update:visible', false); emit('cancel') }
</script>
```

### 3.3 Padrão de Empty/Loading/Error States

```vue
<!-- components/shared/DataState.vue -->
<template>
  <div class="data-state">
    <!-- Loading -->
    <div v-if="loading" class="state-loading">
      <ProgressSpinner />
      <span v-if="loadingText">{{ loadingText }}</span>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="state-error">
      <i class="pi pi-exclamation-triangle" />
      <p>{{ error }}</p>
      <Button v-if="showRetry" label="Tentar novamente" @click="$emit('retry')" />
    </div>

    <!-- Empty -->
    <div v-else-if="empty" class="state-empty">
      <i :class="emptyIcon" />
      <p>{{ emptyTitle }}</p>
      <small v-if="emptyDescription">{{ emptyDescription }}</small>
      <slot name="empty-action" />
    </div>

    <!-- Content -->
    <slot v-else />
  </div>
</template>
```

### 3.4 Refatoração do CardForm

Dividir em sub-componentes:

```vue
<!-- components/cards/CardForm.vue (simplificado) -->
<template>
  <div class="card-form">
    <CardBasicInfo v-model="form" :projects="projects" />
    <CardMembers v-model="form.members" :available-members="members" />
    <CardTags v-model="form.tags" />
    <CardDates v-model:start="form.startDate" v-model:due="form.dueDate" />
    <CardDescription v-model="form.description" />
    <CardComments v-if="isEditing" :card-id="cardId" />
    <CardAttachments v-if="isEditing" :card-id="cardId" />
  </div>
</template>
```

### 3.5 Stores - Padrão Recomendado

```typescript
// Padrão de store por feature
interface FeatureState {
  // Dados por organização
  byOrg: Record<string, {
    items: Item[]
    loadedAt: number | null
  }>

  // Estado de loading por org
  loadingByOrg: Record<string, boolean>

  // Estado de UI (não por org)
  selectedId: string | null
  expandedIds: Set<string>  // Se aplicável
}

// Actions padrão
actions: {
  // Inicializar org
  initOrg(orgId: string) { ... }

  // Carregar dados (cache-first)
  async load(orgId: string, force = false) { ... }

  // CRUD
  async create(orgId: string, data: Partial<Item>) { ... }
  async update(id: string, data: Partial<Item>) { ... }
  async delete(id: string) { ... }

  // UI state (não limpar em troca de org se persistente)
  toggleExpanded(id: string) { ... }
  select(id: string) { ... }
}
```

---

## 4. Guia de Migração

### 4.1 Componentes Prioritários para Refatorar

1. **CardForm.vue** (1283 linhas)
   - Extrair: `CardBasicInfo`, `CardMembers`, `CardTags`, `CardComments`, `CardAttachments`
   - Estimativa: 2-3 horas

2. **OrganizationInfo.vue** (633 linhas)
   - Extrair: `OrgAvatar`, `OrgStats`, `OrgSettings`, `OrgInvite`
   - Estimativa: 1-2 horas

3. **WikiSidebar.vue** (905 linhas)
   - Extrair dialogs para arquivos separados
   - Estimativa: 1 hora

### 4.2 Correção do Bug do Wiki

**Implementação proposta:**

```typescript
// stores/wiki.ts

// 1. Mudar estado para persistir expandedFolders por org
interface WikiState {
  byOrg: Record<string, OrgWikiData>
  currentOrgId: string | null
  expandedByOrg: Record<string, Set<string>>  // NOVO: por org
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loadingByOrg: Record<string, boolean>
  // ...
}

// 2. Getter para expandedFolders da org atual
expandedFolders(): Set<string> {
  if (!this.currentOrgId) return new Set()
  return this.expandedByOrg[this.currentOrgId] || new Set()
}

// 3. setCurrentOrg NÃO limpa mais expandedFolders
setCurrentOrg(orgId: string) {
  if (this.currentOrgId !== orgId) {
    this.currentOrgId = orgId
    // Inicializa set vazio se não existir, mas não limpa existente
    if (!this.expandedByOrg[orgId]) {
      this.expandedByOrg[orgId] = new Set()
    }
    this.selectedItem = null
  }
}

// 4. toggleFolder usa a org atual
toggleFolder(id: string) {
  if (!this.currentOrgId) return

  const orgSet = this.expandedByOrg[this.currentOrgId] || new Set()
  const newSet = new Set(orgSet)

  if (newSet.has(id)) {
    newSet.delete(id)
  } else {
    newSet.add(id)
  }

  this.expandedByOrg[this.currentOrgId] = newSet
}
```

---

## 5. Convenções de Código

### 5.1 Nomenclatura

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Componentes | PascalCase | `CardForm.vue` |
| Composables | camelCase com `use` prefix | `useAuth.ts` |
| Stores | camelCase com sufixo | `useCardsStore` |
| Props | camelCase | `showHeader` |
| Events | kebab-case | `@update-value` |
| CSS classes | kebab-case | `.card-form-header` |
| CSS vars | `--app-*` prefix | `--app-primary` |

### 5.2 Imports

```typescript
// 1. Vue imports
import { ref, computed, watch, onMounted } from 'vue'

// 2. External imports
import { useRouter } from 'vue-router'

// 3. Store imports
import { useMainStore } from '~/stores/main'

// 4. Composable imports
import { useAuth } from '~/composables/useAuth'

// 5. Component imports
import BaseDialog from '~/components/base/BaseDialog.vue'

// 6. Type imports
import type { Card, Project } from '~/types'
```

### 5.3 Props e Emits

```typescript
// Sempre usar sintaxe tipada
const props = defineProps<{
  card: Card
  editable?: boolean
}>()

// Valores default separados
const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
}>(), {
  size: 'md'
})

// Emits tipados
const emit = defineEmits<{
  'save': [card: Card]
  'cancel': []
}>()
```

---

## 6. Checklist de Implementação

### Fase 1: Base Components
- [ ] Criar `components/base/BaseDialog.vue`
- [ ] Criar `components/base/BaseButton.vue` (se necessário customização)
- [ ] Criar `components/shared/DataState.vue`
- [ ] Criar `components/shared/EmptyState.vue`
- [ ] Criar `components/shared/PageHeader.vue`

### Fase 2: Wiki Fix
- [ ] Refatorar `expandedFolders` para `expandedByOrg`
- [ ] Atualizar `setCurrentOrg` para não limpar estado
- [ ] Atualizar `toggleFolder` para usar estrutura por org
- [ ] Testar pastas expandindo/colapsando

### Fase 3: CardForm Refactor
- [ ] Extrair `CardBasicInfo.vue`
- [ ] Extrair `CardMembers.vue`
- [ ] Extrair `CardTags.vue`
- [ ] Extrair `CardComments.vue`
- [ ] Extrair `CardAttachments.vue`
- [ ] Simplificar `CardForm.vue`

### Fase 4: OrganizationInfo Refactor
- [ ] Extrair `OrgAvatar.vue`
- [ ] Extrair `OrgStats.vue`
- [ ] Extrair `OrgSettings.vue`
- [ ] Extrair `OrgInvite.vue`

---

## 7. Discussão

_Espaço para notas..._

### Perguntas:
1. Concordamos com a estrutura de pastas proposta?
2. Prioridade: corrigir wiki ou refatorar componentes primeiro?
3. BaseDialog é necessário ou usar PrimeVue Dialog direto está OK?
4. Algum componente que deveria estar na lista de refatoração?

