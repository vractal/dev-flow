<template>
  <div
    v-if="show"
    :class="{ minimized: minimized, maximized: !minimized }"
    class="videocall"
  >
    <button class="btn btn-primary toggle-btn" @click="toggleMinimize">
      {{ minimized ? 'Maximizar' : 'Minimizar' }}
    </button>
    <button class="btn btn-danger close-btn" @click="closeCall">
      Fechar
    </button>
    <div class="jitsi-placeholder">
      <p>Video Call</p>
      <small>Jitsi integration pending</small>
    </div>
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  setup() {
    const mainStore = useMainStore()
    const { user } = useAuth()
    const minimized = ref(false)

    const show = computed(() => mainStore.showVideoCall)
    const activeRoom = computed(() => mainStore.activeRoom)

    function toggleMinimize() {
      minimized.value = !minimized.value
    }

    function closeCall() {
      mainStore.stopVideoCall()
    }

    return {
      show,
      minimized,
      activeRoom,
      user,
      toggleMinimize,
      closeCall,
    }
  },
}
</script>

<style scoped lang="scss">
@use '~/assets/css/variables' as *;

.videocall {
  position: fixed;
  right: 0;
  bottom: 0;
  z-index: 1000000;
  border: 1px solid $gray1;
  background-color: rgba(22, 27, 34, 0.95);
  display: flex;
  flex-direction: column;
}

.maximized {
  top: 0;
  left: 40%;
}

.minimized {
  right: 0;
  height: 200px;
  width: 300px;
}

.toggle-btn,
.close-btn {
  position: absolute;
  top: 10px;
  z-index: 100000000;
}

.toggle-btn {
  left: 10px;
}

.close-btn {
  right: 10px;
}

.jitsi-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: $gray3;
  padding: 2rem;
  text-align: center;

  p {
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
  }

  small {
    color: $gray2;
  }
}
</style>
