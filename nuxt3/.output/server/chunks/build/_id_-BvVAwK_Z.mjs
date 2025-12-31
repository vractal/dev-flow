import { ref, computed, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrRenderClass, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, e as useRoute } from './server.mjs';
import './useAuth-BMgSZGIL.mjs';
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
  __name: "[id]",
  __ssrInlineRender: true,
  setup(__props) {
    useRoute();
    useMainStore();
    const rooms = ref([]);
    const messages = ref([]);
    const newMessage = ref("");
    const activeRoom = ref(null);
    const currentRoomName = computed(() => {
      const room = rooms.value.find((r) => r.id === activeRoom.value);
      return (room == null ? void 0 : room.name) || "Chat";
    });
    function formatTime(timestamp) {
      if (!timestamp) return "";
      return new Date(timestamp).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
      });
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container-fluid" }, _attrs))} data-v-7eb76a9b><div class="row" data-v-7eb76a9b><div class="col-md-3" data-v-7eb76a9b><div class="bg-dark rounded p-3" data-v-7eb76a9b><h5 class="mb-3" data-v-7eb76a9b>Salas</h5><div class="rooms-list" data-v-7eb76a9b><!--[-->`);
      ssrRenderList(unref(rooms), (room) => {
        _push(`<div class="${ssrRenderClass([{ active: room.id === unref(activeRoom) }, "room-item"])}" data-v-7eb76a9b>${ssrInterpolate(room.name || room.id)}</div>`);
      });
      _push(`<!--]--></div></div></div><div class="col-md-9" data-v-7eb76a9b><div class="chat-container bg-dark rounded" data-v-7eb76a9b><div class="chat-header p-3 border-bottom" data-v-7eb76a9b><h5 class="m-0" data-v-7eb76a9b>${ssrInterpolate(unref(currentRoomName))}</h5></div><div class="chat-messages p-3" data-v-7eb76a9b><!--[-->`);
      ssrRenderList(unref(messages), (message) => {
        _push(`<div class="message mb-3" data-v-7eb76a9b><div class="message-header" data-v-7eb76a9b><strong data-v-7eb76a9b>${ssrInterpolate(message.sender)}</strong><small class="text-muted ml-2" data-v-7eb76a9b>${ssrInterpolate(formatTime(message.timestamp))}</small></div><div class="message-content" data-v-7eb76a9b>${ssrInterpolate(message.content)}</div></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(messages).length) {
        _push(`<div class="text-center text-muted py-5" data-v-7eb76a9b> Nenhuma mensagem ainda </div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="chat-input p-3 border-top" data-v-7eb76a9b><div class="d-flex gap-2" data-v-7eb76a9b><input${ssrRenderAttr("value", unref(newMessage))} type="text" class="form-control" placeholder="Digite sua mensagem..." data-v-7eb76a9b><button class="btn btn-primary" data-v-7eb76a9b><i class="pi pi-send" data-v-7eb76a9b></i></button></div></div></div></div></div></div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/chat/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7eb76a9b"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BvVAwK_Z.mjs.map
