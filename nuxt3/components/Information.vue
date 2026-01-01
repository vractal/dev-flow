<template>
  <div v-if="project" class="information">
    <div class="info-container">
      <h4 class="info-title">Informacoes do Projeto</h4>

      <div class="info-grid">
        <div class="info-item">
          <label>Nome</label>
          <p>{{ project.name }}</p>
        </div>
        <div class="info-item">
          <label>Cor</label>
          <div class="color-display">
            <span
              class="color-preview"
              :style="{ backgroundColor: project.color || '#02d35f' }"
            />
            <span class="color-value">{{ project.color || '#02d35f' }}</span>
          </div>
        </div>
      </div>

      <div class="info-item">
        <label>Descricao</label>
        <p>{{ project.description || 'Sem descricao' }}</p>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <label>Dias do Ciclo</label>
          <p>{{ project.numberCycleDays || 30 }}</p>
        </div>
        <div class="info-item">
          <label>Dia Inicio Ciclo</label>
          <p>{{ project.startDayEachCycle || 5 }}</p>
        </div>
      </div>

      <div v-if="project.gitRepositoryLink" class="info-item">
        <label>Repositorio Git</label>
        <p>
          <a :href="project.gitRepositoryLink" target="_blank" class="info-link">
            <i class="pi pi-github" />
            {{ project.gitRepositoryLink }}
          </a>
        </p>
      </div>

      <div v-if="project.linkDocNextclound" class="info-item">
        <label>NextCloud</label>
        <p>
          <a :href="project.linkDocNextclound" target="_blank" class="info-link">
            <i class="pi pi-cloud" />
            {{ project.linkDocNextclound }}
          </a>
        </p>
      </div>

      <div v-if="project.matrixRoomLink" class="info-item">
        <label>Sala Matrix</label>
        <p>
          <a :href="project.matrixRoomLink" target="_blank" class="info-link">
            <i class="pi pi-comments" />
            {{ project.matrixRoomLink }}
          </a>
        </p>
      </div>

      <div v-if="project.documentationLink" class="info-item">
        <label>Documentacao</label>
        <p>
          <a :href="project.documentationLink" target="_blank" class="info-link">
            <i class="pi pi-book" />
            {{ project.documentationLink }}
          </a>
        </p>
      </div>

      <div v-if="project.tags?.length" class="info-item">
        <label>Tags</label>
        <div class="tags-container">
          <span v-for="tag in project.tags" :key="tag" class="tag-badge">
            {{ tag }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    project: {
      type: Object,
      required: true,
    },
  },
}
</script>

<style scoped>
.info-container {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1.5rem;
}

.info-title {
  color: var(--app-text-secondary);
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.info-item {
  margin-bottom: 1.25rem;
}

.info-item label {
  display: block;
  color: var(--app-text-muted);
  font-size: 0.85rem;
  margin-bottom: 0.375rem;
}

.info-item p {
  color: var(--app-text-secondary);
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
}

.color-display {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.color-preview {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--app-border-color);
}

.color-value {
  color: #6e7681;
  font-family: monospace;
  font-size: 0.9rem;
}

.info-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--app-info);
  text-decoration: none;
  font-size: 0.9rem;
  word-break: break-all;
}

.info-link:hover {
  text-decoration: underline;
}

.info-link i {
  flex-shrink: 0;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 20px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
}
</style>
