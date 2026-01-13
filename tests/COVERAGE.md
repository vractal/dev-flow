# Test Coverage - DevFlow

Este documento lista a cobertura de testes E2E por funcionalidade.

## Resumo

| Área | Testes | Status |
|------|--------|--------|
| Auth (Login/Register) | 1 | ✅ |
| Projects | 1 | ✅ |
| Wiki | 12 | ✅ |
| Time Tracking | 0 | ⏳ Pendente |
| Organizations | 0 | ⏳ Pendente |
| Settings | 0 | ⏳ Pendente |

## Detalhamento

### Auth (`tests/e2e/auth/`)

| Teste | Arquivo | Descrição |
|-------|---------|-----------|
| ✅ | `login.spec.ts` | Página de login carrega com formulário |

**Coberto pelo global-setup:**
- Registro de usuário via UI
- Login automático após registro

### Projects (`tests/e2e/projects/`)

| Teste | Arquivo | Descrição |
|-------|---------|-----------|
| ✅ | `list.spec.ts` | Página de projetos carrega (autenticado) |

**Pendente:**
- [ ] Criar projeto
- [ ] Visualizar Kanban
- [ ] Criar card
- [ ] Mover card (drag-drop)
- [ ] Arquivar projeto

### Wiki (`tests/e2e/wiki/`)

| Teste | Arquivo | Descrição |
|-------|---------|-----------|
| ✅ | `sidebar.spec.ts` | Wiki carrega com sidebar (+ screenshot) |
| ⏸️ | `sidebar.spec.ts` | Empty state quando sem notas (skipped - requer isolamento) |
| ✅ | `sidebar.spec.ts` | Botões de ação no header |
| ✅ | `sidebar.spec.ts` | Criar nova pasta (+ screenshot) |
| ✅ | `sidebar.spec.ts` | Expandir/colapsar pasta (+ screenshot) |
| ✅ | `sidebar.spec.ts` | Persistir estado expandido após navegação |
| ✅ | `sidebar.spec.ts` | Criar nota markdown do empty state |
| ✅ | `sidebar.spec.ts` | Criar nota page do empty state |
| ✅ | `sidebar.spec.ts` | Criar nota pelo header da sidebar (+ screenshot dialog) |
| ✅ | `sidebar.spec.ts` | Toggle busca (+ screenshot) |
| ✅ | `notes.spec.ts` | Criar e editar nota markdown (+ screenshot) |
| ✅ | `notes.spec.ts` | Nota aparece na sidebar após criação |
| ✅ | `notes.spec.ts` | Navegar entre notas via sidebar |

**Pendente:**
- [ ] Editar conteúdo da nota
- [ ] Auto-save
- [ ] Drag-drop de notas entre pastas
- [ ] Deletar nota
- [ ] Deletar pasta

### Time Tracking (`tests/e2e/time/`)

**Pendente:**
- [ ] Página de time tracking carrega
- [ ] Iniciar timer
- [ ] Parar timer
- [ ] Criar entrada manual
- [ ] Editar entrada
- [ ] Deletar entrada
- [ ] Filtrar por data

### Visual Regression (`tests/e2e/visual/`)

| Teste | Arquivo | Descrição |
|-------|---------|-----------|
| ✅ | `pages.spec.ts` | Screenshot da página de login |
| ✅ | `pages.spec.ts` | Screenshot da página de registro |

**Pendente:**
- [ ] Dashboard
- [ ] Projects list
- [ ] Kanban board
- [ ] Time tracker
- [ ] Wiki pages
- [ ] Settings

---

## Bugs Cobertos por Testes

| Bug | Teste | Status |
|-----|-------|--------|
| T001 - Pastas não expandem | `wiki/sidebar.spec.ts` | ✅ Teste criado (pode falhar até fix) |

---

## Como Atualizar

Ao adicionar novos testes, atualize este arquivo:

1. Adicione o teste na tabela da área correspondente
2. Atualize o contador no resumo
3. Marque como ✅ quando implementado

---

*Última atualização: Janeiro 2026*
