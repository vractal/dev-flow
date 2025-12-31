<template>
  <div v-if="organization" class="container-fluid">
    <div class="mt-1 ml-4 d-flex justify-content-start relative">
      <Logo class="logo-top" />
      <div>
        <h3>{{ organization.name }}</h3>
        <p :class="{ hide: !organization.description }">
          {{ organization.description || 'descrição' }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  setup() {
    const mainStore = useMainStore()
    const organization = computed(() => mainStore.organization)

    return {
      organization,
    }
  },
}
</script>

<style scoped>
.logo-top {
  position: absolute;
  bottom: 20px;
  left: -30px;
  height: auto;
  z-index: 0;
  opacity: 0.9;
}

.navbar-brand {
  margin-bottom: -16px;
}

.hide {
  visibility: hidden;
}

.relative {
  position: relative;
}
</style>
