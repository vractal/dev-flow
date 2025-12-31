import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { computed } from 'vue';

const FEATURE_DEFAULTS = {
  chatEnabled: false
};
function useFeatures() {
  const { user } = useAuth();
  const mainStore = useMainStore();
  const organization = computed(() => mainStore.organization);
  function resolveFeature(feature) {
    var _a, _b, _c, _d;
    const userSetting = (_b = (_a = user.value) == null ? void 0 : _a.settings) == null ? void 0 : _b[feature];
    if (userSetting !== void 0 && userSetting !== null) {
      return userSetting;
    }
    const orgSetting = (_d = (_c = organization.value) == null ? void 0 : _c.settings) == null ? void 0 : _d[feature];
    if (orgSetting !== void 0 && orgSetting !== null) {
      return orgSetting;
    }
    return FEATURE_DEFAULTS[feature];
  }
  const isChatEnabled = computed(() => resolveFeature("chatEnabled"));
  function getFeatureSource(feature) {
    var _a, _b, _c, _d;
    const userSetting = (_b = (_a = user.value) == null ? void 0 : _a.settings) == null ? void 0 : _b[feature];
    if (userSetting !== void 0 && userSetting !== null) {
      return "user";
    }
    const orgSetting = (_d = (_c = organization.value) == null ? void 0 : _c.settings) == null ? void 0 : _d[feature];
    if (orgSetting !== void 0 && orgSetting !== null) {
      return "organization";
    }
    return "default";
  }
  return {
    isChatEnabled,
    resolveFeature,
    getFeatureSource,
    FEATURE_DEFAULTS
  };
}

export { useFeatures as u };
//# sourceMappingURL=useFeatures-D0M3ekeS.mjs.map
