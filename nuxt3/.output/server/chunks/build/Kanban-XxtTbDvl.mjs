import { c as columns, _ as __nuxt_component_0 } from './KanbanCard-i9CYOxvo.mjs';
import { computed, mergeProps, unref, withCtx, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrInterpolate, ssrRenderComponent } from 'vue/server-renderer';
import draggable from 'vuedraggable';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import { _ as _export_sfc } from './server.mjs';

const _sfc_main = {
  __name: "Kanban",
  __ssrInlineRender: true,
  props: {
    cards: {
      type: Array,
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: false
    }
  },
  emits: ["change"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const { getAuthHeader } = useAuth();
    const columnsWithCards = computed(() => {
      const cols = JSON.parse(JSON.stringify(columns));
      for (const cid of Object.keys(cols)) {
        cols[cid].id = cid;
        cols[cid].cards = props.cards.filter(
          (card) => cols[cid].status.find((status) => status.id === card.status)
        );
      }
      return cols;
    });
    function getColumnDefaultStatus(columnId) {
      var _a, _b;
      const col = columns[columnId];
      return ((_b = (_a = col == null ? void 0 : col.status) == null ? void 0 : _a[0]) == null ? void 0 : _b.id) || "backlog";
    }
    async function onDragEnd(evt) {
      var _a, _b, _c, _d;
      const cardId = ((_a = evt.item) == null ? void 0 : _a.id) || ((_c = (_b = evt.item) == null ? void 0 : _b.dataset) == null ? void 0 : _c.id);
      const card = props.cards.find((c) => c._id === cardId);
      if (!card) return;
      const toColumnEl = (_d = evt.to) == null ? void 0 : _d.closest(".kanban-column");
      if (!toColumnEl) return;
      const allColumns = (void 0).querySelectorAll(".kanban-column");
      const columnIndex = Array.from(allColumns).indexOf(toColumnEl);
      const columnIds = Object.keys(columns);
      const newColumnId = columnIds[columnIndex];
      if (!newColumnId) return;
      const newStatus = getColumnDefaultStatus(newColumnId);
      if (card.status === newStatus) return;
      try {
        await $fetch(`/api/cards/${card._id}`, {
          method: "PUT",
          headers: getAuthHeader(),
          body: { status: newStatus }
        });
        emit("change", card);
      } catch (error) {
        console.error("Error updating card status:", error);
        emit("change", card);
      }
    }
    function cardChanged(card) {
      emit("change", card);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_KanbanCard = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "kanban-wrapper" }, _attrs))} data-v-6fc15cff><div class="kanban" data-v-6fc15cff><!--[-->`);
      ssrRenderList(unref(columnsWithCards), (column, columnId) => {
        var _a, _b;
        _push(`<div class="kanban-column" data-v-6fc15cff><div class="column-header" data-v-6fc15cff><span class="column-name" data-v-6fc15cff>${ssrInterpolate(column.name)}</span><span class="column-count" data-v-6fc15cff>${ssrInterpolate(((_a = column.cards) == null ? void 0 : _a.length) || 0)}</span></div>`);
        _push(ssrRenderComponent(unref(draggable), {
          modelValue: column.cards,
          "onUpdate:modelValue": ($event) => column.cards = $event,
          group: { name: "cards", pull: true, put: true },
          "item-key": "_id",
          class: "cards-container",
          animation: 150,
          "ghost-class": "ghost-card",
          "drag-class": "dragging-card",
          onEnd: onDragEnd
        }, {
          item: withCtx(({ element }, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(ssrRenderComponent(_component_KanbanCard, {
                card: element,
                multiple: __props.multiple,
                onChange: cardChanged
              }, null, _parent2, _scopeId));
            } else {
              return [
                createVNode(_component_KanbanCard, {
                  card: element,
                  multiple: __props.multiple,
                  onChange: cardChanged
                }, null, 8, ["card", "multiple"])
              ];
            }
          }),
          _: 2
        }, _parent));
        if (!((_b = column.cards) == null ? void 0 : _b.length)) {
          _push(`<div class="empty-column" data-v-6fc15cff><span data-v-6fc15cff>Nenhum card</span></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      });
      _push(`<!--]--></div></div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Kanban.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-6fc15cff"]]);

export { __nuxt_component_1 as _ };
//# sourceMappingURL=Kanban-XxtTbDvl.mjs.map
