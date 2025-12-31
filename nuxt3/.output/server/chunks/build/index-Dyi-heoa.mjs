import { _ as __nuxt_component_0 } from './nuxt-link-DTbue_i1.mjs';
import { _ as __nuxt_component_1 } from './Kanban-XxtTbDvl.mjs';
import { ref, computed, watch, resolveComponent, mergeProps, unref, withCtx, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrRenderComponent, ssrRenderStyle, ssrInterpolate, ssrRenderTeleport } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { _ as _export_sfc } from './server.mjs';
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
import './KanbanCard-i9CYOxvo.mjs';
import './AppAvatar-BNpZR2vo.mjs';
import './index-CrjD_3u7.mjs';
import '@primeuix/utils';
import './index-DI7ROuCk.mjs';
import '@primeuix/utils/dom';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/styles/base';
import 'vuedraggable';

const _sfc_main = {
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { getAuthHeader } = useAuth();
    const mainStore = useMainStore();
    const showCardForm = ref(false);
    const showProjectForm = ref(false);
    const cards = ref([]);
    const projects = computed(() => mainStore.projects);
    const activeOrganizationId = computed(() => {
      var _a;
      return (_a = mainStore.organization) == null ? void 0 : _a._id;
    });
    async function loadCards() {
      if (!activeOrganizationId.value) return;
      try {
        cards.value = await $fetch("/api/cards", {
          headers: getAuthHeader(),
          params: { organization: activeOrganizationId.value }
        });
      } catch (error) {
        console.error("Error loading cards:", error);
      }
    }
    function projectSaved() {
      showProjectForm.value = false;
      mainStore.loadProjects();
    }
    function cardSaved() {
      showCardForm.value = false;
      loadCards();
    }
    watch(activeOrganizationId, () => {
      loadCards();
    }, { immediate: true });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Kanban = __nuxt_component_1;
      const _component_FormProjectForm = resolveComponent("FormProjectForm");
      const _component_FormCardForm = resolveComponent("FormCardForm");
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "projects-page" }, _attrs))} data-v-aebf9487><div class="projects-header" data-v-aebf9487><div class="projects-tabs" data-v-aebf9487><!--[-->`);
      ssrRenderList(unref(projects), (project) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: project._id,
          to: `/projects/${project._id}`,
          class: "project-tab"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<span class="project-color" style="${ssrRenderStyle({ backgroundColor: project.color || "#02d35f" })}" data-v-aebf9487${_scopeId}></span> ${ssrInterpolate(project.name)}`);
            } else {
              return [
                createVNode("span", {
                  class: "project-color",
                  style: { backgroundColor: project.color || "#02d35f" }
                }, null, 4),
                createTextVNode(" " + toDisplayString(project.name), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--><button class="add-project-btn" data-v-aebf9487><i class="pi pi-plus" data-v-aebf9487></i></button></div><button class="add-card-btn" data-v-aebf9487><i class="pi pi-plus" data-v-aebf9487></i><span data-v-aebf9487>Adicionar cartao</span></button></div>`);
      _push(ssrRenderComponent(_component_Kanban, {
        cards: unref(cards),
        multiple: "",
        onChange: loadCards
      }, null, _parent));
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showProjectForm)) {
          _push2(`<div class="modal-overlay" data-v-aebf9487><div class="modal-content" data-v-aebf9487><div class="modal-header" data-v-aebf9487><h3 data-v-aebf9487>Novo Projeto</h3><button class="modal-close" data-v-aebf9487><i class="pi pi-times" data-v-aebf9487></i></button></div><div class="modal-body" data-v-aebf9487>`);
          _push2(ssrRenderComponent(_component_FormProjectForm, { onChange: projectSaved }, null, _parent));
          _push2(`</div></div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showCardForm)) {
          _push2(`<div class="modal-overlay" data-v-aebf9487><div class="modal-content large" data-v-aebf9487><button class="modal-close" data-v-aebf9487><i class="pi pi-times" data-v-aebf9487></i></button>`);
          _push2(ssrRenderComponent(_component_FormCardForm, { onChange: cardSaved }, null, _parent));
          _push2(`</div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/projects/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-aebf9487"]]);

export { index as default };
//# sourceMappingURL=index-Dyi-heoa.mjs.map
