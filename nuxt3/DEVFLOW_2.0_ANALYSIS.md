# DevFlow 2.0 - Análise Final de Migração

> **Data:** Janeiro 2025
> **Branch:** `ui-design` (base: `dev`)
> **Status:** Em revisão final

**Documentos relacionados:**
- [Plano de Tarefas](./TASKS.md) ← **Ações a executar**
- [Arquitetura de UI](./UI_ARCHITECTURE.md)
- [Análise de Stores](./STORES_ANALYSIS.md) ← **Fluxos de dados**

---

## Sumário Executivo

Este documento analisa o estado atual da migração DevFlow 1.x (Nuxt 2) → DevFlow 2.0 (Nuxt 3). O objetivo é identificar o que está completo, o que precisa de ajustes, e definir os próximos passos.

---

## 1. Visão Geral da Migração

### Stack Tecnológico

| Aspecto | DevFlow 1.x | DevFlow 2.0 |
|---------|-------------|-------------|
| Framework | Nuxt 2 | Nuxt 3 |
| Vue | Vue 2 (Options API) | Vue 3 (Composition API) |
| State | Vuex | Pinia |
| UI Components | Bootstrap-Vue | PrimeVue |
| Linguagem | JavaScript | TypeScript |
| Backend | Express.js (middleware) | Nuxt Server Routes |
| Database | MongoDB/Mongoose | MongoDB/Mongoose (mesmo) |

### Métricas do Código

| Tipo | Quantidade | Notas |
|------|-----------|-------|
| Pages | 18 | Paridade com Nuxt 2 |
| Components | 37 | Consolidados (era 60+) |
| Stores (Pinia) | 5 | main, time, wiki, cards, projects |
| API Routes | 48 endpoints | Granulares por operação |
| Models | 10 | Quase igual ao original |
| Composables | 5 | useAuth, useApi, useDatabase, useFeatures, useUserPreferences |
| Console.logs | **97 ocorrências** | ⚠️ Precisa limpeza |

---

## 2. Análise Detalhada por Feature

### 2.1 Dashboard / Home (`pages/index.vue`)

**Status:** ✅ Completo

**O que funciona:**
- Cards do usuário logado exibidos corretamente
- Organização atual exibida no header
- Navegação para outras páginas

**Arquivos envolvidos:**
- `pages/index.vue`
- `stores/main.ts`
- `components/Header.vue`

**Problemas:** Nenhum identificado.

---

### 2.2 Projetos e Kanban

**Status:** ✅ Funcional

**O que funciona:**
- Lista de projetos (`pages/projects/index.vue`)
- Detalhes do projeto com Kanban (`pages/projects/[id].vue`)
- Drag-and-drop de cards entre colunas
- CRUD de cards via modal
- Página de projetos arquivados (`pages/projects/archived.vue`)
- Reordenação de cards (API `/api/cards/reorder`)

**Arquivos envolvidos:**
- `pages/projects/index.vue` - Lista de projetos
- `pages/projects/[id].vue` - Detalhe com Kanban
- `pages/projects/archived.vue` - Arquivados
- `components/Kanban.vue` (354 linhas) - ✅ Tamanho OK
- `components/KanbanCard.vue` - Card individual
- `components/form/CardForm.vue` (**1283 linhas**) - ⚠️ **MUITO GRANDE**
- `stores/entities/cards.ts` - Store com caching e optimistic updates

**Problemas identificados:**

| Problema | Arquivo | Linha | Severidade |
|----------|---------|-------|------------|
| Componente muito grande | `CardForm.vue` | - | ⚠️ Media |
| console.logs de debug | `pages/projects/[id].vue` | 2 ocorrências | Baixa |
| console.logs de debug | `pages/projects/index.vue` | 2 ocorrências | Baixa |

**CardForm.vue - Por que é grande:**
O componente faz muita coisa: formulário de criação/edição, seleção de projeto, seleção de membros, gestão de tags, comentários, upload de arquivos. Seria ideal separar em sub-componentes.

---

### 2.3 Time Tracking

**Status:** ✅ Funcional

**O que funciona:**
- Página principal (`pages/time/index.vue`) - 800 linhas, bem estruturada
- `CompactTimerInput.vue` - Timer com modos Timer/Manual/Timeline
- `TimeEntryForm.vue` - Formulário de edição de entrada
- `TimeTrackerHeader.vue` - Stats (hoje/semana/mês)
- `TimeGraphLast7Days.vue` - Gráfico de barras dos últimos 7 dias
- `TimeGraphProjects.vue` - Distribuição por projeto
- Store `time.ts` com fetchEntries, startTracking, stopTracking
- Drag-to-create na timeline **JÁ FUNCIONA** (correção minha anterior)

**Arquivos envolvidos:**
- `pages/time/index.vue`
- `components/CompactTimerInput.vue`
- `components/TimeEntryForm.vue`
- `components/TimeTrackerHeader.vue`
- `components/TimelineView.vue`
- `components/TimeGraphLast7Days.vue`
- `components/TimeGraphProjects.vue`
- `stores/time.ts`

**Problemas identificados:**

