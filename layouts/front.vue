<template>
  <div class="main bg-dark">
    <slot />
  </div>
</template>

<style scoped>
.main {
  min-height: 100vh;
  background-color: var(--app-bg-primary);
  color: var(--app-text-secondary);
}

.bg-dark {
  background-color: var(--app-bg-secondary);
}
</style>
