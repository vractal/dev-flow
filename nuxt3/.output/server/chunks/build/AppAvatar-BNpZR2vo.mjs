import { ref, computed, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent } from 'vue/server-renderer';
import script from './index-CrjD_3u7.mjs';
import { _ as _export_sfc, b as useRuntimeConfig } from './server.mjs';

const _sfc_main = {
  __name: "AppAvatar",
  __ssrInlineRender: true,
  props: {
    name: {
      type: String,
      default: null
    },
    email: {
      type: String,
      default: null
    },
    src: {
      type: String,
      default: null
    },
    size: {
      type: String,
      default: "2rem"
    }
  },
  setup(__props) {
    const props = __props;
    const config = useRuntimeConfig();
    const imgError = ref(false);
    const initials = computed(() => {
      if (!props.name) return "?";
      const parts = props.name.trim().split(" ");
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return props.name.substring(0, 2).toUpperCase();
    });
    const avatarSrc = computed(() => {
      var _a;
      if (!props.src || imgError.value) return null;
      if (props.src.startsWith("http")) return props.src;
      if (props.src.startsWith("/")) return props.src;
      const bucketUrl = ((_a = config.public) == null ? void 0 : _a.storageBucketUrl) || "";
      return bucketUrl ? `${bucketUrl}/${props.src}` : `/${props.src}`;
    });
    const wrapperStyle = computed(() => {
      const sizeNum = parseInt(props.size);
      return {
        width: props.size,
        height: props.size,
        fontSize: `${Math.max(sizeNum * 0.4, 10)}px`
      };
    });
    function onImgError() {
      imgError.value = true;
    }
    watch(
      () => props.src,
      () => {
        imgError.value = false;
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        class: "avatar-wrapper",
        style: unref(wrapperStyle)
      }, _attrs))} data-v-8bf2a19b>`);
      _push(ssrRenderComponent(unref(script), {
        image: unref(avatarSrc),
        label: !unref(avatarSrc) ? unref(initials) : void 0,
        shape: "circle",
        class: "app-avatar",
        onError: onImgError
      }, null, _parent));
      _push(`</div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppAvatar.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_3 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-8bf2a19b"]]);

export { __nuxt_component_3 as _ };
//# sourceMappingURL=AppAvatar-BNpZR2vo.mjs.map