| Problema | Arquivo | Linha | Severidade |
|----------|---------|-------|------------|
| console.logs de debug | `pages/time/index.vue` | 5 ocorrências | Baixa |
| console.logs de debug | `stores/time.ts` | 2 ocorrências | Baixa |
| Store não usa estrutura por org | `stores/time.ts` | - | ⚠️ Media |

**Sobre o store `time.ts`:**
Diferente de `cards.ts` que usa `byOrg: Record<string, OrgCards>`, o time store usa arrays flat (`entries: TimeEntry[]`). Isso pode causar problemas se o usuário trocar de organização - as entries antigas podem aparecer momentaneamente.

---

### 2.4 Wiki / Notes

**Status:** ⚠️ Parcialmente Funcional - **PRECISA ATENÇÃO**

**O que funciona:**
- WikiSidebar com folders e notes
- Criar/editar nota markdown
- Drag-and-drop para mover items
- Sidebar docked/floating (configurável)
- Auto-save com debounce

**O que NÃO funciona corretamente:**

1. **Páginas não carregam na lista** - O usuário mencionou isso
2. **Block editor incompleto** - Funciona básico mas precisa polish

**Arquivos envolvidos:**
- `pages/wiki/index.vue` (129 linhas) - Página índice
- `pages/wiki/[id].vue` (1138 linhas) - Editor de nota
- `components/wiki/WikiSidebar.vue` (905 linhas) - ⚠️ Grande
- `components/wiki/FolderTreeItem.vue` - Item de pasta recursivo
- `components/wiki/NoteTreeItem.vue` - Item de nota
- `components/wiki/BlockEditor.vue` (977 linhas) - Editor de blocos
- `stores/wiki.ts` (1083 linhas) - Store complexo

**Problemas identificados:**

| Problema | Arquivo | Descrição | Severidade |
|----------|---------|-----------|------------|
| console.logs de debug | `stores/wiki.ts` | 6 ocorrências | Baixa |
| Páginas não aparecem na lista | `WikiSidebar.vue` | Verificar `rootNotes` getter | **ALTA** |
| Block editor básico | `BlockEditor.vue` | Falta slash commands completos | Media |
| Store muito grande | `stores/wiki.ts` | 1083 linhas, difícil de manter | Media |

**Análise do problema "páginas não carregam":**

Olhando o código de `WikiSidebar.vue`:
```vue
<!-- Linha 97-101 -->
<NoteTreeItem
  v-for="note in rootNotes"
  :key="note.id"
  :note="note"
/>
```

E o getter `rootNotes` em `wiki.ts`:
```typescript
// Linha 230-244
rootNotes(): INote[] {
  const notesInFolders = new Set<string>()
  for (const folder of this.folders) {
    for (const child of folder.children || []) {
      if (child.itemType === 'note') {
        notesInFolders.add(child.item)
      }
    }
  }
  return this.notes.filter((n: INote) =>
    !notesInFolders.has(n.id) && !n.folder
  )
}
```

**Possíveis causas:**
1. O `currentOrgId` não está sendo setado antes de chamar os getters
2. O `loadAll()` não está completando corretamente
3. A API `/api/notes` pode estar retornando dados em formato inesperado

**Precisa investigação mais profunda.**

---

### 2.5 Chat / Comunicação

**Status:** ❌ Não migrado (placeholder) - **DESABILITAR**

**Decisão do usuário:** Desabilitar a feature de chat e remover toggles das configurações.

**Arquivos afetados:**
- `pages/chat/[id].vue` - Página placeholder
- `components/chat/JitsiMeet.vue` - Componente de vídeo
- `pages/settings/index.vue` - Toggle de chat (remover)

**Ação necessária:**
- [ ] Remover toggle "Chat" de `pages/settings/index.vue`
- [ ] Considerar remover link de chat da navegação

---

### 2.6 Organizações e Membros

**Status:** ✅ Completo

**O que funciona:**
- Lista de organizações
- Criar organização
- Trocar organização via dropdown no Header
- OrganizationInfo com stats, edição, convite
- Lista de membros (`pages/pessoas/index.vue`)
- Convites por link

**Arquivos envolvidos:**
- `pages/organizations/index.vue`
- `pages/organizations/[id]/invite.vue`
- `pages/pessoas/index.vue`
- `pages/pessoas/[id].vue`
- `components/organizations/OrganizationInfo.vue` (**633 linhas**) - ⚠️ Grande
- `components/organizations/OrganizationsList.vue`

**Problemas identificados:**

| Problema | Arquivo | Severidade |
|----------|---------|------------|
| Componente grande | `OrganizationInfo.vue` (633 linhas) | Media |

**OrganizationInfo.vue - Por que é grande:**
Contém: avatar upload, formulário de edição, stats dashboard, settings toggles, seção de convite, ações de sair. Poderia ser dividido.

---

### 2.7 Perfil e Configurações

**Status:** ✅ Completo

**O que funciona:**
- Perfil do usuário com edição
- Avatar upload
- API Tokens (criar, listar, deletar) - **FEATURE NOVA**
- Settings page com:
  - Tema light/dark
  - Cor de destaque (múltiplas opções)
  - Brilho do header
  - **Toggle de Chat (REMOVER)**
  - Estilo da sidebar do Wiki

