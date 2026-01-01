<template>
  <div class="calendar-container">
    <FullCalendar :options="calendarOptions" />
  </div>
</template>

<script setup>
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

const props = defineProps({
  cards: {
    type: Array,
    required: true,
  },
})

const router = useRouter()

const events = computed(() => {
  return props.cards.map((card) => {
    const projectId = card.project?._id || card.project
    return {
      id: card._id,
      title: card.title,
      start: card.start_date || card.due_date,
      end: card.end_date || card.due_date,
      backgroundColor: getStatusColor(card.status),
      borderColor: getStatusColor(card.status),
      extendedProps: {
        projectId,
        cardId: card._id,
      },
    }
  })
})

const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  weekends: true,
  events: events.value,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,dayGridWeek',
  },
  eventClick: (info) => {
    info.jsEvent.preventDefault()
    const { projectId, cardId } = info.event.extendedProps
    if (projectId && cardId) {
      router.push(`/projects/${projectId}?card=${cardId}`)
    }
  },
  height: 'auto',
  eventDisplay: 'block',
}))

function getStatusColor(status) {
  switch (status) {
    case 'published':
      return '#238636'
    case 'developing':
    case 'testing':
      return '#1f6feb'
    case 'ready_to_dev':
    case 'ready_to_test':
    case 'ready_to_prod':
      return '#9e6a03'
    default:
      return 'var(--app-border-color)'
  }
}
</script>

<style scoped>
.calendar-container {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1.25rem;
}

:deep(.fc) {
  --fc-border-color: var(--app-border-color);
  --fc-button-bg-color: var(--app-bg-tertiary);
  --fc-button-border-color: var(--app-border-color);
  --fc-button-hover-bg-color: var(--app-border-color);
  --fc-button-hover-border-color: #484f58;
  --fc-button-active-bg-color: var(--app-primary);
  --fc-button-active-border-color: var(--app-primary);
  --fc-today-bg-color: rgba(2, 211, 95, 0.1);
  --fc-neutral-bg-color: var(--app-text-inverse);
  --fc-page-bg-color: var(--app-bg-secondary);
  --fc-event-border-color: transparent;
}

:deep(.fc-toolbar-title) {
  color: var(--app-text-secondary);
  font-size: 1.1rem;
}

:deep(.fc-button) {
  color: var(--app-text-secondary) !important;
  font-size: 0.85rem;
}

:deep(.fc-button-active) {
  color: var(--app-text-inverse) !important;
}

:deep(.fc-col-header-cell-cushion) {
  color: var(--app-text-muted);
  font-weight: 500;
  font-size: 0.85rem;
}

:deep(.fc-daygrid-day-number) {
  color: var(--app-text-secondary);
  font-size: 0.85rem;
}

:deep(.fc-daygrid-day.fc-day-today) {
  background-color: rgba(2, 211, 95, 0.08);
}

:deep(.fc-event) {
  cursor: pointer;
  font-size: 0.8rem;
  padding: 2px 4px;
  border-radius: 4px;
}

:deep(.fc-event-title) {
  font-weight: 500;
}

:deep(.fc-daygrid-event-dot) {
  display: none;
}

:deep(.fc-scrollgrid) {
  border-color: var(--app-border-color);
}

:deep(.fc-scrollgrid td),
:deep(.fc-scrollgrid th) {
  border-color: var(--app-border-color);
}
</style>
