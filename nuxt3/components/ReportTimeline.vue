<template>
  <div class="timeline">
    <div
      v-for="(card, index) in timelineTasks"
      :key="card._id"
      :class="{
        'timeline-container': true,
        left: index % 2 === 0,
        right: index % 2 !== 0,
      }"
    >
      <div class="timeline-content">
        <h2>{{ formatDate(card.end_date) }}</h2>
        <h3>{{ card.title }}</h3>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p v-html="replaceLinks(card.note)" />
      </div>
    </div>
    <p v-if="!timelineTasks.length" class="empty-message">
      Nenhum card marcado para timeline
    </p>
  </div>
</template>

<script setup>
const props = defineProps({
  cards: {
    type: Array,
    required: true,
  },
})

const timelineTasks = computed(() => {
  return props.cards.filter((task) => task.timeline === true)
})

function formatDate(date) {
  if (date) {
    return new Date(date).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
  return ''
}

function replaceLinks(note) {
  if (!note) return ''

  const linkRegex = /(https:\/\/[^\s]+)/g
  return note.replace(linkRegex, (match) => {
    return `<br><a href="${match}" class="timeline-link" target="_blank">Documento</a>`
  })
}
</script>

<style scoped>
.timeline {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  margin-bottom: 100px;
}

.timeline::after {
  content: '';
  position: absolute;
  width: 4px;
  background-color: var(--app-bg-tertiary);
  top: 0;
  bottom: 0;
  left: 50%;
  margin-left: -2px;
}

.timeline-container {
  padding: 10px 40px;
  position: relative;
  background-color: inherit;
  width: 50%;
}

.timeline-container::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  right: -10px;
  background-color: var(--app-bg-primary);
  border: 3px solid var(--app-primary);
  top: 15px;
  border-radius: 50%;
  z-index: 1;
}

.left {
  left: 0;
}

.right {
  left: 50%;
}

.left::before {
  content: ' ';
  height: 0;
  position: absolute;
  top: 18px;
  width: 0;
  z-index: 1;
  right: 30px;
  border: medium solid var(--app-border-color);
  border-width: 10px 0 10px 10px;
  border-color: transparent transparent transparent var(--app-border-color);
}

.right::before {
  content: ' ';
  height: 0;
  position: absolute;
  top: 18px;
  width: 0;
  z-index: 1;
  left: 30px;
  border: medium solid var(--app-border-color);
  border-width: 10px 10px 10px 0;
  border-color: transparent var(--app-border-color) transparent transparent;
}

.right::after {
  left: -10px;
}

.timeline-content {
  padding: 1.25rem;
  background-color: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  position: relative;
  border-radius: 8px;
}

.timeline-content h2 {
  color: var(--app-primary);
  font-size: 0.85rem;
  font-weight: 500;
  margin: 0 0 0.5rem 0;
}

.timeline-content h3 {
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
}

.timeline-content p {
  color: var(--app-text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 0;
}

.timeline-content :deep(.timeline-link) {
  color: var(--app-info);
  text-decoration: underline;
}

.empty-message {
  text-align: center;
  color: #484f58;
  padding: 3rem;
}

@media (max-width: 768px) {
  .timeline::after {
    left: 20px;
  }

  .timeline-container {
    width: 100%;
    padding-left: 50px;
    padding-right: 15px;
  }

  .timeline-container::before {
    left: 35px;
    border: medium solid var(--app-border-color);
    border-width: 10px 10px 10px 0;
    border-color: transparent var(--app-border-color) transparent transparent;
  }

  .left::after,
  .right::after {
    left: 10px;
  }

  .right {
    left: 0;
  }
}
</style>
