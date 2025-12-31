import { useMainStore } from '~/stores/main'

// Default feature settings (disabled by default)
const FEATURE_DEFAULTS = {
  chatEnabled: false,
}

export function useFeatures() {
  const { user } = useAuth()
  const mainStore = useMainStore()

  // Get organization from store
  const organization = computed(() => mainStore.organization)

  // Resolve a feature setting with priority: user > org > default
  function resolveFeature<K extends keyof typeof FEATURE_DEFAULTS>(
    feature: K
  ): boolean {
    // 1. Check user setting first (highest priority)
    const userSetting = user.value?.settings?.[feature]
    if (userSetting !== undefined && userSetting !== null) {
      return userSetting
    }

    // 2. Check organization setting
    const orgSetting = organization.value?.settings?.[feature]
    if (orgSetting !== undefined && orgSetting !== null) {
      return orgSetting
    }

    // 3. Fall back to default
    return FEATURE_DEFAULTS[feature]
  }

  // Computed for chat enabled
  const isChatEnabled = computed(() => resolveFeature('chatEnabled'))

  // Get the source of a feature setting (for display in UI)
  function getFeatureSource<K extends keyof typeof FEATURE_DEFAULTS>(
    feature: K
  ): 'user' | 'organization' | 'default' {
    const userSetting = user.value?.settings?.[feature]
    if (userSetting !== undefined && userSetting !== null) {
      return 'user'
    }

    const orgSetting = organization.value?.settings?.[feature]
    if (orgSetting !== undefined && orgSetting !== null) {
      return 'organization'
    }

    return 'default'
  }

  return {
    isChatEnabled,
    resolveFeature,
    getFeatureSource,
    FEATURE_DEFAULTS,
  }
}
