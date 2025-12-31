import { _ as __nuxt_component_0 } from './KanbanCard-i9CYOxvo.mjs';
import { s as script } from './index-CrLAX4LV.mjs';
import { ref, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderList } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { _ as _export_sfc } from './server.mjs';
import './nuxt-link-DTbue_i1.mjs';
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
import './AppAvatar-BNpZR2vo.mjs';
import './index-CrjD_3u7.mjs';
import '@primeuix/utils';
import './index-DI7ROuCk.mjs';
import '@primeuix/utils/dom';
import './index-R8V3tUiS.mjs';
import '@primeuix/utils/zindex';
import './index-tNm0a1Rf.mjs';
import './index-DxKIPVaB.mjs';
import './index-B1NugN7B.mjs';
import './index-UkdBiBMI.mjs';
import './index-B3IFQ61a.mjs';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/styles/base';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import './index-i6azE7xM.mjs';
import './index-D21vFaAL.mjs';
import './index-Din928lO.mjs';

const _sfc_main = {
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { getAuthHeader } = useAuth();
    const mainStore = useMainStore();
    const cards = ref(null);
    async function loadCards() {
      var _a;
      const activeOrganizationId = (_a = mainStore.organization) == null ? void 0 : _a._id;
      try {
        cards.value = await $fetch("/api/cards/my", {
          headers: getAuthHeader(),
          params: { organization: activeOrganizationId }
        });
      } catch (error) {
        console.error("Error loading cards:", error);
        cards.value = { backlog: [], active: [] };
      }
    }
    watch(
      () => mainStore.organization,
      (org) => {
        if (org) {
          loadCards();
        }
      },
      { immediate: true }
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Sidebar = script;
      const _component_KanbanCard = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container-fluid" }, _attrs))} data-v-a22476fa>`);
      if (unref(cards)) {
        _push(`<div class="row" data-v-a22476fa><div class="col-lg-2" data-v-a22476fa>`);
        _push(ssrRenderComponent(_component_Sidebar, null, null, _parent));
        _push(`</div><div class="col-lg-5" data-v-a22476fa><div class="kanban mb-3" data-v-a22476fa><div class="bg-dark rounded-lg p-3 column w-100" data-v-a22476fa><p class="text-gray-700 font-semibold font-sans tracking-wide text-sm" data-v-a22476fa><strong data-v-a22476fa>Minha fila</strong></p><!--[-->`);
        ssrRenderList(unref(cards).backlog, (card) => {
          _push(ssrRenderComponent(_component_KanbanCard, {
            key: card._id,
            card,
            class: "mt-3 cursor-move",
            multiple: "",
            onChange: loadCards
          }, null, _parent));
        });
        _push(`<!--]-->`);
        if (!unref(cards).backlog || !unref(cards).backlog.length) {
          _push(`<div class="text-center mt-3" data-v-a22476fa><p data-v-a22476fa><small data-v-a22476fa>Nenhum item na fila</small></p></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div><div class="col-lg-5" data-v-a22476fa><div class="kanban mb-3" data-v-a22476fa><div class="bg-dark rounded-lg p-3 column w-100" data-v-a22476fa><p class="text-gray-700 font-semibold font-sans tracking-wide text-sm" data-v-a22476fa><strong data-v-a22476fa>Meus ativos</strong></p><!--[-->`);
        ssrRenderList(unref(cards).active, (card) => {
          _push(ssrRenderComponent(_component_KanbanCard, {
            key: card._id,
            card,
            class: "mt-3 cursor-move",
            multiple: "",
            onChange: loadCards
          }, null, _parent));
        });
        _push(`<!--]-->`);
        if (!unref(cards).active || !unref(cards).active.length) {
          _push(`<div class="text-center mt-3" data-v-a22476fa><p data-v-a22476fa><small data-v-a22476fa>Nenhum item ativo</small></p></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div></div>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a22476fa"]]);

export { index as default };
//# sourceMappingURL=index-DiRDA2G0.mjs.map
