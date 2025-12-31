import { ref, computed, watch, resolveComponent, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderTeleport, ssrRenderAttr, ssrInterpolate, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth, a as useCookie } from './useAuth-BMgSZGIL.mjs';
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
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/utils';
import '@primeuix/styles/base';
import '@primeuix/utils/dom';

const _sfc_main = {
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { user, initAuth } = useAuth();
    const mainStore = useMainStore();
    const showCreateModal = ref(false);
    const newOrganization = ref({ name: "", description: "" });
    const isCreating = ref(false);
    const organizations = computed(() => {
      var _a;
      return ((_a = user.value) == null ? void 0 : _a.organizations) || [];
    });
    const activeOrganization = computed(() => mainStore.organization);
    const activeOrgId = useCookie("active-org-id", {
      maxAge: 60 * 60 * 24 * 365,
      // 1 year
      sameSite: "lax"
    });
    watch(() => {
      var _a;
      return (_a = mainStore.organization) == null ? void 0 : _a._id;
    }, (newId) => {
      if (newId) {
        activeOrgId.value = newId;
      }
    });
    async function onOrgUpdated() {
      await initAuth(true);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_OrganizationsOrganizationInfo = resolveComponent("OrganizationsOrganizationInfo");
      const _component_OrganizationsList = resolveComponent("OrganizationsList");
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "org-page" }, _attrs))} data-v-58b4d4ef><div class="org-layout" data-v-58b4d4ef><div class="org-main" data-v-58b4d4ef>`);
      if (unref(activeOrganization)) {
        _push(ssrRenderComponent(_component_OrganizationsOrganizationInfo, {
          organization: unref(activeOrganization),
          onUpdated: onOrgUpdated
        }, null, _parent));
      } else {
        _push(`<div class="empty-state" data-v-58b4d4ef><i class="pi pi-building" data-v-58b4d4ef></i><p data-v-58b4d4ef>Selecione uma organizacao</p></div>`);
      }
      _push(`</div><div class="org-sidebar" data-v-58b4d4ef>`);
      _push(ssrRenderComponent(_component_OrganizationsList, { organizations: unref(organizations) }, null, _parent));
      _push(`<button class="btn-create" data-v-58b4d4ef><i class="pi pi-plus" data-v-58b4d4ef></i> Criar Organizacao </button></div></div>`);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showCreateModal)) {
          _push2(`<div class="modal-overlay" data-v-58b4d4ef><div class="modal-content" data-v-58b4d4ef><div class="modal-header" data-v-58b4d4ef><h3 data-v-58b4d4ef>Nova Organizacao</h3><button class="modal-close" data-v-58b4d4ef><i class="pi pi-times" data-v-58b4d4ef></i></button></div><div class="modal-body" data-v-58b4d4ef><div class="form-field" data-v-58b4d4ef><label data-v-58b4d4ef>Nome</label><input${ssrRenderAttr("value", unref(newOrganization).name)} type="text" class="form-input" placeholder="Nome da organizacao" data-v-58b4d4ef></div><div class="form-field" data-v-58b4d4ef><label data-v-58b4d4ef>Descricao <span class="optional" data-v-58b4d4ef>(opcional)</span></label><textarea class="form-textarea" placeholder="Descreva brevemente..." rows="3" data-v-58b4d4ef>${ssrInterpolate(unref(newOrganization).description)}</textarea></div></div><div class="modal-actions" data-v-58b4d4ef><button class="btn-cancel" data-v-58b4d4ef> Cancelar </button><button class="btn-submit"${ssrIncludeBooleanAttr(!unref(newOrganization).name.trim() || unref(isCreating)) ? " disabled" : ""} data-v-58b4d4ef>`);
          if (unref(isCreating)) {
            _push2(`<i class="pi pi-spin pi-spinner" data-v-58b4d4ef></i>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(` Criar </button></div></div></div>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/organizations/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-58b4d4ef"]]);

export { index as default };
//# sourceMappingURL=index-BSCwPzdJ.mjs.map
