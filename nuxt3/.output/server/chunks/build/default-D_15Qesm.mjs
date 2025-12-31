import { _ as __nuxt_component_0$1 } from './nuxt-link-DTbue_i1.mjs';
import { _ as __nuxt_component_1$1 } from './Logo-CLl2bPcX.mjs';
import { u as useTimeStore, _ as __nuxt_component_0$2 } from './TimeEntryForm-Bd1tW5qp.mjs';
import { ref, computed, watch, mergeProps, unref, defineComponent, withCtx, createVNode, createBlock, createCommentVNode, openBlock, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderSlot, ssrRenderTeleport, ssrInterpolate, ssrRenderAttr, ssrRenderList, ssrRenderClass, ssrRenderStyle, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { _ as _export_sfc, u as useRouter } from './server.mjs';
import { _ as __nuxt_component_3 } from './AppAvatar-BNpZR2vo.mjs';
import script$1 from './index-B3IFQ61a.mjs';
import { u as useFeatures } from './useFeatures-D0M3ekeS.mjs';
import script from './index-BojCFbbt.mjs';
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

const _sfc_main$3 = {
  __name: "TimeTrackerHeader",
  __ssrInlineRender: true,
  setup(__props) {
    useAuth();
    const timeStore = useTimeStore();
    const mainStore = useMainStore();
    ref(null);
    const now = ref(Date.now());
    const inputValue = ref("");
    const showEditModal = ref(false);
    const showSuggestions = ref(false);
    const suggestionType = ref(null);
    const suggestionQuery = ref("");
    const highlightedIndex = ref(-1);
    const selectedProjectId = ref(null);
    const selectedCardId = ref(null);
    const tagsArray = ref([]);
    const isUserEditing = ref(false);
    let updateDebounceTimer = null;
    const activeEntry = computed(() => timeStore.activeEntry);
    const isTracking = computed(() => timeStore.isTracking);
    const allProjects = computed(() => mainStore.projects || []);
    const allCards = computed(() => mainStore.cards || []);
    const existingTags = computed(() => {
      const entries = timeStore.entries || [];
      const tagSet = /* @__PURE__ */ new Set();
      entries.forEach((e) => {
        if (e.tags && Array.isArray(e.tags)) {
          e.tags.forEach((t) => tagSet.add(t));
        }
      });
      return Array.from(tagSet);
    });
    const formattedElapsedTime = computed(() => {
      if (!isTracking.value || !activeEntry.value) return "";
      const start = new Date(activeEntry.value.startTime).getTime();
      const diff = Math.max(0, now.value - start);
      const totalSeconds = Math.floor(diff / 1e3);
      const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
      const minutes = String(Math.floor(totalSeconds % 3600 / 60)).padStart(2, "0");
      const seconds = String(totalSeconds % 60).padStart(2, "0");
      return `${hours}:${minutes}:${seconds}`;
    });
    const description = computed(() => {
      return inputValue.value.replace(/@\S+/g, "").replace(/!\S+/g, "").replace(/#\S+/g, "").trim();
    });
    const canStart = computed(() => description.value.length > 0);
    const canCreateNewTag = computed(() => {
      if (suggestionType.value !== "tag") return false;
      const query = suggestionQuery.value.trim();
      if (!query) return false;
      return !existingTags.value.some((t) => t.toLowerCase() === query.toLowerCase());
    });
    const filteredSuggestions = computed(() => {
      if (suggestionType.value === "project") {
        const query = suggestionQuery.value.toLowerCase();
        return allProjects.value.filter((p) => !query || p.name.toLowerCase().includes(query)).map((p) => ({ ...p, name: p.name })).slice(0, 5);
      } else if (suggestionType.value === "card") {
        const query = suggestionQuery.value.toLowerCase();
        const cards = selectedProjectId.value ? allCards.value.filter((c) => {
          var _a;
          const cardProjectId = ((_a = c.project) == null ? void 0 : _a._id) || c.project;
          return cardProjectId === selectedProjectId.value;
        }) : allCards.value;
        return cards.filter((c) => !query || c.title.toLowerCase().includes(query)).map((c) => ({ ...c, name: c.title })).slice(0, 5);
      } else if (suggestionType.value === "tag") {
        const query = suggestionQuery.value.toLowerCase();
        return existingTags.value.filter((t) => !query || t.toLowerCase().includes(query)).map((t) => ({ _id: t, name: t })).slice(0, 5);
      }
      return [];
    });
    function populateFromActiveEntry() {
      var _a, _b;
      const entry = activeEntry.value;
      if (!entry || entry.endTime || isUserEditing.value) return;
      inputValue.value = entry.description || "";
      const projectId = ((_a = entry.projectId) == null ? void 0 : _a._id) || entry.projectId;
      selectedProjectId.value = projectId || null;
      const cardId = ((_b = entry.cardId) == null ? void 0 : _b._id) || entry.cardId;
      selectedCardId.value = cardId || null;
      tagsArray.value = entry.tags ? [...entry.tags] : [];
    }
    function updateActiveEntry() {
      if (!activeEntry.value || activeEntry.value.endTime) return;
      if (updateDebounceTimer) {
        clearTimeout(updateDebounceTimer);
        updateDebounceTimer = null;
      }
      updateDebounceTimer = setTimeout(async () => {
        if (!activeEntry.value) return;
        try {
          await timeStore.updateEntry({
            _id: activeEntry.value._id,
            description: description.value,
            projectId: selectedProjectId.value || null,
            cardId: selectedCardId.value || null,
            tags: [...tagsArray.value]
          });
        } catch (e) {
          console.error("Failed to update active entry:", e);
        } finally {
          updateDebounceTimer = null;
        }
      }, 1e3);
    }
    watch(activeEntry, (newEntry, oldEntry) => {
      if ((newEntry == null ? void 0 : newEntry._id) !== (oldEntry == null ? void 0 : oldEntry._id)) {
        isUserEditing.value = false;
      }
      populateFromActiveEntry();
    }, { immediate: true });
    watch(inputValue, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(selectedProjectId, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(selectedCardId, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(tagsArray, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    }, { deep: true });
    function closeEditModal() {
      showEditModal.value = false;
    }
    async function handleEntrySaved() {
      closeEditModal();
      await timeStore.fetchEntries();
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_TimeEntryForm = __nuxt_component_0$2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "time-tracker-header" }, _attrs))} data-v-8d9cf5ef>`);
      if (!unref(isTracking)) {
        _push(`<div class="input-wrapper" data-v-8d9cf5ef><input${ssrRenderAttr("value", unref(inputValue))} type="text" class="entry-input" placeholder="No que esta trabalhando? @projeto !card #tag" data-v-8d9cf5ef>`);
        if (unref(showSuggestions) && (unref(filteredSuggestions).length > 0 || unref(canCreateNewTag))) {
          _push(`<div class="suggestions-dropdown" data-v-8d9cf5ef><!--[-->`);
          ssrRenderList(unref(filteredSuggestions), (item, index) => {
            _push(`<button class="${ssrRenderClass(["suggestion-item", { highlighted: unref(highlightedIndex) === index }])}" data-v-8d9cf5ef>`);
            if (unref(suggestionType) === "project") {
              _push(`<span class="project-dot" style="${ssrRenderStyle({ backgroundColor: item.color || "#02d35f" })}" data-v-8d9cf5ef></span>`);
            } else if (unref(suggestionType) === "card") {
              _push(`<span class="suggestion-icon" data-v-8d9cf5ef>!</span>`);
            } else {
              _push(`<span class="suggestion-icon" data-v-8d9cf5ef>#</span>`);
            }
            _push(`<span class="suggestion-name" data-v-8d9cf5ef>${ssrInterpolate(item.name)}</span></button>`);
          });
          _push(`<!--]-->`);
          if (unref(canCreateNewTag)) {
            _push(`<button class="${ssrRenderClass(["suggestion-item create-new", { highlighted: unref(highlightedIndex) === unref(filteredSuggestions).length }])}" data-v-8d9cf5ef><span class="create-icon" data-v-8d9cf5ef>+</span><span class="suggestion-name" data-v-8d9cf5ef>Criar &quot;${ssrInterpolate(unref(suggestionQuery))}&quot;</span></button>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(isTracking)) {
        _push(`<button class="tracking-description" title="Clique para editar" data-v-8d9cf5ef><span class="description-text" data-v-8d9cf5ef>${ssrInterpolate(unref(description) || "Sem descricao")}</span><i class="pi pi-pencil edit-icon" data-v-8d9cf5ef></i></button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(isTracking)) {
        _push(`<button class="time-display" title="Clique para editar" data-v-8d9cf5ef>${ssrInterpolate(unref(formattedElapsedTime))}</button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button class="${ssrRenderClass(["track-btn", { tracking: unref(isTracking) }])}"${ssrIncludeBooleanAttr(!unref(canStart) && !unref(isTracking)) ? " disabled" : ""}${ssrRenderAttr("title", unref(isTracking) ? "Parar" : "Iniciar")} data-v-8d9cf5ef>`);
      if (unref(isTracking)) {
        _push(`<i class="pi pi-pause" data-v-8d9cf5ef></i>`);
      } else {
        _push(`<i class="pi pi-caret-right" data-v-8d9cf5ef></i>`);
      }
      _push(`</button>`);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showEditModal)) {
          _push2(`<div class="modal-overlay" data-v-8d9cf5ef><div class="modal-content" data-v-8d9cf5ef><button class="modal-close" data-v-8d9cf5ef><i class="pi pi-times" data-v-8d9cf5ef></i></button>`);
          if (unref(activeEntry)) {
            _push2(ssrRenderComponent(_component_TimeEntryForm, {
              entry: unref(activeEntry),
              onSaved: handleEntrySaved,
              onClose: closeEditModal
            }, null, _parent));
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div>`);
    };
  }
};
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/TimeTrackerHeader.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const __nuxt_component_2 = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-8d9cf5ef"]]);
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "Header",
  __ssrInlineRender: true,
  setup(__props) {
    const { user } = useAuth();
    const { isChatEnabled } = useFeatures();
    const mainStore = useMainStore();
    const timeStore = useTimeStore();
    const showMenu = ref(false);
    const showTracker = ref(false);
    const organization = computed(() => mainStore.organization);
    const projects = computed(() => mainStore.projects);
    const members = computed(() => {
      var _a;
      return ((_a = mainStore.organization) == null ? void 0 : _a.members) || [];
    });
    const isTracking = computed(() => timeStore.isTracking);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$1;
      const _component_Logo = __nuxt_component_1$1;
      const _component_Badge = script$1;
      const _component_TimeTrackerHeader = __nuxt_component_2;
      const _component_AppAvatar = __nuxt_component_3;
      _push(`<header${ssrRenderAttrs(mergeProps({ class: "app-header" }, _attrs))} data-v-be6b9b98><div class="header-content" data-v-be6b9b98><div class="header-left" data-v-be6b9b98>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/admin",
        class: "brand-link"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent(_component_Logo, { class: "logo" }, null, _parent2, _scopeId));
          } else {
            return [
              createVNode(_component_Logo, { class: "logo" })
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<nav class="header-nav" data-v-be6b9b98>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/admin",
        class: "nav-item"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<i class="pi pi-chart-bar" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Dashboard</span>`);
          } else {
            return [
              createVNode("i", { class: "pi pi-chart-bar" }),
              createVNode("span", { class: "nav-label" }, "Dashboard")
            ];
          }
        }),
        _: 1
      }, _parent));
      if (unref(projects)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/projects",
          class: "nav-item"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<i class="pi pi-th-large" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Projetos</span>`);
              if (unref(projects).length) {
                _push2(ssrRenderComponent(_component_Badge, {
                  value: unref(projects).length,
                  severity: "secondary",
                  class: "nav-badge"
                }, null, _parent2, _scopeId));
              } else {
                _push2(`<!---->`);
              }
            } else {
              return [
                createVNode("i", { class: "pi pi-th-large" }),
                createVNode("span", { class: "nav-label" }, "Projetos"),
                unref(projects).length ? (openBlock(), createBlock(_component_Badge, {
                  key: 0,
                  value: unref(projects).length,
                  severity: "secondary",
                  class: "nav-badge"
                }, null, 8, ["value"])) : createCommentVNode("", true)
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/wiki",
        class: "nav-item"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<i class="pi pi-book" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Wiki</span>`);
          } else {
            return [
              createVNode("i", { class: "pi pi-book" }),
              createVNode("span", { class: "nav-label" }, "Wiki")
            ];
          }
        }),
        _: 1
      }, _parent));
      if (unref(members)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/members",
          class: "nav-item"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<i class="pi pi-users" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Membros</span>`);
              if (unref(members).length) {
                _push2(ssrRenderComponent(_component_Badge, {
                  value: unref(members).length,
                  severity: "secondary",
                  class: "nav-badge"
                }, null, _parent2, _scopeId));
              } else {
                _push2(`<!---->`);
              }
            } else {
              return [
                createVNode("i", { class: "pi pi-users" }),
                createVNode("span", { class: "nav-label" }, "Membros"),
                unref(members).length ? (openBlock(), createBlock(_component_Badge, {
                  key: 0,
                  value: unref(members).length,
                  severity: "secondary",
                  class: "nav-badge"
                }, null, 8, ["value"])) : createCommentVNode("", true)
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      if (unref(isChatEnabled)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/chat/index",
          class: "nav-item"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<i class="pi pi-comments" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Chat</span>`);
            } else {
              return [
                createVNode("i", { class: "pi pi-comments" }),
                createVNode("span", { class: "nav-label" }, "Chat")
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`</nav></div><div class="header-right" data-v-be6b9b98><div class="tempo-wrapper" data-v-be6b9b98>`);
      if (unref(showTracker) || unref(isTracking)) {
        _push(`<div class="tracker-container" data-v-be6b9b98>`);
        _push(ssrRenderComponent(_component_TimeTrackerHeader, null, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/time",
        class: ["nav-item", "tempo-tab", { tracking: unref(isTracking) }]
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<i class="pi pi-clock" data-v-be6b9b98${_scopeId}></i><span class="nav-label" data-v-be6b9b98${_scopeId}>Tempo</span>`);
            if (unref(isTracking)) {
              _push2(`<span class="tracking-indicator" data-v-be6b9b98${_scopeId}></span>`);
            } else {
              _push2(`<!---->`);
            }
          } else {
            return [
              createVNode("i", { class: "pi pi-clock" }),
              createVNode("span", { class: "nav-label" }, "Tempo"),
              unref(isTracking) ? (openBlock(), createBlock("span", {
                key: 0,
                class: "tracking-indicator"
              })) : createCommentVNode("", true)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
      if (unref(organization)) {
        _push(`<div class="org-dropdown" data-v-be6b9b98>`);
        _push(ssrRenderComponent(_component_AppAvatar, {
          src: unref(organization).avatarUrl,
          name: unref(organization).name,
          size: "42px"
        }, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        var _a, _b, _c;
        if (unref(showMenu)) {
          _push2(`<div class="menu-overlay" data-v-be6b9b98><div class="menu-dropdown" data-v-be6b9b98><div class="menu-org-header" data-v-be6b9b98>`);
          _push2(ssrRenderComponent(_component_AppAvatar, {
            src: (_a = unref(organization)) == null ? void 0 : _a.avatarUrl,
            name: (_b = unref(organization)) == null ? void 0 : _b.name,
            size: "32px"
          }, null, _parent));
          _push2(`<span class="menu-org-name" data-v-be6b9b98>${ssrInterpolate((_c = unref(organization)) == null ? void 0 : _c.name)}</span></div><button class="menu-item" data-v-be6b9b98><i class="pi pi-building" data-v-be6b9b98></i><span data-v-be6b9b98>Organizacoes</span></button><div class="menu-divider" data-v-be6b9b98></div>`);
          _push2(ssrRenderComponent(_component_NuxtLink, {
            to: "/profile",
            class: "menu-user-item",
            onClick: ($event) => showMenu.value = false
          }, {
            default: withCtx((_, _push3, _parent2, _scopeId) => {
              var _a2, _b2, _c2, _d, _e, _f, _g, _h;
              if (_push3) {
                _push3(ssrRenderComponent(_component_AppAvatar, {
                  name: (_a2 = unref(user)) == null ? void 0 : _a2.name,
                  src: (_b2 = unref(user)) == null ? void 0 : _b2.avatarUrl,
                  size: "32px"
                }, null, _parent2, _scopeId));
                _push3(`<div class="menu-user-info" data-v-be6b9b98${_scopeId}><span class="menu-user-name" data-v-be6b9b98${_scopeId}>${ssrInterpolate(((_c2 = unref(user)) == null ? void 0 : _c2.name) || ((_d = unref(user)) == null ? void 0 : _d.email))}</span><span class="menu-user-label" data-v-be6b9b98${_scopeId}>Meu Perfil</span></div>`);
              } else {
                return [
                  createVNode(_component_AppAvatar, {
                    name: (_e = unref(user)) == null ? void 0 : _e.name,
                    src: (_f = unref(user)) == null ? void 0 : _f.avatarUrl,
                    size: "32px"
                  }, null, 8, ["name", "src"]),
                  createVNode("div", { class: "menu-user-info" }, [
                    createVNode("span", { class: "menu-user-name" }, toDisplayString(((_g = unref(user)) == null ? void 0 : _g.name) || ((_h = unref(user)) == null ? void 0 : _h.email)), 1),
                    createVNode("span", { class: "menu-user-label" }, "Meu Perfil")
                  ])
                ];
              }
            }),
            _: 1
          }, _parent));
          _push2(`<div class="menu-divider" data-v-be6b9b98></div><button class="menu-item menu-item-danger" data-v-be6b9b98><i class="pi pi-sign-out" data-v-be6b9b98></i><span data-v-be6b9b98>Sair</span></button></div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div></div></header>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Header.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-be6b9b98"]]);
const _sfc_main$1 = {
  __name: "Onboarding",
  __ssrInlineRender: true,
  setup(__props) {
    const { user } = useAuth();
    const mainStore = useMainStore();
    const showFirstScreen = ref(true);
    const loading = ref(false);
    const newOrganization = ref({ name: "", description: "" });
    const hasOrganization = computed(() => {
      var _a;
      return mainStore.organization !== null || ((_a = user.value) == null ? void 0 : _a.organizations) && user.value.organizations.length > 0;
    });
    const showOnboarding = computed(() => {
      return user.value && !hasOrganization.value;
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_ProgressSpinner = script;
      if (unref(showOnboarding)) {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "onboarding-overlay" }, _attrs))} data-v-9fb906d7><div class="onboarding-content" data-v-9fb906d7>`);
        if (unref(loading)) {
          _push(`<div class="spinner-container" data-v-9fb906d7>`);
          _push(ssrRenderComponent(_component_ProgressSpinner, null, null, _parent));
          _push(`</div>`);
        } else if (unref(showFirstScreen)) {
          _push(`<div data-v-9fb906d7><h1 data-v-9fb906d7>Bem vinda(o) ao DevFlow</h1><p data-v-9fb906d7>Para come\xE7ar, vamos configurar rapidamente sua conta.</p><button class="btn btn-primary w-100" data-v-9fb906d7> Continuar </button></div>`);
        } else {
          _push(`<div data-v-9fb906d7><h1 data-v-9fb906d7>Essa \xE9 sua primeira vez no DevFlow</h1><p data-v-9fb906d7>Para come\xE7ar, voc\xEA precisa estar em uma organiza\xE7\xE3o.</p><div data-v-9fb906d7><input${ssrRenderAttr("value", unref(newOrganization).name)} type="text" class="form-control mt-3" placeholder="Nome da Organiza\xE7\xE3o" data-v-9fb906d7><input${ssrRenderAttr("value", unref(newOrganization).description)} type="text" class="form-control mt-3" placeholder="Descri\xE7\xE3o" data-v-9fb906d7><button class="btn btn-primary w-100 mt-3" data-v-9fb906d7> Criar Organiza\xE7\xE3o </button></div></div>`);
        }
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Onboarding.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-9fb906d7"]]);
const _sfc_main = {
  __name: "default",
  __ssrInlineRender: true,
  setup(__props) {
    const { user, token } = useAuth();
    const mainStore = useMainStore();
    const router = useRouter();
    const isChecking = ref(true);
    const hasAuth = computed(() => !!token.value);
    watch(token, (newToken) => {
      if (!newToken && !isChecking.value) {
        router.push("/login");
      }
    });
    watch(
      user,
      async (currentUser) => {
        if (currentUser && !mainStore.organization) {
          try {
            await mainStore.activateDefaultOrganization();
          } catch (e) {
            console.error("Failed to load organization:", e);
          }
        }
      },
      { immediate: true }
    );
    watch(
      () => mainStore.organization,
      async (org) => {
        if (org) {
          try {
            await mainStore.loadProjects();
          } catch (e) {
            console.error("Failed to load projects:", e);
          }
        }
      },
      { immediate: true }
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Header = __nuxt_component_0;
      const _component_Onboarding = __nuxt_component_1;
      const _component_ProgressSpinner = script;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "admin" }, _attrs))} data-v-f40988b6>`);
      if (unref(hasAuth)) {
        _push(`<!--[-->`);
        _push(ssrRenderComponent(_component_Header, null, null, _parent));
        _push(`<div class="main" data-v-f40988b6>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(ssrRenderComponent(_component_Onboarding, null, null, _parent));
        _push(`<div id="dummy-page-bottom" data-v-f40988b6></div></div><!--]-->`);
      } else if (unref(isChecking)) {
        _push(`<div class="auth-loading" data-v-f40988b6>`);
        _push(ssrRenderComponent(_component_ProgressSpinner, null, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _default = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-f40988b6"]]);

export { _default as default };
//# sourceMappingURL=default-D_15Qesm.mjs.map
