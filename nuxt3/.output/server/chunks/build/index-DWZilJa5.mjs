import { defineComponent, ref, computed, mergeProps, unref, isRef, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderAttr, ssrRenderStyle, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { _ as _export_sfc, b as useRuntimeConfig } from './server.mjs';
import { _ as __nuxt_component_3 } from './AppAvatar-BNpZR2vo.mjs';
import script$2 from './index-B1NugN7B.mjs';
import script$1 from './index-CSPNr5LD.mjs';
import script from './index-CaKEmZLn.mjs';
import { u as useFeatures } from './useFeatures-D0M3ekeS.mjs';
import '../nitro/nitro.mjs';
import 'jsonwebtoken';
import 'crypto';
import 'mongoose';
import 'fs/promises';
import 'path';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import '@primevue/core/base/style';
import '@primevue/core/basecomponent/style';
import '@primeuix/styles/autocomplete';
import '@primeuix/utils/object';
import '@primeuix/styles/cascadeselect';
import '@primeuix/styles/checkbox';
import '@primeuix/styles/checkboxgroup';
import '@primeuix/styles/colorpicker';
import '@primeuix/styles/datepicker';
import '@primeuix/styles/floatlabel';
import '@primeuix/styles/iconfield';
import '@primeuix/styles/iftalabel';
import '@primeuix/styles/inputchips';
import '@primeuix/styles/inputgroup';
import '@primeuix/styles/inputnumber';
import '@primeuix/styles/inputotp';
import '@primeuix/styles/inputtext';
import '@primeuix/styles/knob';
import '@primeuix/styles/listbox';
import '@primeuix/styles/multiselect';
import '@primeuix/styles/password';
import '@primeuix/styles/radiobutton';
import '@primeuix/styles/radiobuttongroup';
import '@primeuix/styles/rating';
import '@primeuix/styles/select';
import '@primeuix/styles/selectbutton';
import '@primeuix/styles/slider';
import '@primeuix/styles/textarea';
import '@primeuix/styles/togglebutton';
import '@primeuix/styles/toggleswitch';
import '@primeuix/styles/treeselect';
import '@primeuix/styles/button';
import '@primeuix/styles/buttongroup';
import '@primeuix/styles/speeddial';
import '@primeuix/styles/splitbutton';
import '@primeuix/styles/datatable';
import '@primeuix/styles/dataview';
import '@primeuix/styles/orderlist';
import '@primeuix/styles/organizationchart';
import '@primeuix/styles/paginator';
import '@primeuix/styles/picklist';
import '@primeuix/styles/tree';
import '@primeuix/styles/treetable';
import '@primeuix/styles/timeline';
import '@primeuix/styles/virtualscroller';
import '@primeuix/styles/accordion';
import '@primeuix/styles/card';
import '@primeuix/styles/divider';
import '@primeuix/styles/fieldset';
import '@primeuix/styles/panel';
import '@primeuix/styles/scrollpanel';
import '@primeuix/styles/splitter';
import '@primeuix/styles/stepper';
import '@primeuix/styles/tabview';
import '@primeuix/styles/tabs';
import '@primeuix/styles/toolbar';
import '@primeuix/styles/confirmdialog';
import '@primeuix/styles/confirmpopup';
import '@primeuix/styles/dialog';
import '@primeuix/styles/drawer';
import '@primeuix/styles/popover';
import '@primeuix/styles/fileupload';
import '@primeuix/styles/breadcrumb';
import '@primeuix/styles/contextmenu';
import '@primeuix/styles/dock';
import '@primeuix/styles/menu';
import '@primeuix/styles/menubar';
import '@primeuix/styles/megamenu';
import '@primeuix/styles/panelmenu';
import '@primeuix/styles/steps';
import '@primeuix/styles/tabmenu';
import '@primeuix/styles/tieredmenu';
import '@primeuix/styles/message';
import '@primeuix/styles/inlinemessage';
import '@primeuix/styles/toast';
import '@primeuix/styles/carousel';
import '@primeuix/styles/galleria';
import '@primeuix/styles/image';
import '@primeuix/styles/imagecompare';
import '@primeuix/styles/avatar';
import '@primeuix/styles/badge';
import '@primeuix/styles/blockui';
import '@primeuix/styles/chip';
import '@primeuix/styles/inplace';
import '@primeuix/styles/metergroup';
import '@primeuix/styles/overlaybadge';
import '@primeuix/styles/scrolltop';
import '@primeuix/styles/skeleton';
import '@primeuix/styles/progressbar';
import '@primeuix/styles/progressspinner';
import '@primeuix/styles/tag';
import '@primeuix/styles/terminal';
import '@primevue/forms/form/style';
import '@primevue/forms/formfield/style';
import '@primeuix/styles/tooltip';
import '@primeuix/styles/ripple';
import '@primeuix/styled';
import 'node:url';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/utils';
import '@primeuix/styles/base';
import '@primeuix/utils/dom';
import './index-CrjD_3u7.mjs';
import './index-DI7ROuCk.mjs';
import './index-UkdBiBMI.mjs';
import './index-DxKIPVaB.mjs';
import './index-B3IFQ61a.mjs';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import './index-BDpKneMc.mjs';
import './index-xRlVhXwl.mjs';
import './main-CDHG_wLA.mjs';

const _sfc_main$1 = {
  __name: "Upload",
  __ssrInlineRender: true,
  props: {
    modelValue: {
      type: [Object, Array],
      default: null
    },
    multiple: {
      type: Boolean,
      default: false
    },
    url: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: ""
    },
    description: {
      type: String,
      default: null
    },
    type: {
      type: String,
      required: true
    },
    showPreview: {
      type: Boolean,
      default: true
    },
    avatar: {
      type: Boolean,
      default: false
    },
    avatarSize: {
      type: String,
      default: "96px"
    },
    editTitle: {
      type: Boolean,
      default: false
    },
    editDescription: {
      type: Boolean,
      default: false
    },
    editLink: {
      type: Boolean,
      default: false
    }
  },
  emits: ["update:modelValue", "uploaded"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    useAuth();
    const config = useRuntimeConfig();
    ref(null);
    const isLoading = ref(false);
    const avatarStyle = computed(() => ({
      width: props.avatarSize,
      height: props.avatarSize
    }));
    const bucketUrl = computed(() => {
      return config.public.storageBucketUrl || "";
    });
    function getFullUrl(url) {
      if (!url) return "";
      if (url.startsWith("/")) return url;
      return bucketUrl.value + url;
    }
    const accept = computed(() => {
      if (props.type === "images") {
        return "image/*";
      }
      return "*/*";
    });
    const preview = computed(() => {
      if (Array.isArray(props.modelValue)) {
        return props.modelValue;
      } else if (props.modelValue) {
        return [props.modelValue];
      }
      return [];
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "upload-container" }, _attrs))} data-v-b17d0e78>`);
      if (__props.label) {
        _push(`<label class="upload-label" data-v-b17d0e78>${ssrInterpolate(__props.label)}</label>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.description) {
        _push(`<p class="upload-description" data-v-b17d0e78>${ssrInterpolate(__props.description)}</p>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.showPreview && !__props.avatar && unref(preview) && unref(preview).length) {
        _push(`<div class="preview-list" data-v-b17d0e78><!--[-->`);
        ssrRenderList(unref(preview), (item, index2) => {
          _push(`<div class="preview-item" data-v-b17d0e78><div class="preview-thumb" data-v-b17d0e78><a${ssrRenderAttr("href", getFullUrl(item.url))} target="_blank" class="preview-link" data-v-b17d0e78>`);
          if (item.thumb || item.url) {
            _push(`<img${ssrRenderAttr("src", getFullUrl(item.thumb || item.url))}${ssrRenderAttr("alt", item.title || "Preview")} class="preview-image" data-v-b17d0e78>`);
          } else if (__props.type === "images") {
            _push(`<i class="pi pi-image preview-icon" data-v-b17d0e78></i>`);
          } else {
            _push(`<i class="pi pi-file preview-icon" data-v-b17d0e78></i>`);
          }
          _push(`</a></div>`);
          if (__props.editTitle || __props.editDescription || __props.editLink) {
            _push(`<div class="preview-fields" data-v-b17d0e78>`);
            if (__props.editTitle) {
              _push(`<input${ssrRenderAttr("value", item.title)} type="text" class="preview-input" placeholder="Titulo" data-v-b17d0e78>`);
            } else {
              _push(`<!---->`);
            }
            if (__props.editDescription) {
              _push(`<textarea class="preview-input" placeholder="Descricao" rows="2" data-v-b17d0e78>${ssrInterpolate(item.description)}</textarea>`);
            } else {
              _push(`<!---->`);
            }
            if (__props.editLink) {
              _push(`<input${ssrRenderAttr("value", item.link)} type="text" class="preview-input" placeholder="Link" data-v-b17d0e78>`);
            } else {
              _push(`<!---->`);
            }
            if (__props.editLink) {
              _push(`<input${ssrRenderAttr("value", item.link_title)} type="text" class="preview-input" placeholder="Titulo do link" data-v-b17d0e78>`);
            } else {
              _push(`<!---->`);
            }
            _push(`</div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<button type="button" class="delete-btn" data-v-b17d0e78><i class="pi pi-trash" data-v-b17d0e78></i></button></div>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.avatar) {
        _push(`<div class="avatar-upload" style="${ssrRenderStyle(unref(avatarStyle))}" data-v-b17d0e78>`);
        if (unref(preview) && unref(preview)[0]) {
          _push(`<img${ssrRenderAttr("src", getFullUrl(unref(preview)[0].thumb || unref(preview)[0].url))} class="avatar-image" style="${ssrRenderStyle(unref(avatarStyle))}" data-v-b17d0e78>`);
        } else {
          _push(`<div class="avatar-placeholder" style="${ssrRenderStyle(unref(avatarStyle))}" data-v-b17d0e78><i class="pi pi-user" data-v-b17d0e78></i></div>`);
        }
        _push(`<div class="avatar-badge" data-v-b17d0e78><i class="pi pi-camera" data-v-b17d0e78></i></div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (!__props.avatar) {
        _push(`<button type="button" class="upload-btn"${ssrIncludeBooleanAttr(unref(isLoading)) ? " disabled" : ""} data-v-b17d0e78>`);
        if (unref(isLoading)) {
          _push(`<i class="pi pi-spin pi-spinner" data-v-b17d0e78></i>`);
        } else {
          _push(`<i class="pi pi-upload" data-v-b17d0e78></i>`);
        }
        if (unref(isLoading)) {
          _push(`<span data-v-b17d0e78>Enviando...</span>`);
        } else {
          _push(`<span data-v-b17d0e78> Enviar ${ssrInterpolate(__props.type === "images" ? __props.multiple ? "imagens" : "imagem" : __props.multiple ? "arquivos" : "arquivo")}</span>`);
        }
        _push(`</button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<input type="file"${ssrIncludeBooleanAttr(__props.multiple) ? " multiple" : ""}${ssrRenderAttr("accept", unref(accept))} class="hidden-input" data-v-b17d0e78></div>`);
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Upload.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-b17d0e78"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { user, getAuthHeader, initAuth } = useAuth();
    const { isChatEnabled, getFeatureSource } = useFeatures();
    const isEditing = ref(false);
    const loading = ref(false);
    const uploadedImage = ref(null);
    const form = ref({
      name: "",
      email: "",
      avatarUrl: null
    });
    const userChatEnabled = computed(() => {
      var _a, _b, _c;
      return (_c = (_b = (_a = user.value) == null ? void 0 : _a.settings) == null ? void 0 : _b.chatEnabled) != null ? _c : isChatEnabled.value;
    });
    const chatSettingSource = computed(() => getFeatureSource("chatEnabled"));
    async function updateUserSetting(key, value) {
      var _a;
      try {
        const newSettings = {
          ...(_a = user.value) == null ? void 0 : _a.settings,
          [key]: value
        };
        await $fetch("/api/auth/me", {
          method: "PUT",
          headers: getAuthHeader(),
          body: { settings: newSettings }
        });
        await initAuth(true);
      } catch (error) {
        console.error("Error updating setting:", error);
      }
    }
    function toggleEdit() {
      var _a, _b, _c, _d;
      if (isEditing.value) {
        updateUser();
      } else {
        form.value = {
          name: ((_a = user.value) == null ? void 0 : _a.name) || "",
          email: ((_b = user.value) == null ? void 0 : _b.email) || "",
          avatarUrl: ((_c = user.value) == null ? void 0 : _c.avatarUrl) || null
        };
        uploadedImage.value = ((_d = user.value) == null ? void 0 : _d.avatarUrl) ? { thumb: user.value.avatarUrl } : null;
        isEditing.value = true;
      }
    }
    function cancelEdit() {
      isEditing.value = false;
      uploadedImage.value = null;
    }
    function handleAvatarUpload(file) {
      if (file == null ? void 0 : file.url) {
        form.value.avatarUrl = file.url;
      }
    }
    async function updateUser() {
      loading.value = true;
      try {
        await $fetch("/api/auth/me", {
          method: "PUT",
          headers: getAuthHeader(),
          body: form.value
        });
        await initAuth(true);
        isEditing.value = false;
      } catch (error) {
        console.error("Error updating profile:", error);
      } finally {
        loading.value = false;
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      const _component_Upload = __nuxt_component_0;
      const _component_AppAvatar = __nuxt_component_3;
      const _component_InputText = script;
      const _component_ToggleSwitch = script$1;
      const _component_Button = script$2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "profile-page" }, _attrs))} data-v-2a784256><div class="profile-layout" data-v-2a784256><div class="profile-main" data-v-2a784256><div class="profile-card" data-v-2a784256><div class="avatar-section" data-v-2a784256>`);
      if (unref(isEditing)) {
        _push(ssrRenderComponent(_component_Upload, {
          modelValue: unref(uploadedImage),
          "onUpdate:modelValue": [($event) => isRef(uploadedImage) ? uploadedImage.value = $event : null, handleAvatarUpload],
          avatar: "",
          "avatar-size": "220px",
          type: "images"
        }, null, _parent));
      } else {
        _push(ssrRenderComponent(_component_AppAvatar, {
          src: (_a = unref(user)) == null ? void 0 : _a.avatarUrl,
          name: (_b = unref(user)) == null ? void 0 : _b.name,
          size: "220px"
        }, null, _parent));
      }
      _push(`</div><div class="info-section" data-v-2a784256><h1 class="profile-title" data-v-2a784256>Meu Perfil</h1>`);
      if (unref(isEditing)) {
        _push(`<div class="edit-form" data-v-2a784256><div class="form-field" data-v-2a784256><label data-v-2a784256>Nome</label>`);
        _push(ssrRenderComponent(_component_InputText, {
          modelValue: unref(form).name,
          "onUpdate:modelValue": ($event) => unref(form).name = $event,
          placeholder: "Seu nome",
          class: "w-full"
        }, null, _parent));
        _push(`</div><div class="form-field" data-v-2a784256><label data-v-2a784256>Email</label>`);
        _push(ssrRenderComponent(_component_InputText, {
          modelValue: unref(form).email,
          "onUpdate:modelValue": ($event) => unref(form).email = $event,
          placeholder: "Seu email",
          disabled: "",
          class: "w-full"
        }, null, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<div class="profile-details" data-v-2a784256><div class="detail-item" data-v-2a784256><i class="pi pi-user" data-v-2a784256></i><div class="detail-content" data-v-2a784256><span class="detail-label" data-v-2a784256>Nome</span><span class="detail-value" data-v-2a784256>${ssrInterpolate(((_c = unref(user)) == null ? void 0 : _c.name) || "Nao definido")}</span></div></div><div class="detail-item" data-v-2a784256><i class="pi pi-envelope" data-v-2a784256></i><div class="detail-content" data-v-2a784256><span class="detail-label" data-v-2a784256>Email</span><span class="detail-value" data-v-2a784256>${ssrInterpolate((_d = unref(user)) == null ? void 0 : _d.email)}</span></div></div>`);
        if ((_e = unref(user)) == null ? void 0 : _e.username) {
          _push(`<div class="detail-item" data-v-2a784256><i class="pi pi-at" data-v-2a784256></i><div class="detail-content" data-v-2a784256><span class="detail-label" data-v-2a784256>Username</span><span class="detail-value" data-v-2a784256>@${ssrInterpolate(unref(user).username)}</span></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      }
      if (!unref(isEditing)) {
        _push(`<div class="matrix-section" data-v-2a784256><h3 data-v-2a784256><i class="pi pi-comments" data-v-2a784256></i> Matrix Chat </h3>`);
        if ((_f = unref(user)) == null ? void 0 : _f.matrixId) {
          _push(`<div class="matrix-info" data-v-2a784256><div class="detail-item" data-v-2a784256><i class="pi pi-id-card" data-v-2a784256></i><div class="detail-content" data-v-2a784256><span class="detail-label" data-v-2a784256>Conta Matrix</span><span class="detail-value" data-v-2a784256>${ssrInterpolate(unref(user).matrixId)}</span></div></div></div>`);
        } else {
          _push(`<p class="matrix-not-connected" data-v-2a784256> Nenhuma conta Matrix conectada </p>`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (!unref(isEditing)) {
        _push(`<div class="settings-section" data-v-2a784256><h3 data-v-2a784256><i class="pi pi-cog" data-v-2a784256></i> Preferencias </h3><div class="setting-item" data-v-2a784256><div class="setting-info" data-v-2a784256><span class="setting-label" data-v-2a784256>Chat</span><span class="setting-desc" data-v-2a784256> Habilitar chat Matrix `);
        if (unref(chatSettingSource) !== "user") {
          _push(`<span class="setting-source" data-v-2a784256> (${ssrInterpolate(unref(chatSettingSource) === "organization" ? "configuracao da org" : "padrao")}) </span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</span></div>`);
        _push(ssrRenderComponent(_component_ToggleSwitch, {
          "model-value": unref(userChatEnabled),
          "onUpdate:modelValue": ($event) => updateUserSetting("chatEnabled", $event)
        }, null, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="profile-actions" data-v-2a784256>`);
      if (unref(isEditing)) {
        _push(ssrRenderComponent(_component_Button, {
          label: "Cancelar",
          severity: "secondary",
          outlined: "",
          onClick: cancelEdit
        }, null, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_Button, {
        label: unref(isEditing) ? "Salvar" : "Editar Perfil",
        icon: unref(isEditing) ? "pi pi-check" : "pi pi-pencil",
        loading: unref(loading),
        onClick: toggleEdit
      }, null, _parent));
      _push(`</div></div></div></div><div class="profile-sidebar" data-v-2a784256><div class="sidebar-card" data-v-2a784256><h3 data-v-2a784256>Organizacoes</h3>`);
      if ((_h = (_g = unref(user)) == null ? void 0 : _g.organizations) == null ? void 0 : _h.length) {
        _push(`<div class="org-list" data-v-2a784256><!--[-->`);
        ssrRenderList(unref(user).organizations, (org) => {
          _push(`<div class="org-item" data-v-2a784256>`);
          _push(ssrRenderComponent(_component_AppAvatar, {
            src: org.avatarUrl,
            name: org.name,
            size: "32px"
          }, null, _parent));
          _push(`<span data-v-2a784256>${ssrInterpolate(org.name)}</span></div>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<p class="no-orgs" data-v-2a784256>Nenhuma organizacao</p>`);
      }
      _push(`</div></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/profile/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-2a784256"]]);

export { index as default };
//# sourceMappingURL=index-DWZilJa5.mjs.map
