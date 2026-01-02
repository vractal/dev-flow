<template>
  <div class="report">
    <!-- Header with Tabs and Export Actions -->
    <div class="report-header sticky">
      <div class="view-tabs">
        <button
          class="view-tab"
          :class="{ active: showFilters }"
          @click="openFilter"
        >
          <i class="pi pi-filter" />
          <span>Filtros</span>
        </button>
        <button
          class="view-tab"
          :class="{ active: showTimeline }"
          @click="openTimeline"
        >
          <i class="pi pi-clock" />
          <span>Timeline</span>
        </button>
        <button
          class="view-tab"
          :class="{ active: showCalendar }"
          @click="openCalendar"
        >
          <i class="pi pi-calendar" />
          <span>Calendario</span>
        </button>
        <button
          class="view-tab"
          :class="{ active: showHistory }"
          @click="openHistory"
        >
          <i class="pi pi-history" />
          <span>Historico</span>
        </button>
      </div>

      <!-- Export Actions - Always visible -->
      <div class="export-actions">
        <button class="action-btn" @click="exportToCSV">
          <i class="pi pi-download" />
          <span>CSV</span>
        </button>
        <button class="action-btn primary" @click="showPdfModal = true">
          <i class="pi pi-file-pdf" />
          <span>Gerar PDF</span>
        </button>
      </div>
    </div>

    <!-- Scrollable Content Area -->
    <div class="report-content">
      <!-- Filters View -->
      <div v-if="showFilters">
      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Total de Cards</span>
          <span class="stat-value">{{ cards.length }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Backlog</span>
          <span class="stat-value">{{ backlogCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Em Progresso</span>
          <span class="stat-value">{{ inProgressCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Concluidos</span>
          <span class="stat-value">{{ completedCount }}</span>
        </div>
      </div>

      <!-- Filters -->
      <div class="filter-section mb-4">
        <div class="filter-group">
          <label>Status:</label>
          <div class="filter-options">
            <label v-for="status in canvasStatus" :key="status" class="filter-checkbox">
              <input
                v-model="selectedStatus"
                type="checkbox"
                :value="status"
                @change="applyFilters"
              />
              {{ getStatusName(status) }}
            </label>
          </div>
        </div>

        <div v-if="canvasTags.length" class="filter-group">
          <label>Tags:</label>
          <div class="filter-options">
            <label v-for="tag in canvasTags" :key="tag" class="filter-checkbox">
              <input
                v-model="selectedTags"
                type="checkbox"
                :value="tag"
                @change="applyFilters"
              />
              {{ tag }}
            </label>
          </div>
        </div>

        <div v-if="canvasMembers.length" class="filter-group">
          <label>Membros:</label>
          <div class="filter-options">
            <label v-for="member in canvasMembers" :key="member._id" class="filter-checkbox">
              <input
                v-model="selectedMembers"
                type="checkbox"
                :value="member._id"
                @change="applyFilters"
              />
              {{ member.name }}
            </label>
          </div>
        </div>

        <div class="filter-group">
          <label>Periodo:</label>
          <div class="date-range">
            <input v-model="startDate" type="date" class="date-input" @change="applyFilters" />
            <span>ate</span>
            <input v-model="endDate" type="date" class="date-input" @change="applyFilters" />
          </div>
        </div>
      </div>

      <!-- Cards Table -->
      <div class="table-container">
        <h4 class="table-title">Lista de Cards ({{ filteredCards.length }})</h4>
        <table v-if="filteredCards.length" class="report-table">
          <thead>
            <tr>
              <th>Titulo</th>
              <th>Status</th>
              <th>Tags</th>
              <th>Membros</th>
              <th>Data Entregue</th>
              <th>Horas Gastas</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="card in filteredCards" :key="card._id">
              <td>{{ card.title }}</td>
              <td>
                <span class="badge" :class="getStatusClass(card.status)">
                  {{ getStatusName(card.status) }}
                </span>
              </td>
              <td>
                <span v-for="tag in card.tags" :key="tag" class="tag-badge mr-1">
                  {{ tag }}
                </span>
              </td>
              <td>
                <span v-for="memberId in card.members" :key="memberId" class="d-block">
                  {{ findMemberNameById(memberId) }}
                </span>
              </td>
              <td>{{ formatDate(card.end_date) }}</td>
              <td>{{ card.time_spent || '-' }}</td>
            </tr>
            <tr class="total-row">
              <td colspan="5" class="text-right"><strong>Total de Horas Gastas:</strong></td>
              <td><strong>{{ calculateTotalHours() }}</strong></td>
            </tr>
          </tbody>
        </table>
        <p v-else class="text-muted text-center py-4">Nenhum card encontrado com os filtros selecionados</p>
      </div>
    </div>

    <!-- Timeline View -->
    <div v-if="showTimeline">
      <h4 class="section-title mb-4">Timeline do Projeto</h4>
      <ReportTimeline :cards="cards" />
    </div>

    <!-- Calendar View -->
    <div v-if="showCalendar">
      <ReportCalendar :cards="cards" />
    </div>

    <!-- History View -->
    <div v-if="showHistory">
      <h4 class="section-title">Historico de Relatorios</h4>
      <div v-if="historical.length" class="table-container">
        <table class="report-table">
          <thead>
            <tr>
              <th>Titulo</th>
              <th>Data de criacao</th>
              <th>Acoes</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in historical" :key="item._id">
              <td>{{ item.title }}</td>
              <td>{{ formatDate(item.createdAt) }}</td>
              <td class="actions-cell">
                <a :href="`/api/projects/pdf?report=${item._id}`" target="_blank" class="icon-btn">
                  <i class="pi pi-file-pdf" />
                </a>
                <button class="icon-btn danger" @click="deleteReport(item._id)">
                  <i class="pi pi-trash" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="empty-state">
        <i class="pi pi-file" />
        <p>Nenhum relatorio gerado ainda</p>
      </div>
    </div>
    </div>

    <!-- PDF Export Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showPdfModal" class="modal-overlay" @click.self="showPdfModal = false">
          <div class="modal-content large">
            <div class="modal-header">
              <h3>Editar Relatorio PDF</h3>
              <button class="modal-close" @click="showPdfModal = false">
                <i class="pi pi-times" />
              </button>
            </div>
            <div class="modal-body">
              <div class="form-field mb-4">
                <label>Titulo do Relatorio</label>
                <input v-model="pdfForm.title" type="text" class="form-input" />
              </div>
              <div class="form-field mb-4">
                <label>Conteudo</label>
                <ClientOnly>
                  <QuillEditor v-model:content="pdfForm.html" content-type="html" theme="snow" />
                </ClientOnly>
              </div>
              <div class="modal-actions">
                <button class="btn-save" @click="exportToPDF">
                  <i class="pi pi-download mr-2" />
                  Exportar PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'
import columns from '~/content/columns.json'

// Dynamic import for Quill to avoid SSR issues
const QuillEditor = defineAsyncComponent(() =>
  import('@vueup/vue-quill').then(m => m.QuillEditor)
)

const props = defineProps({
  cards: {
    type: Array,
    default: () => [],
  },
  project: {
    type: Object,
    required: true,
  },
})

const config = useRuntimeConfig()
const { getAuthHeader } = useAuth()
const mainStore = useMainStore()

const showFilters = ref(true)
const showTimeline = ref(false)
const showCalendar = ref(false)
const showHistory = ref(false)
const showPdfModal = ref(false)

const selectedStatus = ref([])
const selectedTags = ref([])
const selectedMembers = ref([])
const startDate = ref('')
const endDate = ref('')
const filteredCards = ref([])
const historical = ref([])

const pdfForm = ref({
  title: '',
  html: '',
})

const members = computed(() => mainStore.organization?.members || [])

const canvasStatus = computed(() => {
  const statusSet = new Set()
  props.cards.forEach((card) => statusSet.add(card.status))
  return [...statusSet]
})

const canvasTags = computed(() => {
  const tagSet = new Set()
  props.cards.forEach((card) => {
    (card.tags || []).forEach((tag) => tagSet.add(tag))
  })
  return [...tagSet]
})

const canvasMembers = computed(() => {
  const memberIds = props.cards.reduce((ids, card) => [...ids, ...(card.members || [])], [])
  return members.value.filter((m) => memberIds.includes(m._id))
})

const backlogCount = computed(() => props.cards.filter((c) => c.status === 'backlog').length)
const inProgressCount = computed(() =>
  props.cards.filter((c) =>
    ['developing', 'testing', 'ready_to_dev', 'ready_to_test'].includes(c.status)
  ).length
)
const completedCount = computed(() =>
  props.cards.filter((c) => ['published', 'ready_to_prod'].includes(c.status)).length
)

function getStatusName(statusId) {
  for (const col of Object.values(columns)) {
    const status = col.status.find((s) => s.id === statusId)
    if (status) return status.name
  }
  return statusId
}

function getStatusClass(statusId) {
  if (statusId === 'published') return 'bg-success'
  if (['developing', 'testing'].includes(statusId)) return 'bg-primary'
  if (['ready_to_dev', 'ready_to_test', 'ready_to_prod'].includes(statusId)) return 'bg-warning'
  return 'bg-secondary'
}

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('pt-BR')
}

function formatDateLong(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function findMemberNameById(memberId) {
  // Handle case where memberId is already a populated object
  if (typeof memberId === 'object' && memberId?.name) {
    return memberId.name
  }
  // Extract ID if it's an object with _id
  const id = memberId?._id || memberId
  const member = members.value.find((m) => m._id === id || m._id?.toString() === id?.toString())
  return member?.name || 'Membro nao encontrado'
}

function applyFilters() {
  filteredCards.value = props.cards.filter((item) => {
    const statusMatch =
      selectedStatus.value.length === 0 || selectedStatus.value.includes(item.status)
    const tagsMatch =
      selectedTags.value.length === 0 ||
      (item.tags || []).some((tag) => selectedTags.value.includes(tag))
    const membersMatch =
      selectedMembers.value.length === 0 ||
      (item.members || []).some((id) => selectedMembers.value.includes(id))
    const startDateMatch =
      !startDate.value || new Date(item.updatedAt) >= new Date(startDate.value)
    const endDateMatch = !endDate.value || new Date(item.updatedAt) <= new Date(endDate.value)
    return statusMatch && tagsMatch && membersMatch && startDateMatch && endDateMatch
  })
}

function calculateTotalHours() {
  return filteredCards.value.reduce((total, item) => total + (item.time_spent || 0), 0)
}

function exportToCSV() {
  const csvData = filteredCards.value.map((item) => [
    item.title,
    getStatusName(item.status),
    (item.tags || []).join(', '),
    (item.members || []).map((id) => findMemberNameById(id)).join(', '),
    formatDate(item.end_date),
    item.time_spent || '',
  ])

  const csvRows = [
    ['Titulo', 'Status', 'Tags', 'Membros', 'Data Entregue', 'Horas Gastas'],
    ...csvData,
  ]
  const csvContent = csvRows.map((row) => row.join(';')).join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.project.name}_report.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function groupCardsByTagsWithBracket(cards) {
  const groupedCards = {
    published: {},
    others: {},
  }

  cards.forEach((card) => {
    const tagWithBracket = (card.tags || []).find((tag) => tag.includes('[')) || 'Sem categoria'

    if (card.status === 'published') {
      if (!groupedCards.published[tagWithBracket]) {
        groupedCards.published[tagWithBracket] = []
      }
      groupedCards.published[tagWithBracket].push(card)
    } else {
      if (!groupedCards.others[tagWithBracket]) {
        groupedCards.others[tagWithBracket] = []
      }
      groupedCards.others[tagWithBracket].push(card)
    }
  })

  return groupedCards
}

function generatePDFContent() {
  const pathFile = config.public.storageBucketUrl || ''
  pdfForm.value.title = `${props.project.name} - Relatorio de Tarefas realizadas no periodo de xx/xx a xx/xx Ciclo XX`

  const groupedCards = groupCardsByTagsWithBracket(filteredCards.value)

  let htmlContent = `
    <h1>Contexto</h1>
    <p></p>
    <h1>Resumo da tarefas realizadas no ciclo:</h1>
  `
  let htmlDetal = `<hr />
    <h1>Detalhamento das tarefas entregues:</h1>`
  let count = 0

  for (const [tag, cards] of Object.entries(groupedCards.published)) {
    htmlContent += `
      <h3>${tag} - Entregue ${cards.length} tarefas.</h3>
    `
    for (const card of cards) {
      htmlContent += `
        <p>- ${card.title}. Entregue em ${formatDateLong(card.end_date)}.`
      if (card.time_spent) {
        htmlContent += ` Resultando ${card.time_spent} horas gastas de trabalho.`
      }
      htmlContent += `</p>`

      if (card.note || card.test_instructions || (card.images && card.images.length > 0)) {
        count = count + 1

        htmlDetal += `<h2>${count} - ${card.title}</h2>`
        if (card.note) {
          htmlDetal += `<h4>Descricao da tarefa:</h4><p>${card.note}</p>`
        }

        if (card.test_instructions) {
          htmlDetal += `<h4>Instrucoes de teste:</h4><p>${card.test_instructions}</p>`
        }

        for (const image of card.images || []) {
          const imgUrl = image.url?.startsWith('/') ? image.url : pathFile + image.url
          htmlDetal += `<img src="${imgUrl}" alt="${count}" style="max-width:100%;margin:10px 0" /><br />`
        }
        htmlDetal += `<hr />`
      }
    }
  }

  let htmlForecast = `
    <h1>Previsao das atividades para o proximo ciclo:</h1>`

  for (const [tag, cards] of Object.entries(groupedCards.others)) {
    htmlForecast += `
      <h3>${tag} - Previstas ${cards.length} tarefas.</h3>
    `

    for (const card of cards) {
      htmlForecast += `<p>- ${card.title}.`
      if (card.due_date) {
        htmlForecast += ` Previsao de conclusao ${formatDateLong(card.due_date)}. `
      }
      if (card.time_estimate) {
        htmlForecast += `Previstas ${card.time_estimate} horas gastas de trabalho.`
      }
      htmlForecast += `</p>`
    }
  }

  pdfForm.value.html = htmlContent + htmlDetal + htmlForecast
}

async function exportToPDF() {
  try {
    const response = await $fetch(`/api/projects/${props.project._id}/report`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: {
        title: pdfForm.value.title,
        html: pdfForm.value.html,
      },
    })
    showPdfModal.value = false
    openHistory()
    window.open(`/api/projects/pdf?report=${response._id}`)
  } catch (error) {
    console.error('Error exporting PDF:', error)
  }
}

async function getHistory() {
  try {
    historical.value = await $fetch(`/api/projects/reports/${props.project._id}`, {
      headers: getAuthHeader(),
    })
  } catch (error) {
    console.error('Error loading history:', error)
    historical.value = []
  }
}

async function deleteReport(id) {
  if (confirm('Tem certeza de que deseja excluir o relatorio?')) {
    try {
      await $fetch(`/api/projects/delete/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      })
      getHistory()
    } catch (error) {
      console.error('Error deleting report:', error)
    }
  }
}

function openFilter() {
  showFilters.value = true
  showTimeline.value = false
  showCalendar.value = false
  showHistory.value = false
}

function openTimeline() {
  showFilters.value = false
  showTimeline.value = true
  showCalendar.value = false
  showHistory.value = false
}

function openCalendar() {
  showFilters.value = false
  showTimeline.value = false
  showCalendar.value = true
  showHistory.value = false
}

function openHistory() {
  showFilters.value = false
  showTimeline.value = false
  showCalendar.value = false
  showHistory.value = true
  getHistory()
}

// Initialize
watch(
  () => props.cards,
  () => applyFilters(),
  { immediate: true, deep: true }
)

watch(
  filteredCards,
  () => generatePDFContent(),
  { deep: true }
)
</script>

<style scoped>
.report {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Report Header */
.report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.report-header.sticky {
  position: sticky;
  top: 0;
  background: var(--app-bg-primary);
  z-index: 10;
}

.report-content {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

/* View Tabs */
.view-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.view-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.15s;
}

.view-tab:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.view-tab.active {
  background: var(--app-bg-tertiary);
  border-color: var(--app-primary);
  color: var(--app-primary);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.stat-card {
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  padding: 0.625rem 0.875rem;
  text-align: center;
}

.stat-label {
  display: block;
  color: var(--app-text-muted);
  font-size: 0.75rem;
  margin-bottom: 0.25rem;
}

.stat-value {
  display: block;
  color: var(--app-text-primary);
  font-size: 1.25rem;
  font-weight: 600;
}

/* Filter Section */
.filter-section {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.filter-group {
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--app-border-color);
}

.filter-group:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.filter-group > label {
  display: block;
  color: var(--app-text-muted);
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--app-text-secondary);
  cursor: pointer;
  font-size: 0.9rem;
}

.filter-checkbox input {
  accent-color: var(--app-primary);
}

.date-range {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.date-range span {
  color: var(--app-text-muted);
}

.date-input {
  padding: 0.5rem 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.date-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

/* Export Actions */
.export-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.875rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.action-btn.primary {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.action-btn.primary:hover {
  background: var(--app-primary-hover);
  border-color: var(--app-primary-hover);
}

/* Table */
.table-container {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1.25rem;
  overflow-x: auto;
}

.table-title {
  color: var(--app-text-secondary);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
}

.section-title {
  color: var(--app-text-secondary);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  color: var(--app-text-secondary);
}

.report-table th {
  text-align: left;
  padding: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
  color: var(--app-text-muted);
  font-size: 0.85rem;
  font-weight: 500;
}

.report-table td {
  padding: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
}

.report-table tr:last-child td {
  border-bottom: none;
}

.total-row {
  background: var(--app-bg-tertiary);
}

.total-row td {
  border-bottom: none !important;
}

.tag-badge {
  display: inline-block;
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  padding: 0.125rem 0.5rem;
  border-radius: 10px;
  font-size: 0.75rem;
  margin-right: 0.25rem;
}

.actions-cell {
  display: flex;
  gap: 0.5rem;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  cursor: pointer;
  transition: all 0.15s;
  text-decoration: none;
}

.icon-btn:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.icon-btn.danger:hover {
  border-color: var(--app-danger);
  color: var(--app-danger);
}

/* Badges */
.badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.bg-success {
  background-color: var(--app-primary);
  color: #fff;
}

.bg-primary {
  background-color: #1f6feb;
  color: #fff;
}

.bg-warning {
  background-color: #9e6a03;
  color: #fff;
}

.bg-secondary {
  background-color: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  color: #484f58;
  text-align: center;
}

.empty-state i {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  position: relative;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-content.large {
  max-width: 900px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--app-border-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 1.1rem;
}

.modal-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(139, 148, 158, 0.1);
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.15s;
}

.modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

.modal-body {
  padding: 1.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid var(--app-border-color);
  margin-top: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  color: var(--app-text-muted);
  font-size: 0.85rem;
}

.form-input {
  padding: 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.form-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.5rem;
  background: var(--app-primary);
  border: none;
  border-radius: 8px;
  color: var(--app-text-inverse);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-save:hover {
  background: var(--app-primary-hover);
}

/* Quill Editor Styles */
:deep(.ql-toolbar) {
  background: var(--app-bg-tertiary);
  border-color: var(--app-border-color) !important;
  border-radius: 6px 6px 0 0;
}

:deep(.ql-container) {
  background: var(--app-bg-primary);
  border-color: var(--app-border-color) !important;
  border-radius: 0 0 6px 6px;
  min-height: 300px;
}

:deep(.ql-editor) {
  color: var(--app-text-secondary);
  min-height: 300px;
}

:deep(.ql-editor.ql-blank::before) {
  color: #484f58;
}

:deep(.ql-stroke) {
  stroke: var(--app-text-muted) !important;
}

:deep(.ql-fill) {
  fill: var(--app-text-muted) !important;
}

:deep(.ql-picker-label) {
  color: var(--app-text-muted) !important;
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .view-tab span {
    display: none;
  }

  .date-range {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
