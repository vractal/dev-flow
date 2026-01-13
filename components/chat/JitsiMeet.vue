<template>
  <div
    v-if="show"
    :class="{ minimized: minimized, maximized: !minimized, videocall: true }"
    class="videocall"
  >
    <Button severity="success" rounded class="button" @click="toggleMinimize">
      {{ minimized ? 'Maximizar' : 'Minimizar' }}
    </Button>
    <!-- Jitsi integration placeholder - needs Vue 3 compatible package -->
    <div class="jitsi-placeholder">
      <p>Video Call: {{ roomName }}</p>
    </div>
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  props: {
    isContinuation: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const mainStore = useMainStore()
    const config = useRuntimeConfig()
    return {
      mainStore,
      jitsiServerUrl: config.public.jitsiServerUrl || '',
    }
  },
  data() {
    return {
      minimized: false,
    }
  },
  computed: {
    show() {
      return this.mainStore.showVideoCall
    },
    roomName() {
      return this.mainStore.activeRoom?.replace(/\W/g, '') || ''
    },
  },
  watch: {
    show(current, old) {
      if (current === true && old === false) {
        this.minimized = false
      }
    },
  },
  methods: {
    toggleMinimize() {
      this.minimized = !this.minimized
    },
  },
}
</script>

<style scoped>
.videocall {
  position: fixed;
  right: 0;
  bottom: 0;
  z-index: 1000000;
  border: 1px solid gray;
  background-color: rgba(40, 40, 40, 0.7);
}
.maximized {
  top: 0;
  left: 40%;
}
.minimized {
  right: 0;
  height: 300px;
  width: 300px;
}
.button {
  position: absolute;
  margin-bottom: -100px;
  z-index: 100000000;
}
.jitsi-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #fff;
}
</style>
