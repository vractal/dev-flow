<template>
  <div class="avatar-wrapper" :style="wrapperStyle">
    <Avatar
      :image="avatarSrc"
      :label="!avatarSrc ? initials : undefined"
      shape="circle"
      class="app-avatar"
      @error="onImgError"
    />
  </div>
</template>

<script setup>
import Avatar from 'primevue/avatar'

const props = defineProps({
  name: {
    type: String,
    default: null,
  },
  email: {
    type: String,
    default: null,
  },
  src: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: '2rem',
  },
})

const config = useRuntimeConfig()
const imgError = ref(false)

const initials = computed(() => {
  if (!props.name) return '?'
  const parts = props.name.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return props.name.substring(0, 2).toUpperCase()
})

const avatarSrc = computed(() => {
  if (!props.src || imgError.value) return null
  if (props.src.startsWith('http')) return props.src
  if (props.src.startsWith('/')) return props.src
  const bucketUrl = config.public?.storageBucketUrl || ''
  return bucketUrl ? `${bucketUrl}/${props.src}` : `/${props.src}`
})

const wrapperStyle = computed(() => {
  const sizeNum = parseInt(props.size)
  return {
    width: props.size,
    height: props.size,
    fontSize: `${Math.max(sizeNum * 0.4, 10)}px`,
  }
})

function onImgError() {
  imgError.value = true
}

watch(
  () => props.src,
  () => {
    imgError.value = false
  }
)
</script>

<style scoped>
.avatar-wrapper {
  display: inline-flex;
  flex-shrink: 0;
}

.avatar-wrapper :deep(.app-avatar) {
  width: 100% !important;
  height: 100% !important;
  background: linear-gradient(135deg, var(--app-bg-tertiary) 0%, var(--app-border-color) 100%);
  border: 2px solid var(--app-border-color);
  color: var(--app-text-secondary);
  font-weight: 600;
}

.avatar-wrapper :deep(.app-avatar img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
