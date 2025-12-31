import { s as script$1 } from './index-CrLAX4LV.mjs';
import { defineComponent, computed, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderList, ssrRenderComponent } from 'vue/server-renderer';
import script from './index-CrjD_3u7.mjs';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, u as useRouter } from './server.mjs';
import './index-R8V3tUiS.mjs';
import '@primeuix/utils';
import '@primeuix/utils/dom';
import '@primeuix/utils/zindex';
import './index-tNm0a1Rf.mjs';
import './index-DxKIPVaB.mjs';
import '@primeuix/utils/object';
import './index-DI7ROuCk.mjs';
import '@primeuix/styled';
import './index-B1NugN7B.mjs';
import './index-UkdBiBMI.mjs';
import './index-B3IFQ61a.mjs';
import '@primeuix/styles/badge';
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
import 'node:url';
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/styles/base';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import './index-i6azE7xM.mjs';
import './index-D21vFaAL.mjs';
import './index-Din928lO.mjs';
import './useAuth-BMgSZGIL.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    useRouter();
    const mainStore = useMainStore();
    const members = computed(() => {
      var _a;
      return ((_a = mainStore.organization) == null ? void 0 : _a.members) || [];
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Sidebar = script$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "members-page" }, _attrs))} data-v-f8009959><div class="members-layout" data-v-f8009959><div class="members-main" data-v-f8009959><div class="members-header" data-v-f8009959><h2 data-v-f8009959>Membros</h2><span class="member-count" data-v-f8009959>${ssrInterpolate(unref(members).length)} membro${ssrInterpolate(unref(members).length !== 1 ? "s" : "")}</span></div>`);
      if (unref(members).length) {
        _push(`<div class="members-grid" data-v-f8009959><!--[-->`);
        ssrRenderList(unref(members), (member) => {
          _push(`<div class="member-card" data-v-f8009959>`);
          _push(ssrRenderComponent(unref(script), {
            label: "F",
            shape: "circle",
            size: "72px"
          }, null, _parent));
          _push(`<div class="member-info" data-v-f8009959><h3 class="member-name" data-v-f8009959>${ssrInterpolate(member.name || "Sem nome")}</h3><p class="member-email" data-v-f8009959>${ssrInterpolate(member.email)}</p>`);
          if (member.username) {
            _push(`<span class="member-username" data-v-f8009959>@${ssrInterpolate(member.username)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><button class="btn-view" data-v-f8009959><i class="pi pi-arrow-right" data-v-f8009959></i></button></div>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="empty-state" data-v-f8009959><i class="pi pi-users" data-v-f8009959></i><p data-v-f8009959>Nenhum membro na organizacao</p><small data-v-f8009959>Convide membros para colaborar</small></div>`);
      }
      _push(`</div><div class="members-sidebar" data-v-f8009959>`);
      _push(ssrRenderComponent(_component_Sidebar, null, null, _parent));
      _push(`</div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/members/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-f8009959"]]);

export { index as default };
//# sourceMappingURL=index-Dt82HLE6.mjs.map
