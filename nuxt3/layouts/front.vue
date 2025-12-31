<template>
  <div class="main bg-dark">
    <slot />
  </div>
</template>

<style scoped>
.main {
  min-height: 100vh;
  background-color: #0d1117;
  color: #c9d1d9;
}

.bg-dark {
  background-color: #161b22;
}
</style>