**Arquivos envolvidos:**
- `pages/profile/index.vue`
- `pages/settings/index.vue` (366 linhas) - ✅ Tamanho OK

---

### 2.8 Autenticação

**Status:** ✅ Funcional

**O que funciona:**
- Login com email/senha
- Registro
- Session via cookie (`auth-token`)
- API Token authentication para apps externos
- Middleware de auth para rotas protegidas

**Arquivos envolvidos:**
- `pages/login.vue`
- `pages/register.vue`
- `pages/auth/authorize.vue` - OAuth
- `composables/useAuth.ts`
- `server/utils/auth.ts`
- `server/api/auth/*.ts`
- `server/api/tokens/*.ts`

**A verificar:**
- [ ] OAuth GitHub funciona? (Precisa teste manual)

---

## 3. Qualidade de Código

### 3.1 Componentes Grandes

| Componente | Linhas | Recomendação |
|------------|--------|--------------|
| `CardForm.vue` | **1283** | ⚠️ Dividir em sub-componentes |
| `wiki/[id].vue` | 1138 | Aceitável para página complexa |
| `stores/wiki.ts` | 1083 | Considerar dividir actions |
| `BlockEditor.vue` | 977 | Aceitável para editor |
| `WikiSidebar.vue` | 905 | Considerar extrair dialogs |
| `time/index.vue` | 800 | Aceitável |
| `OrganizationInfo.vue` | 633 | ⚠️ Dividir em seções |
| `Kanban.vue` | 354 | ✅ OK |

### 3.2 Console.logs em Produção

**Total: 97 ocorrências em 21 arquivos**

Principais ofensores:
- `stores/entities/cards.ts` - 14 ocorrências (logs de performance)
- `nuxt3/server/scripts/migrate-to-hyperfolders.ts` - 25 (script, OK)
- `composables/useDatabase.ts` - 8
- `stores/wiki.ts` - 6
- `pages/time/index.vue` - 5
- `stores/main.ts` - 3

**Ação necessária:**
- [ ] Remover ou converter para flag de debug

### 3.3 TypeScript

**Problemas conhecidos (da análise anterior):**
- Uso excessivo de `any` (~110 ocorrências)
- `Record<string, any>` em vez de tipos específicos
- Error handling com `catch (error: any)`

**Ação necessária:**
- [ ] Criar tipos para entidades principais (Card, Project, Note, etc.)
- [ ] Definir tipo de erro padrão

---

## 4. Testes

**Status: ❌ Inexistente**

Não há infraestrutura de testes:
- Nenhum test runner (Jest, Vitest, Mocha)
- Nenhum arquivo de teste
- Nenhum script de teste em package.json

**Decisão do usuário:** Priorizar testes E2E com comparação visual antes de unitários.

**Recomendação de stack:**
- **E2E:** Playwright (suporta visual comparison)
- **Unitários (futuro):** Vitest (integração nativa com Nuxt 3)

---

## 5. Ações Imediatas

### 5.1 Crítico (Bloqueia lançamento)

- [ ] **Investigar e corrigir Wiki** - Páginas não aparecem na lista
- [ ] **Desabilitar Chat** - Remover toggle das settings
- [ ] **Build de produção** - Verificar que compila sem erros

### 5.2 Importante (Fazer antes do lançamento)

- [ ] **Remover console.logs** - 97 ocorrências
- [ ] **Testar OAuth GitHub** - Verificar se funciona
- [ ] **Block editor** - Dar um "tapa" básico
- [ ] **Verificar responsividade** - Testar em mobile

### 5.3 Melhoria de Código (Pode fazer depois)

- [ ] Dividir `CardForm.vue` em sub-componentes
- [ ] Dividir `OrganizationInfo.vue` em seções
- [ ] Melhorar tipagem TypeScript
- [ ] Alinhar `time.ts` store com padrão de `cards.ts`

---

## 6. Próximos Passos Sugeridos

### Fase 1: Estabilização (Imediato)
1. Investigar/corrigir Wiki pages not loading
2. Desabilitar chat feature
3. Remover console.logs de produção
4. Teste manual dos fluxos principais

### Fase 2: Polimento
1. Block editor improvements
2. Responsividade mobile
3. Loading states consistentes

### Fase 3: Qualidade
1. Configurar Playwright para E2E
2. Testes visuais das páginas principais
3. CI/CD para rodar testes

### Fase 4: Refatoração
1. Componentização de arquivos grandes
2. Melhoria de tipos TypeScript
3. Documentação de API e componentes

---

## 7. Discussão

_Espaço para notas da discussão..._

### Decisões Tomadas:
1. **Chat desabilitado** - Remover toggle e manter feature inativa
2. **Testes E2E prioritários** - Playwright com visual comparison
3. **Wiki precisa correção urgente** - Investigar por que páginas não carregam
4. **Drag-to-create funciona** - Confirmado pelo usuário

### Pontos a Discutir:
1. Arquitetura de componentes - criar documento separado?
2. Ordem de prioridade das correções
3. Critérios para considerar "completo"

