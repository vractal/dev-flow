<template>
  <div class="projects-list p-3">
    <h6 class="text-muted mb-3">Projetos</h6>
    <div v-if="projects && projects.length">
      <div
        v-for="project in projects"
        :key="project._id"
        class="project-item"
      >
        <NuxtLink :to="`/projects/${project._id}`" class="project-link">
          <span
            class="project-color"
            :style="{ backgroundColor: project.color || '#02d35f' }"
          ></span>
          {{ project.name }}
        </NuxtLink>
      </div>
    </div>
    <div v-else class="text-muted text-center">
      <small>Nenhum projeto</small>
    </div>
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  name: 'Projects',
  setup() {
    const mainStore = useMainStore()
    return { mainStore }
  },
  computed: {
    projects() {
      return this.mainStore.projects || []
    },
  },
}
</script>

<style scoped>
.projects-list {
  min-width: 200px;
}

.project-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--app-border-color);
}

.project-item:last-child {
  border-bottom: none;
}

.project-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--app-text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}

.project-link:hover {
  color: var(--app-primary);
}

.project-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
