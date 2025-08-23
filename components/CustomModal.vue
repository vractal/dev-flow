<template>
  <div v-if="visible" class="custom-overlay" @click.self="$emit('close')">
    <div class="custom-popup">
      <button class="close-btn" @click="$emit('close')">×</button>
      <div v-on="$listeners">
        <slot />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CustomModal',
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
  },
}
</script>

<style scoped>
.custom-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}
.custom-popup {
  position: relative;
  background: transparent;
  border: none;
  min-width: 400px;
  max-width: 90%;
}
.close-btn {
  position: absolute;
  top: 8px;
  right: 12px;
  border: none;
  background: transparent;
  font-size: 1.5rem;
  color: #fff;
  cursor: pointer;
}
</style>
