import { _ as __nuxt_component_1 } from './Logo-CLl2bPcX.mjs';
import { _ as __nuxt_component_0 } from './nuxt-link-DTbue_i1.mjs';
import script from './index-BojCFbbt.mjs';
import { ref, computed, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderStyle } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, e as useRoute, u as useRouter } from './server.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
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
import './index-DI7ROuCk.mjs';
import '@primeuix/utils/dom';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/utils';
import '@primeuix/styles/base';

const _sfc_main = {
  __name: "invite",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    useRouter();
    const { user } = useAuth();
    useMainStore();
    const loading = ref(false);
    const error = ref("");
    const accepted = ref(false);
    const isLoggedIn = computed(() => !!user.value);
    const organizationId = computed(() => route.params.id);
    const alreadyJoinedOrg = computed(() => {
      var _a;
      if (!((_a = user.value) == null ? void 0 : _a.organizations)) return false;
      return user.value.organizations.find(
        (org) => (org._id || org.id || org) === organizationId.value
      );
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Logo = __nuxt_component_1;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_ProgressSpinner = script;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "invite-page" }, _attrs))} data-v-fae8ddd3><div class="invite-container" data-v-fae8ddd3>`);
      _push(ssrRenderComponent(_component_Logo, { class: "mb-4" }, null, _parent));
      _push(`<h1 class="mb-3" data-v-fae8ddd3>Convite</h1><p class="text-muted mb-4" data-v-fae8ddd3>Voce recebeu um convite para essa organizacao</p>`);
      if (!unref(isLoggedIn)) {
        _push(`<div class="text-center" data-v-fae8ddd3><p class="text-muted mb-3" data-v-fae8ddd3>Entre ou crie uma conta para aceitar</p><div class="d-flex justify-content-center gap-3" data-v-fae8ddd3>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/login",
          class: "btn btn-success"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`Login`);
            } else {
              return [
                createTextVNode("Login")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/register",
          class: "btn btn-outline-light"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`Registrar`);
            } else {
              return [
                createTextVNode("Registrar")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else if (unref(alreadyJoinedOrg)) {
        _push(`<div class="text-center" data-v-fae8ddd3><p class="text-muted mb-3" data-v-fae8ddd3>Voce ja esta nessa organizacao</p><button class="btn btn-success" data-v-fae8ddd3><i class="pi pi-eye mr-2" data-v-fae8ddd3></i> Ver organizacao </button></div>`);
      } else if (unref(loading)) {
        _push(`<div class="text-center py-4" data-v-fae8ddd3>`);
        _push(ssrRenderComponent(_component_ProgressSpinner, null, null, _parent));
        _push(`<p class="text-muted mt-2" data-v-fae8ddd3>Entrando na organizacao...</p></div>`);
      } else if (unref(error)) {
        _push(`<div class="text-center" data-v-fae8ddd3><p class="text-danger mb-3" data-v-fae8ddd3>${ssrInterpolate(unref(error))}</p><button class="btn btn-primary" data-v-fae8ddd3> Tentar novamente </button></div>`);
      } else if (unref(accepted)) {
        _push(`<div class="text-center" data-v-fae8ddd3><i class="pi pi-check-circle text-success" style="${ssrRenderStyle({ "font-size": "3rem" })}" data-v-fae8ddd3></i><p class="text-success mt-3" data-v-fae8ddd3>Convite aceito com sucesso!</p><p class="text-muted" data-v-fae8ddd3>Redirecionando...</p></div>`);
      } else {
        _push(`<div class="text-center" data-v-fae8ddd3><button class="btn btn-success btn-lg" data-v-fae8ddd3><i class="pi pi-sign-in mr-2" data-v-fae8ddd3></i> Entrar na Organizacao </button></div>`);
      }
      _push(`</div></div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/organizations/[id]/invite.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const invite = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-fae8ddd3"]]);

export { invite as default };
//# sourceMappingURL=invite-DnnrDSBx.mjs.map
