<template>
  <div class="container-fluid mb-2 mt-1">
    <nav class="nav-tabs">
      <NuxtLink to="/admin" class="nav-item">
        <i class="pi pi-chart-bar" />
        Dashboard
      </NuxtLink>

      <NuxtLink v-if="projects" to="/projects" class="nav-item">
        <i class="pi pi-th-large" />
        Projetos
        <Badge v-if="projects.length" :value="projects.length" severity="secondary" />
      </NuxtLink>

      <NuxtLink to="/wiki" class="nav-item">
        <i class="pi pi-book" />
        Wiki
      </NuxtLink>

      <NuxtLink to="/organizations" class="nav-item">
        <i class="pi pi-building" />
        Organização
      </NuxtLink>

      <NuxtLink v-if="members" to="/members" class="nav-item">
        <i class="pi pi-users" />
        Membros
        <Badge v-if="members.length" :value="members.length" severity="secondary" />
      </NuxtLink>

      <NuxtLink to="/chat/index" class="nav-item">
        <i class="pi pi-comments" />
        Chat (beta)
      </NuxtLink>

      <NuxtLink to="/time" class="nav-item">
        <i class="pi pi-clock" />
        Tempo
      </NuxtLink>
    </nav>

    <ChatJitsiMeet />
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  setup() {
    const mainStore = useMainStore()

    const repositories = computed(() => mainStore.repositories || [])
    const projects = computed(() => mainStore.projects)
    const members = computed(() => mainStore.organization?.members || [])

    return {
      repositories,
      projects,
      members,
    }
  },
}
</script>

<style scoped lang="scss">
@use '~/assets/css/variables' as *;

.nav-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  border-bottom: 1px solid $gray1;
  padding-bottom: 0.5rem;
}

.nav-item {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  color: $gray2;
  text-decoration: none;
  border-radius: $radius-md;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s;

  i {
    font-size: 1rem;
  }

  &:hover {
    background: $gray1;
    color: $gray3;
  }

  &.router-link-active {
    background: rgba($primary, 0.1);
    color: $primary;
  }
}
</style>
