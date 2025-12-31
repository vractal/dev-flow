import { u as useWikiStore, _ as __nuxt_component_0 } from './WikiSidebar-CNJNZPpJ.mjs';
import script from './index-B1NugN7B.mjs';
import { defineComponent, computed, watch, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, u as useRouter } from './server.mjs';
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
import './index-DCLLyUua.mjs';
import '@primeuix/utils';
import '@primeuix/utils/dom';
import '@primeuix/utils/zindex';
import './index-1v7fOn3J.mjs';
import './index-rAVNvoJo.mjs';
import '@primeuix/utils/eventbus';
import './index-D21vFaAL.mjs';
import './index-DI7ROuCk.mjs';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import 'vue-router';
import '@primeuix/styles/base';
import './useAuth-BMgSZGIL.mjs';
import './index-CaKEmZLn.mjs';
import './index-xRlVhXwl.mjs';
import './index-BDpKneMc.mjs';
import './index-CaOu3IK5.mjs';
import './index-tNm0a1Rf.mjs';
import './index-DxKIPVaB.mjs';
import './index-i6azE7xM.mjs';
import './index-Din928lO.mjs';
import './index-UkdBiBMI.mjs';
import './index-B3IFQ61a.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const router = useRouter();
    const wikiStore = useWikiStore();
    const mainStore = useMainStore();
    const activeOrgId = computed(() => {
      var _a;
      return (_a = mainStore.organization) == null ? void 0 : _a._id;
    });
    watch(activeOrgId, () => {
      checkHomeRedirect();
    });
    function checkHomeRedirect() {
      if (!wikiStore.visitedThisSession && activeOrgId.value) {
        const homeNoteId = wikiStore.getHomeNoteId(activeOrgId.value);
        if (homeNoteId) {
          wikiStore.markVisited();
          router.replace(`/wiki/${homeNoteId}`);
          return;
        }
      }
      wikiStore.markVisited();
    }
    async function createNote(type) {
      if (!activeOrgId.value) return;
      try {
        const note = await wikiStore.createNote({
          organization: activeOrgId.value,
          folder: null,
          title: "",
          type,
          content: type === "markdown" ? "" : void 0,
          blocks: type === "page" ? [] : void 0
        });
        router.push(`/wiki/${note.id}`);
      } catch (error) {
        console.error("Failed to create note:", error);
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_WikiSidebar = __nuxt_component_0;
      const _component_Button = script;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "wiki-page" }, _attrs))} data-v-9ac89d28>`);
      _push(ssrRenderComponent(_component_WikiSidebar, { class: "wiki-sidebar" }, null, _parent));
      _push(`<div class="wiki-content" data-v-9ac89d28><div class="welcome-container" data-v-9ac89d28><div class="welcome-card" data-v-9ac89d28><i class="pi pi-book welcome-icon" data-v-9ac89d28></i><h2 data-v-9ac89d28>Welcome to Wiki</h2><p class="welcome-text" data-v-9ac89d28> Create notes, organize them in folders, and build your knowledge base. </p><div class="welcome-actions" data-v-9ac89d28>`);
      _push(ssrRenderComponent(_component_Button, {
        label: "New Note",
        icon: "pi pi-file-plus",
        onClick: ($event) => createNote("markdown")
      }, null, _parent));
      _push(ssrRenderComponent(_component_Button, {
        label: "New Page",
        icon: "pi pi-th-large",
        severity: "secondary",
        outlined: "",
        onClick: ($event) => createNote("page")
      }, null, _parent));
      _push(`</div><div class="note-types" data-v-9ac89d28><div class="note-type" data-v-9ac89d28><i class="pi pi-file-edit" data-v-9ac89d28></i><div class="note-type-info" data-v-9ac89d28><h4 data-v-9ac89d28>Markdown Notes</h4><p data-v-9ac89d28>Simple text notes with markdown formatting</p></div></div><div class="note-type" data-v-9ac89d28><i class="pi pi-th-large" data-v-9ac89d28></i><div class="note-type-info" data-v-9ac89d28><h4 data-v-9ac89d28>Block Pages</h4><p data-v-9ac89d28>Rich content with blocks like headings, lists, code, and more</p></div></div></div></div></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/wiki/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9ac89d28"]]);

export { index as default };
//# sourceMappingURL=index-oRznZg7P.mjs.map
