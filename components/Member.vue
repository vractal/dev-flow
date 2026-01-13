<template>
  <AppAvatar
    v-if="member"
    :name="member.name"
    :src="avatarSrc"
    :size="size"
  />
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const props = defineProps({
  id: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: '2rem',
  },
})

const config = useRuntimeConfig()
const mainStore = useMainStore()

const member = computed(() => {
  if (!props.id) return null
  const members = mainStore.organization?.members || []
  return members.find((m) => {
    const memberId = m._id || m.id
    return memberId?.toString() === props.id?.toString()
  })
})

const avatarSrc = computed(() => {
  if (!member.value?.avatarUrl) return null
  const baseUrl = config.public.storageUrl || ''
  return `${baseUrl}${member.value.avatarUrl}`
})
</script>
