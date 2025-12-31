import { _ as __nuxt_component_0 } from './nuxt-link-DTbue_i1.mjs';
import { _ as __nuxt_component_3 } from './AppAvatar-BNpZR2vo.mjs';
import { s as script } from './index-CrLAX4LV.mjs';
import { defineComponent, computed, mergeProps, withCtx, createVNode, createTextVNode, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, e as useRoute } from './server.mjs';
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
import './index-CrjD_3u7.mjs';
import '@primeuix/utils';
import './index-DI7ROuCk.mjs';
import '@primeuix/utils/dom';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/styles/base';
import './index-R8V3tUiS.mjs';
import '@primeuix/utils/zindex';
import './index-tNm0a1Rf.mjs';
import './index-DxKIPVaB.mjs';
import './index-B1NugN7B.mjs';
import './index-UkdBiBMI.mjs';
import './index-B3IFQ61a.mjs';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import './index-i6azE7xM.mjs';
import './index-D21vFaAL.mjs';
import './index-Din928lO.mjs';
import './useAuth-BMgSZGIL.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    const mainStore = useMainStore();
    const member = computed(() => {
      var _a;
      const members = ((_a = mainStore.organization) == null ? void 0 : _a.members) || [];
      return members.find((m) => (m._id || m.id) === route.params.id);
    });
    const organizationName = computed(() => {
      var _a;
      return ((_a = mainStore.organization) == null ? void 0 : _a.name) || "N/A";
    });
    const memberSince = computed(() => {
      var _a, _b;
      const date = ((_a = member.value) == null ? void 0 : _a.joinedAt) || ((_b = member.value) == null ? void 0 : _b.createdAt);
      if (!date) return "N/A";
      return new Date(date).toLocaleDateString("pt-BR", {
        year: "numeric",
        month: "long"
      });
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_AppAvatar = __nuxt_component_3;
      const _component_Sidebar = script;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "member-page" }, _attrs))} data-v-a043e7d4><div class="member-layout" data-v-a043e7d4><div class="member-main" data-v-a043e7d4>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/members",
        class: "back-link"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<i class="pi pi-arrow-left" data-v-a043e7d4${_scopeId}></i> Voltar para membros `);
          } else {
            return [
              createVNode("i", { class: "pi pi-arrow-left" }),
              createTextVNode(" Voltar para membros ")
            ];
          }
        }),
        _: 1
      }, _parent));
      if (unref(member)) {
        _push(`<div class="member-profile-card" data-v-a043e7d4><div class="profile-header" data-v-a043e7d4>`);
        _push(ssrRenderComponent(_component_AppAvatar, {
          src: unref(member).avatarUrl,
          name: unref(member).name,
          size: "120px"
        }, null, _parent));
        _push(`<div class="profile-info" data-v-a043e7d4><h1 class="profile-name" data-v-a043e7d4>${ssrInterpolate(unref(member).name || "Sem nome")}</h1>`);
        if (unref(member).username) {
          _push(`<p class="profile-username" data-v-a043e7d4>@${ssrInterpolate(unref(member).username)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<p class="profile-email" data-v-a043e7d4><i class="pi pi-envelope" data-v-a043e7d4></i> ${ssrInterpolate(unref(member).email)}</p></div></div><div class="profile-stats" data-v-a043e7d4><div class="stat-item" data-v-a043e7d4><i class="pi pi-building" data-v-a043e7d4></i><span class="stat-label" data-v-a043e7d4>Organizacao</span><span class="stat-value" data-v-a043e7d4>${ssrInterpolate(unref(organizationName))}</span></div><div class="stat-item" data-v-a043e7d4><i class="pi pi-calendar" data-v-a043e7d4></i><span class="stat-label" data-v-a043e7d4>Membro desde</span><span class="stat-value" data-v-a043e7d4>${ssrInterpolate(unref(memberSince))}</span></div></div><div class="profile-actions" data-v-a043e7d4>`);
        if (unref(member).email) {
          _push(`<button class="btn-action" data-v-a043e7d4><i class="pi pi-send" data-v-a043e7d4></i> Enviar email </button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div>`);
      } else {
        _push(`<div class="not-found" data-v-a043e7d4><i class="pi pi-user-minus" data-v-a043e7d4></i><h3 data-v-a043e7d4>Membro nao encontrado</h3><p data-v-a043e7d4>Este membro nao existe ou foi removido da organizacao.</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/members",
          class: "btn-back"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<i class="pi pi-arrow-left" data-v-a043e7d4${_scopeId}></i> Voltar para membros `);
            } else {
              return [
                createVNode("i", { class: "pi pi-arrow-left" }),
                createTextVNode(" Voltar para membros ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div><div class="member-sidebar" data-v-a043e7d4>`);
      _push(ssrRenderComponent(_component_Sidebar, null, null, _parent));
      _push(`</div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/members/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a043e7d4"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BGXUYRGX.mjs.map
