# Propostas para Melhorar o Sistema de Organização de Tarefas

> Análise e ideias para evoluir o DevFlow inspirado em Jira, Trello, Pivotal Tracker, Linear e outros.

---

## Índice

1. [Estado Atual](#estado-atual)
2. [Limitações Identificadas](#limitações-identificadas)
3. [Proposta 1: Hierarquia de Tarefas](#proposta-1-hierarquia-de-tarefas)
4. [Proposta 2: Milestones e Sprints](#proposta-2-milestones-e-sprints)
5. [Proposta 3: Sistema de Orçamentos](#proposta-3-sistema-de-orçamentos)
6. [Proposta 4: Projetos Multi-Círculo](#proposta-4-projetos-multi-círculo)
7. [Proposta 5: Taxas por Membro](#proposta-5-taxas-por-membro)
8. [Proposta 6: Labels Estruturadas](#proposta-6-labels-estruturadas)
9. [Proposta 7: Workflows Customizáveis](#proposta-7-workflows-customizáveis)
10. [Fluxo de Alocação de Custos](#fluxo-de-alocação-de-custos)
11. [Views e Relatórios](#views-e-relatórios)
12. [Resumo das Mudanças](#resumo-das-mudanças)
13. [Roadmap Sugerido](#roadmap-sugerido)

---

## Estado Atual

### Hierarquia Existente

```
Organization (círculo)
  └── Project
        └── Card (tarefa)
              └── TimeEntry (registro de tempo)
```

### Modelos Atuais

| Modelo | Campos Principais |
|--------|-------------------|
| `Organization` | name, members, matrixRooms, avatarUrl |
| `Project` | name, organization, slug, color, tags, archived |
| `Card` | title, project, status, members, due_date, time_estimate, time_spent, tags |
| `TimeEntry` | startTime, endTime, description, tags, cardId, projectId, userId |
| `Profile` | name, email, organizations, matrixId |

---

## Limitações Identificadas

| Área | Problema | Impacto |
|------|----------|---------|
| **Hierarquia de tarefas** | Cards são planos - sem subtarefas, sem dependências | Difícil quebrar trabalho grande em partes menores |
| **Agrupamento temporal** | Sem sprints, milestones ou releases | Sem visão de entregas planejadas |
| **Orçamentos** | Não existe modelo financeiro | Impossível controlar gastos |
| **Multi-círculo** | Projeto pertence a UMA organização | Projetos colaborativos não funcionam bem |
| **Alocação de custos** | TimeEntry não tem info de billing | Não sabe de qual orçamento sai o custo |
| **Status fixos** | Estados hardcoded no código | Fluxos diferentes por projeto impossíveis |

---

## Proposta 1: Hierarquia de Tarefas

Inspirado em **Jira** (Epic > Story > Task > Subtask) e **Linear** (Project > Issue > Sub-issue).

### Nova Estrutura

```
Epic (grande iniciativa, ex: "Novo Sistema de Pagamentos")
  └── Story/Feature (funcionalidade entregável, ex: "Checkout com PIX")
        └── Task (tarefa técnica, ex: "Implementar API de pagamento")
              └── Subtask (item de checklist, ex: "Criar endpoint /pay")
```

### Mudanças no Modelo Card

```javascript
// api/models/Card.js - campos adicionais

{
  // Tipo de card
  type: {
    type: String,
    enum: ['epic', 'story', 'task', 'subtask', 'bug', 'improvement'],
    default: 'task',
  },

  // Hierarquia - referência ao card pai
  parent: {
    type: ObjectId,
    ref: 'Card',
    default: null,  // null = card raiz (epic ou task standalone)
  },

  // Dependências - cards que bloqueiam este
  blockedBy: [{
    type: ObjectId,
    ref: 'Card',
  }],

  // Cards que este bloqueia
  blocks: [{
    type: ObjectId,
    ref: 'Card',
  }],

  // Prioridade (P0 = crítico, P4 = baixa)
  priority: {
    type: Number,
    min: 0,
    max: 4,
    default: 2,  // P2 = média
  },

  // Story points para estimativas ágeis (Fibonacci: 1,2,3,5,8,13,21)
  storyPoints: {
    type: Number,
    enum: [1, 2, 3, 5, 8, 13, 21],
    default: null,
  },

  // Percentual de conclusão (0-100)
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
}
```

### Virtuals para Navegação

```javascript
// Filhos diretos
CardSchema.virtual('children', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'parent',
})

// Cards bloqueados por este
CardSchema.virtual('blockingCards', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'blockedBy',
})

// Calcular progresso baseado em filhos
CardSchema.virtual('calculatedProgress').get(function() {
  if (!this.children || this.children.length === 0) {
    return this.progress
  }
  const completed = this.children.filter(c => c.status === 'published').length
  return Math.round((completed / this.children.length) * 100)
})
```

### UI: Visualização em Árvore

```
┌─────────────────────────────────────────────────────────────────┐
│  📦 EPIC: Novo Sistema de Pagamentos                    [75%]   │
│  ├── 📋 Story: Checkout com PIX                         [100%]  │
│  │   ├── ✅ Task: Implementar API                       Done    │
│  │   ├── ✅ Task: Criar tela de QR Code                 Done    │
│  │   └── ✅ Task: Testes de integração                  Done    │
│  ├── 📋 Story: Checkout com Cartão                      [50%]   │
│  │   ├── ✅ Task: Integrar gateway                      Done    │
│  │   ├── 🔄 Task: Criar formulário                      In Progress │
│  │   └── ⬚ Task: Validação 3DS                          Todo    │
│  └── 📋 Story: Histórico de Pagamentos                  [0%]    │
│      └── ⬚ Task: Listar transações                      Todo    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Proposta 2: Milestones e Sprints

Inspirado em **GitHub Milestones**, **Pivotal Tracker Iterations** e **Jira Sprints**.

### Novo Modelo: Milestone

```javascript
// api/models/Milestone.js

const MilestoneSchema = mongoose.Schema({
  // Escopo
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },
  project: {
    type: ObjectId,
    ref: 'Project',
    default: null  // null = milestone da organização (cross-project)
  },

  // Identificação
  name: {
    type: String,
    required: true
  },
  description: String,

  // Período
  startDate: Date,
  dueDate: Date,

  // Estado
  status: {
    type: String,
    enum: ['planning', 'active', 'completed', 'cancelled'],
    default: 'planning',
  },

  // Tipo de agrupamento
  type: {
    type: String,
    enum: ['sprint', 'release', 'phase', 'quarter', 'custom'],
    default: 'sprint',
  },

  // Metas planejadas
  goals: {
    targetPoints: Number,      // story points totais
    targetHours: Number,       // horas totais
    targetCards: Number,       // quantidade de cards
  },

  // Cor para visualização
  color: {
    type: String,
    default: '#02d35f'
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
})

// Virtuals
MilestoneSchema.virtual('cards', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'milestone',
})

MilestoneSchema.virtual('completedPoints').get(function() {
  if (!this.cards) return 0
  return this.cards
    .filter(c => c.status === 'published')
    .reduce((sum, c) => sum + (c.storyPoints || 0), 0)
})

MilestoneSchema.virtual('progress').get(function() {
  if (!this.goals?.targetPoints) return 0
  return Math.round((this.completedPoints / this.goals.targetPoints) * 100)
})
```

### Adicionar ao Card

```javascript
// api/models/Card.js - adicionar campo

milestone: {
  type: ObjectId,
  ref: 'Milestone',
  default: null,
}
```

### UI: Sprint Board

```
┌─────────────────────────────────────────────────────────────────┐
│  🏃 Sprint 14 (02/01 - 16/01)                                   │
│  ████████████████████░░░░░░░░░░  65%  (26/40 pontos)           │
│                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐ │
│  │   A Fazer   │ │ Em Progresso│ │   Revisão   │ │   Feito   │ │
│  │      8      │ │      4      │ │      2      │ │     12    │ │
│  ├─────────────┤ ├─────────────┤ ├─────────────┤ ├───────────┤ │
│  │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌───────┐ │ │
│  │ │ Card A  │ │ │ │ Card D  │ │ │ │ Card G  │ │ │ │Card I │ │ │
│  │ │ 3 pts   │ │ │ │ 5 pts   │ │ │ │ 2 pts   │ │ │ │ 5 pts │ │ │
│  │ └─────────┘ │ │ └─────────┘ │ │ └─────────┘ │ │ └───────┘ │ │
│  │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌─────────┐ │ │ ┌───────┐ │ │
│  │ │ Card B  │ │ │ │ Card E  │ │ │ │ Card H  │ │ │ │Card J │ │ │
│  │ │ 2 pts   │ │ │ │ 3 pts   │ │ │ │ 3 pts   │ │ │ │ 3 pts │ │ │
│  │ └─────────┘ │ │ └─────────┘ │ │ └─────────┘ │ │ └───────┘ │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Proposta 3: Sistema de Orçamentos

### Novo Modelo: Budget

```javascript
// api/models/Budget.js

const BudgetSchema = mongoose.Schema({
  // Escopo
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },

  // Identificação
  name: {
    type: String,
    required: true
  },
  description: String,

  // Período fiscal
  fiscalYear: Number,
  startDate: Date,
  endDate: Date,

  // Valores
  totalAmount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'BRL'
  },

  // Alocação por categoria
  allocations: [{
    category: {
      type: String,
      enum: ['development', 'design', 'infrastructure', 'marketing', 'operations', 'other'],
    },
    amount: Number,
    description: String,
  }],

  // Status
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'active', 'closed'],
    default: 'draft',
  },

  // Aprovação
  approvedBy: { type: ObjectId, ref: 'Profile' },
  approvedAt: Date,

  // Tags para filtragem
  tags: [String],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
})

// Virtuals
BudgetSchema.virtual('expenses', {
  ref: 'Expense',
  localField: '_id',
  foreignField: 'budget',
})

BudgetSchema.virtual('timeEntries', {
  ref: 'TimeEntry',
  localField: '_id',
  foreignField: 'budget',
})
```

### Novo Modelo: Expense (Despesa)

```javascript
// api/models/Expense.js

const ExpenseSchema = mongoose.Schema({
  // Vinculação obrigatória
  budget: {
    type: ObjectId,
    ref: 'Budget',
    required: true
  },
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },

  // Vinculação opcional (para rastreamento)
  project: { type: ObjectId, ref: 'Project' },
  card: { type: ObjectId, ref: 'Card' },
  timeEntry: { type: ObjectId, ref: 'TimeEntry' },  // se veio de hora trabalhada

  // Quem criou
  createdBy: {
    type: ObjectId,
    ref: 'Profile',
    required: true
  },

  // Detalhes
  description: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'BRL'
  },

  // Categoria
  category: {
    type: String,
    enum: ['labor', 'software', 'hardware', 'services', 'travel', 'other'],
    required: true,
  },

  // Subcategoria livre
  subcategory: String,

  // Data da despesa (pode ser diferente de createdAt)
  expenseDate: {
    type: Date,
    required: true
  },

  // Recibo/comprovante
  receipts: [{
    url: String,
    filename: String,
    uploadedAt: Date,
  }],

  // Fluxo de aprovação
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'paid', 'cancelled'],
    default: 'pending',
  },

  approvedBy: { type: ObjectId, ref: 'Profile' },
  approvedAt: Date,
  rejectionReason: String,

  // Pagamento
  paidAt: Date,
  paymentMethod: String,
  paymentReference: String,

  // Tags
  tags: [String],

  // Notas internas
  notes: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
})

// Índices
ExpenseSchema.index({ budget: 1, expenseDate: -1 })
ExpenseSchema.index({ organization: 1, status: 1 })
ExpenseSchema.index({ project: 1 })
```

---

## Proposta 4: Projetos Multi-Círculo

Este é o problema mais complexo: um projeto pode envolver dois ou mais círculos/organizações, e precisamos saber de qual orçamento sai cada gasto.

### Novo Modelo: ProjectAllocation

```javascript
// api/models/ProjectAllocation.js

const ProjectAllocationSchema = mongoose.Schema({
  project: {
    type: ObjectId,
    ref: 'Project',
    required: true,
    unique: true,
  },

  // Círculos envolvidos com suas configurações
  circles: [{
    organization: {
      type: ObjectId,
      ref: 'Organization',
      required: true
    },

    // Qual orçamento usar para este círculo
    budget: {
      type: ObjectId,
      ref: 'Budget'
    },

    // Tipo de cobrança
    billingType: {
      type: String,
      enum: ['percentage', 'fixed_monthly', 'fixed_total', 'hourly'],
      default: 'percentage',
    },

    // Percentual de alocação (para billingType = 'percentage')
    // Soma de todos os círculos deve = 100
    percentage: {
      type: Number,
      min: 0,
      max: 100,
    },

    // Valor fixo (para billingType = 'fixed_*')
    fixedAmount: Number,

    // Taxa horária específica (para billingType = 'hourly')
    hourlyRate: Number,

    // Papel do círculo no projeto
    role: {
      type: String,
      enum: ['owner', 'contributor', 'client', 'vendor'],
      default: 'contributor',
    },
  }],

  // Regra para alocação automática de horas
  timeAllocationRule: {
    type: String,
    enum: [
      'by_member_org',       // horas vão para org do membro que registrou
      'by_percentage',       // divide por percentual definido em circles
      'by_card_assignment',  // usa campo responsibleOrg do card
      'manual',              // usuário define em cada TimeEntry
    ],
    default: 'by_percentage',
  },

  // Período de validade desta configuração
  validFrom: Date,
  validTo: Date,

  // Histórico de mudanças
  history: [{
    changedAt: Date,
    changedBy: { type: ObjectId, ref: 'Profile' },
    previousConfig: Schema.Types.Mixed,
    reason: String,
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
})

// Validação: percentuais devem somar 100
ProjectAllocationSchema.pre('save', function(next) {
  const percentageCircles = this.circles.filter(c => c.billingType === 'percentage')
  if (percentageCircles.length > 0) {
    const total = percentageCircles.reduce((sum, c) => sum + (c.percentage || 0), 0)
    if (Math.abs(total - 100) > 0.01) {
      next(new Error('Percentuais devem somar 100%'))
    }
  }
  next()
})
```

### Modificar Project

```javascript
// api/models/Project.js - adicionar campos

{
  // Organização principal (mantém compatibilidade)
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true,
  },

  // Organizações adicionais envolvidas
  collaboratingOrgs: [{
    type: ObjectId,
    ref: 'Organization',
  }],

  // Referência à configuração de alocação
  allocation: {
    type: ObjectId,
    ref: 'ProjectAllocation',
  },

  // Tipo de projeto para billing
  projectType: {
    type: String,
    enum: ['internal', 'client', 'partnership', 'open_source'],
    default: 'internal',
  },
}
```

### Modificar TimeEntry para Billing

```javascript
// api/models/TimeEntry.js - adicionar campos

{
  // Qual orçamento será cobrado
  budget: {
    type: ObjectId,
    ref: 'Budget',
  },

  // Qual organização é responsável pelo custo
  billedTo: {
    type: ObjectId,
    ref: 'Organization',
  },

  // Taxa horária aplicada (pode variar por projeto/cliente)
  hourlyRate: {
    type: Number,
    default: null,  // se null, usa rate padrão do membro
  },

  // Custo total calculado (duration * hourlyRate)
  cost: {
    type: Number,
    default: 0,
  },

  // Moeda
  currency: {
    type: String,
    default: 'BRL',
  },

  // Status de faturamento
  billingStatus: {
    type: String,
    enum: ['unbilled', 'pending', 'billed', 'paid', 'waived'],
    default: 'unbilled',
  },

  // Referência à expense gerada (quando faturado)
  expense: {
    type: ObjectId,
    ref: 'Expense',
  },

  // Para projetos multi-círculo: alocação manual (quando rule = 'manual')
  manualAllocation: [{
    organization: { type: ObjectId, ref: 'Organization' },
    percentage: Number,
  }],
}

// Pre-save hook para calcular custo
TimeEntrySchema.pre('save', async function(next) {
  if (this.hourlyRate && this.duration) {
    this.cost = (this.duration / 3600) * this.hourlyRate
  }
  next()
})
```

### Modificar Card para Alocação por Card

```javascript
// api/models/Card.js - adicionar campos

{
  // Círculo responsável pelo card (para regra by_card_assignment)
  responsibleOrg: {
    type: ObjectId,
    ref: 'Organization',
  },

  // Alocação customizada para este card específico
  // Sobrescreve a regra do projeto
  customAllocation: [{
    organization: { type: ObjectId, ref: 'Organization' },
    percentage: Number,
  }],

  // Orçamento específico (sobrescreve regras do projeto)
  budget: {
    type: ObjectId,
    ref: 'Budget',
  },
}
```

---

## Proposta 5: Taxas por Membro

### Novo Modelo: MemberRate

```javascript
// api/models/MemberRate.js

const MemberRateSchema = mongoose.Schema({
  // Membro
  profile: {
    type: ObjectId,
    ref: 'Profile',
    required: true
  },

  // Organização (cada org pode ter rate diferente para o mesmo membro)
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },

  // Taxa padrão
  defaultHourlyRate: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'BRL'
  },

  // Taxas por projeto (sobrescrevem a padrão)
  projectRates: [{
    project: { type: ObjectId, ref: 'Project' },
    hourlyRate: Number,
    notes: String,
  }],

  // Taxas por categoria de trabalho
  categoryRates: [{
    category: {
      type: String,
      enum: ['development', 'design', 'management', 'qa', 'consulting', 'support'],
    },
    hourlyRate: Number,
  }],

  // Período de validade (para manter histórico)
  validFrom: {
    type: Date,
    default: Date.now
  },
  validTo: Date,  // null = vigente

  // Quem definiu
  setBy: { type: ObjectId, ref: 'Profile' },
}, {
  timestamps: true,
})

// Índice único para membro + org + período
MemberRateSchema.index(
  { profile: 1, organization: 1, validFrom: 1 },
  { unique: true }
)

// Método estático para buscar rate vigente
MemberRateSchema.statics.getCurrentRate = async function(profileId, orgId, projectId = null) {
  const now = new Date()

  const rate = await this.findOne({
    profile: profileId,
    organization: orgId,
    validFrom: { $lte: now },
    $or: [
      { validTo: null },
      { validTo: { $gte: now } }
    ]
  }).sort({ validFrom: -1 })

  if (!rate) return null

  // Verificar se tem rate específico para o projeto
  if (projectId && rate.projectRates) {
    const projectRate = rate.projectRates.find(
      pr => pr.project.toString() === projectId.toString()
    )
    if (projectRate) {
      return projectRate.hourlyRate
    }
  }

  return rate.defaultHourlyRate
}
```

---

## Proposta 6: Labels Estruturadas

Ao invés de tags simples (array de strings), ter labels com metadados.

### Novo Modelo: Label

```javascript
// api/models/Label.js

const LabelSchema = mongoose.Schema({
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },

  name: {
    type: String,
    required: true
  },

  // Cor no formato hex
  color: {
    type: String,
    default: '#6e7681'
  },

  description: String,

  // Grupo de labels
  group: {
    type: String,
    enum: ['priority', 'type', 'area', 'status', 'team', 'effort', 'custom'],
    default: 'custom',
  },

  // Ícone (opcional, nome do ícone PrimeIcons)
  icon: String,

  // Ordem de exibição dentro do grupo
  order: {
    type: Number,
    default: 0,
  },

  // Se é padrão do sistema (não pode deletar)
  isSystem: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
})

// Índice único por org + nome
LabelSchema.index({ organization: 1, name: 1 }, { unique: true })
```

### Modificar Card

```javascript
// api/models/Card.js - substituir tags por labels

// Remover:
// tags: { type: Array }

// Adicionar:
labels: [{
  type: ObjectId,
  ref: 'Label',
}]
```

### Labels Padrão por Grupo

```javascript
// Seeds de labels padrão

const defaultLabels = {
  priority: [
    { name: 'P0 - Crítico', color: '#f85149', icon: 'pi-exclamation-circle' },
    { name: 'P1 - Alta', color: '#f0883e', icon: 'pi-arrow-up' },
    { name: 'P2 - Média', color: '#d29922', icon: 'pi-minus' },
    { name: 'P3 - Baixa', color: '#388bfd', icon: 'pi-arrow-down' },
    { name: 'P4 - Trivial', color: '#6e7681', icon: 'pi-circle' },
  ],
  type: [
    { name: 'Bug', color: '#f85149', icon: 'pi-bug' },
    { name: 'Feature', color: '#a371f7', icon: 'pi-star' },
    { name: 'Improvement', color: '#388bfd', icon: 'pi-arrow-up-right' },
    { name: 'Documentation', color: '#6e7681', icon: 'pi-book' },
    { name: 'Refactor', color: '#d29922', icon: 'pi-refresh' },
  ],
  effort: [
    { name: 'XS', color: '#238636', icon: 'pi-circle' },
    { name: 'S', color: '#2ea043', icon: 'pi-circle' },
    { name: 'M', color: '#d29922', icon: 'pi-circle' },
    { name: 'L', color: '#f0883e', icon: 'pi-circle' },
    { name: 'XL', color: '#f85149', icon: 'pi-circle' },
  ],
}
```

---

## Proposta 7: Workflows Customizáveis

Permitir que cada projeto tenha seu próprio fluxo de estados.

### Novo Modelo: Workflow

```javascript
// api/models/Workflow.js

const WorkflowSchema = mongoose.Schema({
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true
  },

  // null = workflow padrão da org
  project: {
    type: ObjectId,
    ref: 'Project',
    default: null,
  },

  name: {
    type: String,
    required: true,
  },

  description: String,

  // Estados do workflow
  states: [{
    // Identificador único (slug)
    id: {
      type: String,
      required: true,
    },

    // Nome de exibição
    name: {
      type: String,
      required: true,
    },

    // Cor
    color: {
      type: String,
      default: '#6e7681',
    },

    // Ícone
    icon: String,

    // Ordem de exibição
    order: Number,

    // Categoria (para métricas e relatórios)
    category: {
      type: String,
      enum: ['backlog', 'todo', 'in_progress', 'review', 'done', 'cancelled'],
      required: true,
    },

    // Comportamentos automáticos
    automation: {
      // Auto-atribuir ao mover para este estado
      autoAssign: Boolean,

      // Definir data de início
      setStartDate: Boolean,

      // Definir data de conclusão
      setEndDate: Boolean,

      // Requer revisor
      requiresReviewer: Boolean,

      // Notificar membros
      notifyMembers: Boolean,
    },
  }],

  // Transições permitidas
  transitions: [{
    from: String,  // state id (ou '*' para qualquer)
    to: String,    // state id

    // Condições para permitir a transição
    conditions: [{
      type: {
        type: String,
        enum: [
          'has_assignee',
          'has_reviewer',
          'all_subtasks_done',
          'has_time_logged',
          'has_description',
          'custom',
        ],
      },
      value: Schema.Types.Mixed,
    }],

    // Quem pode fazer esta transição
    allowedRoles: [{
      type: String,
      enum: ['assignee', 'reviewer', 'project_lead', 'admin', 'anyone'],
    }],
  }],

  // Estado inicial para novos cards
  initialState: {
    type: String,
    default: 'backlog',
  },

  // Se é o workflow padrão
  isDefault: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
})
```

### Workflow Padrão de Exemplo

```javascript
const defaultWorkflow = {
  name: 'Workflow Padrão',
  states: [
    { id: 'backlog', name: 'Backlog', color: '#6e7681', order: 0, category: 'backlog' },
    { id: 'ready', name: 'Pronto para Dev', color: '#388bfd', order: 1, category: 'todo' },
    { id: 'in_progress', name: 'Em Desenvolvimento', color: '#d29922', order: 2, category: 'in_progress', automation: { setStartDate: true, autoAssign: true } },
    { id: 'review', name: 'Em Revisão', color: '#a371f7', order: 3, category: 'review', automation: { requiresReviewer: true } },
    { id: 'testing', name: 'Em Teste', color: '#f0883e', order: 4, category: 'review' },
    { id: 'done', name: 'Concluído', color: '#238636', order: 5, category: 'done', automation: { setEndDate: true } },
    { id: 'cancelled', name: 'Cancelado', color: '#f85149', order: 6, category: 'cancelled' },
  ],
  transitions: [
    { from: 'backlog', to: 'ready', allowedRoles: ['anyone'] },
    { from: 'ready', to: 'in_progress', allowedRoles: ['anyone'] },
    { from: 'in_progress', to: 'review', conditions: [{ type: 'has_time_logged' }], allowedRoles: ['assignee'] },
    { from: 'review', to: 'testing', allowedRoles: ['reviewer'] },
    { from: 'review', to: 'in_progress', allowedRoles: ['reviewer'] },
    { from: 'testing', to: 'done', allowedRoles: ['anyone'] },
    { from: 'testing', to: 'in_progress', allowedRoles: ['anyone'] },
    { from: '*', to: 'cancelled', allowedRoles: ['project_lead', 'admin'] },
  ],
  initialState: 'backlog',
}
```

---

## Fluxo de Alocação de Custos

### Diagrama Visual

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     PROJETO MULTI-CÍRCULO                               │
│                                                                         │
│  Projeto: "App Mobile Cliente X"                                        │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Círculos Envolvidos (ProjectAllocation):                        │   │
│  │                                                                  │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │   │
│  │  │  Círculo Dev    │  │  Círculo UX     │  │  Círculo QA     │ │   │
│  │  │  Percentual: 60%│  │  Percentual: 25%│  │  Percentual: 15%│ │   │
│  │  │  Budget: Dev2024│  │  Budget: UX2024 │  │  Budget: QA2024 │ │   │
│  │  │  Role: owner    │  │  Role: contrib  │  │  Role: contrib  │ │   │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ═══════════════════════════════════════════════════════════════════   │
│                                                                         │
│  TimeEntry de João (membro do Círculo Dev):                             │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  4 horas trabalhadas @ R$100/h = R$400                          │   │
│  │  Card: "Implementar Login"                                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  REGRA: "by_percentage" (padrão do projeto)                      │   │
│  │                                                                  │   │
│  │  Distribuição automática:                                        │   │
│  │  ├── Budget Dev2024: R$240 (60%)  →  Expense criada             │   │
│  │  ├── Budget UX2024:  R$100 (25%)  →  Expense criada             │   │
│  │  └── Budget QA2024:  R$60  (15%)  →  Expense criada             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  REGRA ALTERNATIVA: "by_member_org"                              │   │
│  │                                                                  │   │
│  │  João pertence ao Círculo Dev, então:                            │   │
│  │  └── Budget Dev2024: R$400 (100%)  →  Expense única             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  REGRA ALTERNATIVA: "by_card_assignment"                         │   │
│  │                                                                  │   │
│  │  Card "Implementar Login" tem responsibleOrg = Círculo UX       │   │
│  │  └── Budget UX2024: R$400 (100%)  →  Expense única              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  REGRA ALTERNATIVA: "manual"                                     │   │
│  │                                                                  │   │
│  │  João define ao criar TimeEntry:                                 │   │
│  │  manualAllocation: [                                             │   │
│  │    { organization: 'Dev', percentage: 50 },                      │   │
│  │    { organization: 'UX', percentage: 50 },                       │   │
│  │  ]                                                               │   │
│  │  ├── Budget Dev2024: R$200 (50%)  →  Expense criada             │   │
│  │  └── Budget UX2024:  R$200 (50%)  →  Expense criada             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Fluxo de Processamento

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  TimeEntry   │────▶│  Verificar   │────▶│  Aplicar     │────▶│   Criar      │
│   Criado     │     │  Allocation  │     │   Regra      │     │  Expenses    │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                            │                    │                     │
                            ▼                    ▼                     ▼
                     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
                     │ Buscar Rate  │     │ Calcular     │     │  Atualizar   │
                     │ do Membro    │     │   Custo      │     │   Budgets    │
                     └──────────────┘     └──────────────┘     └──────────────┘
```

---

## Views e Relatórios

### Dashboard de Orçamento

```
┌─────────────────────────────────────────────────────────────────────────┐
│  💰 ORÇAMENTO: Desenvolvimento 2024/Q1                                  │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Total         Gasto          Comprometido     Disponível       │   │
│  │  R$150.000     R$87.500       R$12.000         R$50.500         │   │
│  │                                                                  │   │
│  │  ████████████████████████░░░░░░░░░░░░░  58.3% gasto             │   │
│  │  ████████████████████████████░░░░░░░░░  66.3% comprometido      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────┐ ┌─────────────────────────────────┐   │
│  │  📊 Por Projeto             │ │  📊 Por Categoria               │   │
│  │                             │ │                                 │   │
│  │  App Mobile      R$45.000   │ │  Labor           R$72.000      │   │
│  │  ██████████████████████████ │ │  █████████████████████████████ │   │
│  │                             │ │                                 │   │
│  │  Portal Admin    R$28.000   │ │  Software        R$12.000      │   │
│  │  █████████████████          │ │  ███████████                   │   │
│  │                             │ │                                 │   │
│  │  API v2          R$14.500   │ │  Infrastructure  R$3.500       │   │
│  │  █████████                  │ │  ███                           │   │
│  └─────────────────────────────┘ └─────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  📝 Últimas Despesas                                             │   │
│  │                                                                  │   │
│  │  Data    Descrição              Projeto        Valor    Status   │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │  28/12   João - 8h dev          App Mobile     R$800    ✓ Pago  │   │
│  │  27/12   Maria - 6h design      Portal         R$600    ⏳ Pend │   │
│  │  26/12   AWS EC2                API v2         R$350    ✓ Pago  │   │
│  │  26/12   Figma License          -              R$100    ✓ Pago  │   │
│  │  25/12   Pedro - 4h QA          App Mobile     R$320    ⏳ Pend │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Relatório de Projeto Multi-Círculo

```
┌─────────────────────────────────────────────────────────────────────────┐
│  📊 RELATÓRIO: App Mobile Cliente X                                     │
│  Período: Dezembro 2024                                                 │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  RESUMO GERAL                                                    │   │
│  │                                                                  │   │
│  │  Total de Horas: 200h          Custo Total: R$20.640            │   │
│  │  Cards Concluídos: 24          Story Points: 89                  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ALOCAÇÃO POR CÍRCULO                                            │   │
│  │                                                                  │   │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        │   │
│  │  │ Círculo Dev   │  │ Círculo UX    │  │ Círculo QA    │        │   │
│  │  │ (60%)         │  │ (25%)         │  │ (15%)         │        │   │
│  │  │               │  │               │  │               │        │   │
│  │  │ Horas: 120h   │  │ Horas: 48h    │  │ Horas: 32h    │        │   │
│  │  │ Custo: R$12k  │  │ Custo: R$5.7k │  │ Custo: R$2.9k │        │   │
│  │  │               │  │               │  │               │        │   │
│  │  │ Budget:       │  │ Budget:       │  │ Budget:       │        │   │
│  │  │ Dev 2024      │  │ Design 2024   │  │ QA 2024       │        │   │
│  │  └───────────────┘  └───────────────┘  └───────────────┘        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  DETALHAMENTO POR EPIC/STORY                                     │   │
│  │                                                                  │   │
│  │  📦 Epic: Autenticação                          56h | R$5.600   │   │
│  │  ├── 📋 Story: Login Social                     32h | R$3.200   │   │
│  │  │   └── Alocação: Dev 100%                                     │   │
│  │  ├── 📋 Story: Recuperar Senha                  16h | R$1.600   │   │
│  │  │   └── Alocação: Dev 70% | UX 30%                             │   │
│  │  └── 📋 Story: Biometria                        8h  | R$800    │   │
│  │      └── Alocação: Dev 50% | QA 50%                             │   │
│  │                                                                  │   │
│  │  📦 Epic: Dashboard                             72h | R$7.200   │   │
│  │  ├── 📋 Story: Gráficos                         40h | R$4.000   │   │
│  │  │   └── Alocação: Dev 60% | UX 40%                             │   │
│  │  └── 📋 Story: Filtros                          32h | R$3.200   │   │
│  │      └── Alocação: Dev 80% | QA 20%                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  MEMBROS E HORAS                                                 │   │
│  │                                                                  │   │
│  │  Membro          Círculo     Horas    Rate      Total           │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │  João Silva      Dev         80h      R$100     R$8.000         │   │
│  │  Maria Santos    UX          48h      R$120     R$5.760         │   │
│  │  Pedro Costa     Dev         40h      R$100     R$4.000         │   │
│  │  Ana Lima        QA          32h      R$90      R$2.880         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Resumo das Mudanças

### Novos Modelos

| Modelo | Descrição | Prioridade |
|--------|-----------|------------|
| `Milestone` | Sprints, releases, fases do projeto | Alta |
| `Budget` | Orçamentos por organização | Alta |
| `Expense` | Despesas individuais | Alta |
| `ProjectAllocation` | Regras de alocação para projetos multi-círculo | Alta |
| `MemberRate` | Taxas horárias por membro | Média |
| `Label` | Tags estruturadas com metadados | Média |
| `Workflow` | Estados customizáveis por projeto | Baixa |

### Campos Adicionais em Modelos Existentes

| Modelo | Campos Novos | Prioridade |
|--------|-------------|------------|
| `Card` | `type`, `parent`, `blockedBy`, `priority`, `storyPoints`, `progress`, `milestone`, `responsibleOrg`, `customAllocation`, `labels`, `budget` | Alta |
| `Project` | `collaboratingOrgs`, `allocation`, `projectType` | Alta |
| `TimeEntry` | `budget`, `billedTo`, `hourlyRate`, `cost`, `currency`, `billingStatus`, `expense`, `manualAllocation` | Alta |

### Novas Rotas de API

```
# Milestones
GET    /api/milestones
POST   /api/milestones
GET    /api/milestones/:id
PUT    /api/milestones/:id
DELETE /api/milestones/:id
GET    /api/milestones/:id/cards

# Budgets
GET    /api/budgets
POST   /api/budgets
GET    /api/budgets/:id
PUT    /api/budgets/:id
DELETE /api/budgets/:id
GET    /api/budgets/:id/expenses
GET    /api/budgets/:id/summary

# Expenses
GET    /api/expenses
POST   /api/expenses
GET    /api/expenses/:id
PUT    /api/expenses/:id
DELETE /api/expenses/:id
PUT    /api/expenses/:id/approve
PUT    /api/expenses/:id/reject

# Project Allocations
GET    /api/projects/:id/allocation
PUT    /api/projects/:id/allocation

# Member Rates
GET    /api/member-rates
POST   /api/member-rates
GET    /api/member-rates/:profileId
PUT    /api/member-rates/:id

# Labels
GET    /api/labels
POST   /api/labels
PUT    /api/labels/:id
DELETE /api/labels/:id

# Workflows
GET    /api/workflows
POST   /api/workflows
GET    /api/workflows/:id
PUT    /api/workflows/:id

# Reports
GET    /api/reports/budget-summary
GET    /api/reports/project-allocation/:projectId
GET    /api/reports/member-hours
```

---

## Roadmap Sugerido

### Fase 1: Fundação (2-3 semanas)

**Objetivo:** Adicionar hierarquia de tarefas e milestones

- [ ] Adicionar campos `type`, `parent`, `blockedBy`, `priority` ao Card
- [ ] Criar modelo Milestone
- [ ] API CRUD para Milestones
- [ ] UI: visualização de cards em árvore
- [ ] UI: filtro por milestone no Kanban
- [ ] UI: criar/editar milestone

### Fase 2: Orçamentos Básicos (2-3 semanas)

**Objetivo:** Controle financeiro por organização

- [ ] Criar modelo Budget
- [ ] Criar modelo Expense
- [ ] API CRUD para Budgets e Expenses
- [ ] UI: dashboard de orçamento
- [ ] UI: criar/editar budget
- [ ] UI: lançar despesas manuais

### Fase 3: Billing de Horas (2 semanas)

**Objetivo:** Conectar TimeEntry com orçamentos

- [ ] Criar modelo MemberRate
- [ ] Adicionar campos de billing ao TimeEntry
- [ ] Hook para calcular custo ao salvar TimeEntry
- [ ] Gerar Expense automaticamente de TimeEntry
- [ ] UI: configurar rate por membro
- [ ] UI: ver custo nas entradas de tempo

### Fase 4: Multi-Círculo (3-4 semanas)

**Objetivo:** Projetos compartilhados entre organizações

- [ ] Criar modelo ProjectAllocation
- [ ] Adicionar `collaboratingOrgs` ao Project
- [ ] Implementar regras de alocação (by_percentage, by_member_org, etc.)
- [ ] Distribuição automática de custos
- [ ] UI: configurar alocação do projeto
- [ ] UI: relatório de alocação por círculo
- [ ] UI: selecionar alocação manual no TimeEntry

### Fase 5: Refinamentos (2 semanas)

**Objetivo:** Labels estruturadas e workflows

- [ ] Criar modelo Label
- [ ] Migrar tags existentes para Labels
- [ ] Criar modelo Workflow
- [ ] UI: gerenciar labels
- [ ] UI: configurar workflow por projeto

---

## Considerações Técnicas

### Migrações de Dados

1. **Cards com tags** → Criar Labels e migrar
2. **Cards com status string** → Mapear para Workflow states
3. **TimeEntries existentes** → Adicionar campos de billing como null (unbilled)

### Performance

- Índices compostos para queries frequentes
- Agregações MongoDB para relatórios
- Cache de rates vigentes por sessão

### Compatibilidade

- Manter campos antigos durante transição
- API versioning se necessário
- Feature flags para rollout gradual

---

*Documento criado em: Janeiro 2025*
*Última atualização: Janeiro 2025*
