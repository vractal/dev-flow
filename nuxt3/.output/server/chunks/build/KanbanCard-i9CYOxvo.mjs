import { _ as __nuxt_component_0$1 } from './nuxt-link-DTbue_i1.mjs';
import { _ as __nuxt_component_3 } from './AppAvatar-BNpZR2vo.mjs';
import { ref, computed, resolveComponent, mergeProps, unref, withCtx, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrInterpolate, ssrRenderStyle, ssrRenderComponent, ssrRenderList, ssrRenderTeleport } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc, e as useRoute, u as useRouter, b as useRuntimeConfig } from './server.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';

const _sfc_main$2 = {
  __name: "Member",
  __ssrInlineRender: true,
  props: {
    id: {
      type: String,
      default: null
    },
    size: {
      type: String,
      default: "2rem"
    }
  },
  setup(__props) {
    const props = __props;
    const config = useRuntimeConfig();
    const mainStore = useMainStore();
    const member = computed(() => {
      var _a;
      if (!props.id) return null;
      const members = ((_a = mainStore.organization) == null ? void 0 : _a.members) || [];
      return members.find((m) => {
        var _a2;
        const memberId = m._id || m.id;
        return (memberId == null ? void 0 : memberId.toString()) === ((_a2 = props.id) == null ? void 0 : _a2.toString());
      });
    });
    const avatarSrc = computed(() => {
      var _a;
      if (!((_a = member.value) == null ? void 0 : _a.avatarUrl)) return null;
      const baseUrl = config.public.storageUrl || "";
      return `${baseUrl}${member.value.avatarUrl}`;
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_AppAvatar = __nuxt_component_3;
      if (unref(member)) {
        _push(ssrRenderComponent(_component_AppAvatar, mergeProps({
          name: unref(member).name,
          src: unref(avatarSrc),
          size: __props.size
        }, _attrs), null, _parent));
      } else {
        _push(`<!---->`);
      }
    };
  }
};
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Member.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const _sfc_main$1 = {
  __name: "Comments",
  __ssrInlineRender: true,
  props: {
    target: {
      type: String,
      default: null
    }
  },
  emits: ["change"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    useAuth();
    const comments = ref([]);
    const loading = ref(true);
    function commentSaved(comment) {
      comments.value.push(comment);
      emit("change", comment);
    }
    function formatDate(dateStr) {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Member = _sfc_main$2;
      const _component_FormCommentForm = resolveComponent("FormCommentForm");
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "comments-section" }, _attrs))} data-v-86030885><hr class="border-secondary" data-v-86030885>`);
      if (unref(loading)) {
        _push(`<div class="text-center py-3" data-v-86030885><span class="text-muted" data-v-86030885>Carregando comentarios...</span></div>`);
      } else {
        _push(`<div data-v-86030885><!--[-->`);
        ssrRenderList(unref(comments), (comment) => {
          _push(`<div class="comment-item py-2" data-v-86030885><div class="d-flex gap-2" data-v-86030885>`);
          _push(ssrRenderComponent(_component_Member, {
            id: comment.member,
            size: "32px"
          }, null, _parent));
          _push(`<div class="flex-grow-1" data-v-86030885><p class="mb-0 comment-message" data-v-86030885>${ssrInterpolate(comment.message)}</p><small class="text-muted" data-v-86030885>${ssrInterpolate(formatDate(comment.createdAt))}</small></div></div></div>`);
        });
        _push(`<!--]-->`);
        _push(ssrRenderComponent(_component_FormCommentForm, {
          target: __props.target,
          onChange: commentSaved
        }, null, _parent));
        _push(`</div>`);
      }
      _push(`</div>`);
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Comments.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_2 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-86030885"]]);
const backlog = { "name": "Ideias e Requisicoes", "status": [{ "id": "backlog", "name": "Aguardando na fila" }] };
const dev = { "name": "Desenvolvimento", "status": [{ "id": "ready_to_dev", "name": "Aguardando desenvolver" }, { "id": "developing", "name": "Em desenvolvimento" }] };
const test = { "name": "Teste", "status": [{ "id": "ready_to_test", "name": "Aguardando teste" }, { "id": "testing", "name": "Testando" }] };
const prod = { "name": "Producao", "status": [{ "id": "ready_to_prod", "name": "Aguardando publicacao" }, { "id": "published", "name": "Em producao" }] };
const columns = {
  backlog,
  dev,
  test,
  prod
};
const warningDaysInMili = 3 * 24 * 60 * 60 * 1e3;
const _sfc_main = {
  __name: "KanbanCard",
  __ssrInlineRender: true,
  props: {
    card: {
      type: Object,
      required: true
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
    const route = useRoute();
    const router = useRouter();
    useAuth();
    const mainStore = useMainStore();
    const showComments = ref(false);
    const showNextStatusForm = ref(false);
    const testInstructions = ref(props.card.test_instructions || "");
    const comments = ref([]);
    const target = computed(() => `card-${props.card._id}`);
    const cardTitle = computed(() => {
      const text = props.card.title || props.card.note || "";
      return text.replace(/(<([^>]+)>)/gi, "");
    });
    const projectName = computed(() => {
      if (typeof props.card.project === "object") {
        return props.card.project.name;
      }
      const project = mainStore.projects.find((p) => p._id === props.card.project);
      return (project == null ? void 0 : project.name) || "";
    });
    const projectColor = computed(() => {
      if (typeof props.card.project === "object") {
        return props.card.project.color || "#02d35f";
      }
      const project = mainStore.projects.find((p) => p._id === props.card.project);
      return (project == null ? void 0 : project.color) || "#02d35f";
    });
    const memberIds = computed(() => {
      if (!props.card.members) return [];
      return props.card.members.map((m) => {
        if (typeof m === "string") return m;
        return m._id || m.id || m;
      });
    });
    const timeToDueDate = computed(() => {
      if (!props.card.due_date) return null;
      const today = (/* @__PURE__ */ new Date()).getTime();
      const dueDate = new Date(props.card.due_date).getTime();
      return today - dueDate;
    });
    const cardDueDate = computed(() => {
      if (!props.card.due_date) return null;
      return new Date(props.card.due_date).toLocaleDateString("pt-BR");
    });
    const dueDateBadgeClass = computed(() => {
      if (!timeToDueDate.value) return "";
      if (timeToDueDate.value > 0) return "badge-danger";
      if (timeToDueDate.value * -1 < warningDaysInMili) return "badge-warning";
      return "badge-secondary";
    });
    const showCard = computed(() => {
      return route.query.card === props.card._id;
    });
    const statusList = computed(() => {
      const list = [];
      Object.keys(columns).forEach((cid) => {
        columns[cid].status.forEach((status) => {
          list.push(status);
        });
      });
      return list;
    });
    const currentStatusName = computed(() => {
      const status = statusList.value.find((s) => s.id === props.card.status);
      return (status == null ? void 0 : status.name) || props.card.status;
    });
    const commentsCount = computed(() => comments.value.length);
    const totalTrackedTime = computed(() => {
      if (!props.card.timeEntries || !props.card.timeEntries.length) return "0h";
      const totalMs = props.card.timeEntries.reduce((acc, e) => {
        if (!e.startTime || !e.endTime) return acc;
        return acc + (new Date(e.endTime).getTime() - new Date(e.startTime).getTime());
      }, 0);
      const totalMinutes = Math.floor(totalMs / 6e4);
      const h = Math.floor(totalMinutes / 60);
      const m = totalMinutes % 60;
      return h ? `${h}h ${m}m` : `${m}m`;
    });
    function close() {
      router.push({ path: route.path });
    }
    function cardChanged(card) {
      close();
      emit("change", card);
    }
    function commentSaved(comment) {
      comments.value.push(comment);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$1;
      const _component_Member = _sfc_main$2;
      const _component_Comments = __nuxt_component_2;
      const _component_FormCardForm = resolveComponent("FormCardForm");
      _push(`<div${ssrRenderAttrs(mergeProps({
        id: __props.card._id,
        class: "kanban-card"
      }, _attrs))} data-v-062fc307><div class="date-badge" data-v-062fc307>`);
      if (unref(cardDueDate)) {
        _push(`<span class="${ssrRenderClass([unref(dueDateBadgeClass), "badge"])}" data-v-062fc307><small data-v-062fc307>${ssrInterpolate(unref(cardDueDate))}</small></span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="pointer" data-v-062fc307>`);
      if (__props.multiple && __props.card.project) {
        _push(`<div class="project-row mb-2" data-v-062fc307><span class="project-color-dot" style="${ssrRenderStyle({ backgroundColor: unref(projectColor) })}" data-v-062fc307></span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/projects/${__props.card.project._id || __props.card.project}`,
          class: "project-link"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<small data-v-062fc307${_scopeId}><strong data-v-062fc307${_scopeId}>${ssrInterpolate(unref(projectName))}</strong></small>`);
            } else {
              return [
                createVNode("small", null, [
                  createVNode("strong", null, toDisplayString(unref(projectName)), 1)
                ])
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(cardTitle)) {
        _push(`<div class="card-title mb-2" data-v-062fc307><span data-v-062fc307>${ssrInterpolate(unref(cardTitle))}</span></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(memberIds) && unref(memberIds).length) {
        _push(`<div class="members-row mb-3" data-v-062fc307><!--[-->`);
        ssrRenderList(unref(memberIds), (memberId) => {
          _push(ssrRenderComponent(_component_Member, {
            key: memberId,
            id: memberId,
            size: "28px"
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.card.tags && __props.card.tags.length) {
        _push(`<div class="tags-row mb-3" data-v-062fc307><!--[-->`);
        ssrRenderList(__props.card.tags, (tag, index) => {
          _push(`<small class="tag" data-v-062fc307> #${ssrInterpolate(tag)}</small>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.card.timeEntries && __props.card.timeEntries.length) {
        _push(`<div class="time-row mb-2" data-v-062fc307><i class="pi pi-clock mr-1" data-v-062fc307></i><small data-v-062fc307>${ssrInterpolate(unref(totalTrackedTime))}</small></div>`);
      } else if (__props.card.time_spent || __props.card.time_estimate) {
        _push(`<div class="time-row mb-2" data-v-062fc307><i class="pi pi-clock mr-1" data-v-062fc307></i><small data-v-062fc307>${ssrInterpolate(__props.card.time_spent || __props.card.time_estimate)} h</small></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><hr class="divider" data-v-062fc307><div class="card-footer" data-v-062fc307><div data-v-062fc307><button class="btn btn-sm btn-outline-secondary" data-v-062fc307><i class="pi pi-comments" data-v-062fc307></i>`);
      if (unref(commentsCount)) {
        _push(`<span class="ml-1" data-v-062fc307>${ssrInterpolate(unref(commentsCount))}</span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</button></div><div class="status-section" data-v-062fc307>`);
      if (__props.card.status === "backlog") {
        _push(`<div data-v-062fc307>`);
        if (__props.card.reviewed) {
          _push(`<span class="badge badge-success" data-v-062fc307>Revisado</span>`);
        } else {
          _push(`<small class="text-muted" data-v-062fc307>Aguardando revisao</small>`);
        }
        _push(`</div>`);
      } else {
        _push(`<div class="d-flex align-items-center gap-2" data-v-062fc307><a href="#" data-v-062fc307><small data-v-062fc307>${ssrInterpolate(unref(currentStatusName))}</small></a>`);
        if (["ready_to_dev", "ready_to_test"].includes(__props.card.status)) {
          _push(`<button class="btn btn-sm btn-outline-secondary" title="Iniciar" data-v-062fc307><i class="pi pi-play" data-v-062fc307></i></button>`);
        } else {
          _push(`<!---->`);
        }
        if (["developing", "testing", "ready_to_prod"].includes(__props.card.status)) {
          _push(`<button class="btn btn-sm btn-success" title="Finalizar" data-v-062fc307><i class="pi pi-check" data-v-062fc307></i></button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      }
      _push(`</div></div>`);
      if (unref(showNextStatusForm) && __props.card.status === "developing") {
        _push(`<div class="test-instructions pt-3" data-v-062fc307><div class="mb-3" data-v-062fc307><label class="form-label" data-v-062fc307>Como testar essa funcionalidade?</label><textarea class="form-control" rows="4" data-v-062fc307>${ssrInterpolate(unref(testInstructions))}</textarea></div><button class="btn btn-success w-100" data-v-062fc307><i class="pi pi-check mr-1" data-v-062fc307></i> Finalizar </button></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showComments)) {
        _push(`<div class="pt-2" data-v-062fc307>`);
        _push(ssrRenderComponent(_component_Comments, {
          target: unref(target),
          onChange: commentSaved
        }, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showCard)) {
          _push2(`<div class="modal-overlay" data-v-062fc307><div class="modal-content" data-v-062fc307><button class="modal-close" data-v-062fc307><i class="pi pi-times" data-v-062fc307></i></button>`);
          _push2(ssrRenderComponent(_component_FormCardForm, {
            project: __props.card.project,
            edit: __props.card,
            onChange: cardChanged
          }, null, _parent));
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/KanbanCard.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-062fc307"]]);

export { __nuxt_component_0 as _, columns as c };
//# sourceMappingURL=KanbanCard-i9CYOxvo.mjs.map
