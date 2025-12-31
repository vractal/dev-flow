import { _ as __nuxt_component_1$2 } from './Kanban-XxtTbDvl.mjs';
import { ref, computed, resolveComponent, unref, mergeProps, watch, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrInterpolate, ssrRenderClass, ssrRenderComponent, ssrRenderTeleport, ssrRenderList, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain } from 'vue/server-renderer';
import { _ as _export_sfc, e as useRoute, u as useRouter, b as useRuntimeConfig } from './server.mjs';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { QuillEditor } from '@vueup/vue-quill';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { c as columns } from './KanbanCard-i9CYOxvo.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import 'vuedraggable';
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
import './nuxt-link-DTbue_i1.mjs';
import './AppAvatar-BNpZR2vo.mjs';
import './index-CrjD_3u7.mjs';
import './index-DI7ROuCk.mjs';

const _sfc_main$4 = {
  __name: "ReportTimeline",
  __ssrInlineRender: true,
  props: {
    cards: {
      type: Array,
      required: true
    }
  },
  setup(__props) {
    const props = __props;
    const timelineTasks = computed(() => {
      return props.cards.filter((task) => task.timeline === true);
    });
    function formatDate(date) {
      if (date) {
        return new Date(date).toLocaleDateString("pt-BR", {
          year: "numeric",
          month: "long",
          day: "numeric"
        });
      }
      return "";
    }
    function replaceLinks(note) {
      if (!note) return "";
      const linkRegex = /(https:\/\/[^\s]+)/g;
      return note.replace(linkRegex, (match) => {
        return `<br><a href="${match}" class="timeline-link" target="_blank">Documento</a>`;
      });
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "timeline" }, _attrs))} data-v-4f26be89><!--[-->`);
      ssrRenderList(unref(timelineTasks), (card, index) => {
        var _a;
        _push(`<div class="${ssrRenderClass({
          "timeline-container": true,
          left: index % 2 === 0,
          right: index % 2 !== 0
        })}" data-v-4f26be89><div class="timeline-content" data-v-4f26be89><h2 data-v-4f26be89>${ssrInterpolate(formatDate(card.end_date))}</h2><h3 data-v-4f26be89>${ssrInterpolate(card.title)}</h3><p data-v-4f26be89>${(_a = replaceLinks(card.note)) != null ? _a : ""}</p></div></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(timelineTasks).length) {
        _push(`<p class="empty-message" data-v-4f26be89> Nenhum card marcado para timeline </p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
};
const _sfc_setup$4 = _sfc_main$4.setup;
_sfc_main$4.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ReportTimeline.vue");
  return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-4f26be89"]]);
const _sfc_main$3 = {
  __name: "ReportCalendar",
  __ssrInlineRender: true,
  props: {
    cards: {
      type: Array,
      required: true
    }
  },
  setup(__props) {
    const props = __props;
    const router = useRouter();
    const events = computed(() => {
      return props.cards.map((card) => {
        var _a;
        const projectId = ((_a = card.project) == null ? void 0 : _a._id) || card.project;
        return {
          id: card._id,
          title: card.title,
          start: card.start_date || card.due_date,
          end: card.end_date || card.due_date,
          backgroundColor: getStatusColor(card.status),
          borderColor: getStatusColor(card.status),
          extendedProps: {
            projectId,
            cardId: card._id
          }
        };
      });
    });
    const calendarOptions = computed(() => ({
      plugins: [dayGridPlugin, interactionPlugin],
      initialView: "dayGridMonth",
      weekends: true,
      events: events.value,
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,dayGridWeek"
      },
      eventClick: (info) => {
        info.jsEvent.preventDefault();
        const { projectId, cardId } = info.event.extendedProps;
        if (projectId && cardId) {
          router.push(`/projects/${projectId}?card=${cardId}`);
        }
      },
      height: "auto",
      eventDisplay: "block"
    }));
    function getStatusColor(status) {
      switch (status) {
        case "published":
          return "#238636";
        case "developing":
        case "testing":
          return "#1f6feb";
        case "ready_to_dev":
        case "ready_to_test":
        case "ready_to_prod":
          return "#9e6a03";
        default:
          return "#30363d";
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "calendar-container" }, _attrs))} data-v-80ed82e8>`);
      _push(ssrRenderComponent(unref(FullCalendar), { options: unref(calendarOptions) }, null, _parent));
      _push(`</div>`);
    };
  }
};
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ReportCalendar.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const __nuxt_component_1$1 = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-80ed82e8"]]);
const _sfc_main$2 = {
  __name: "Report",
  __ssrInlineRender: true,
  props: {
    cards: {
      type: Array,
      default: () => []
    },
    project: {
      type: Object,
      required: true
    }
  },
  setup(__props) {
    const props = __props;
    const config = useRuntimeConfig();
    useAuth();
    const mainStore = useMainStore();
    const showFilters = ref(true);
    const showTimeline = ref(false);
    const showCalendar = ref(false);
    const showHistory = ref(false);
    const showPdfModal = ref(false);
    const selectedStatus = ref([]);
    const selectedTags = ref([]);
    const selectedMembers = ref([]);
    const startDate = ref("");
    const endDate = ref("");
    const filteredCards = ref([]);
    const historical = ref([]);
    const pdfForm = ref({
      title: "",
      html: ""
    });
    const members = computed(() => {
      var _a;
      return ((_a = mainStore.organization) == null ? void 0 : _a.members) || [];
    });
    const canvasStatus = computed(() => {
      const statusSet = /* @__PURE__ */ new Set();
      props.cards.forEach((card) => statusSet.add(card.status));
      return [...statusSet];
    });
    const canvasTags = computed(() => {
      const tagSet = /* @__PURE__ */ new Set();
      props.cards.forEach((card) => {
        (card.tags || []).forEach((tag) => tagSet.add(tag));
      });
      return [...tagSet];
    });
    const canvasMembers = computed(() => {
      const memberIds = props.cards.reduce((ids, card) => [...ids, ...card.members || []], []);
      return members.value.filter((m) => memberIds.includes(m._id));
    });
    const backlogCount = computed(() => props.cards.filter((c) => c.status === "backlog").length);
    const inProgressCount = computed(
      () => props.cards.filter(
        (c) => ["developing", "testing", "ready_to_dev", "ready_to_test"].includes(c.status)
      ).length
    );
    const completedCount = computed(
      () => props.cards.filter((c) => ["published", "ready_to_prod"].includes(c.status)).length
    );
    function getStatusName(statusId) {
      for (const col of Object.values(columns)) {
        const status = col.status.find((s) => s.id === statusId);
        if (status) return status.name;
      }
      return statusId;
    }
    function getStatusClass(statusId) {
      if (statusId === "published") return "bg-success";
      if (["developing", "testing"].includes(statusId)) return "bg-primary";
      if (["ready_to_dev", "ready_to_test", "ready_to_prod"].includes(statusId)) return "bg-warning";
      return "bg-secondary";
    }
    function formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("pt-BR");
    }
    function formatDateLong(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("pt-BR", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    }
    function findMemberNameById(memberId) {
      const member = members.value.find((m) => m._id === memberId);
      return (member == null ? void 0 : member.name) || "Membro nao encontrado";
    }
    function applyFilters() {
      filteredCards.value = props.cards.filter((item) => {
        const statusMatch = selectedStatus.value.length === 0 || selectedStatus.value.includes(item.status);
        const tagsMatch = selectedTags.value.length === 0 || (item.tags || []).some((tag) => selectedTags.value.includes(tag));
        const membersMatch = selectedMembers.value.length === 0 || (item.members || []).some((id) => selectedMembers.value.includes(id));
        const startDateMatch = !startDate.value || new Date(item.updatedAt) >= new Date(startDate.value);
        const endDateMatch = !endDate.value || new Date(item.updatedAt) <= new Date(endDate.value);
        return statusMatch && tagsMatch && membersMatch && startDateMatch && endDateMatch;
      });
    }
    function calculateTotalHours() {
      return filteredCards.value.reduce((total, item) => total + (item.time_spent || 0), 0);
    }
    function groupCardsByTagsWithBracket(cards) {
      const groupedCards = {
        published: {},
        others: {}
      };
      cards.forEach((card) => {
        const tagWithBracket = (card.tags || []).find((tag) => tag.includes("[")) || "Sem categoria";
        if (card.status === "published") {
          if (!groupedCards.published[tagWithBracket]) {
            groupedCards.published[tagWithBracket] = [];
          }
          groupedCards.published[tagWithBracket].push(card);
        } else {
          if (!groupedCards.others[tagWithBracket]) {
            groupedCards.others[tagWithBracket] = [];
          }
          groupedCards.others[tagWithBracket].push(card);
        }
      });
      return groupedCards;
    }
    function generatePDFContent() {
      var _a;
      const pathFile = config.public.storageBucketUrl || "";
      pdfForm.value.title = `${props.project.name} - Relatorio de Tarefas realizadas no periodo de xx/xx a xx/xx Ciclo XX`;
      const groupedCards = groupCardsByTagsWithBracket(filteredCards.value);
      let htmlContent = `
    <h1>Contexto</h1>
    <p></p>
    <h1>Resumo da tarefas realizadas no ciclo:</h1>
  `;
      let htmlDetal = `<hr />
    <h1>Detalhamento das tarefas entregues:</h1>`;
      let count = 0;
      for (const [tag, cards] of Object.entries(groupedCards.published)) {
        htmlContent += `
      <h3>${tag} - Entregue ${cards.length} tarefas.</h3>
    `;
        for (const card of cards) {
          htmlContent += `
        <p>- ${card.title}. Entregue em ${formatDateLong(card.end_date)}.`;
          if (card.time_spent) {
            htmlContent += ` Resultando ${card.time_spent} horas gastas de trabalho.`;
          }
          htmlContent += `</p>`;
          if (card.note || card.test_instructions || card.images && card.images.length > 0) {
            count = count + 1;
            htmlDetal += `<h2>${count} - ${card.title}</h2>`;
            if (card.note) {
              htmlDetal += `<h4>Descricao da tarefa:</h4><p>${card.note}</p>`;
            }
            if (card.test_instructions) {
              htmlDetal += `<h4>Instrucoes de teste:</h4><p>${card.test_instructions}</p>`;
            }
            for (const image of card.images || []) {
              const imgUrl = ((_a = image.url) == null ? void 0 : _a.startsWith("/")) ? image.url : pathFile + image.url;
              htmlDetal += `<img src="${imgUrl}" alt="${count}" style="max-width:100%;margin:10px 0" /><br />`;
            }
            htmlDetal += `<hr />`;
          }
        }
      }
      let htmlForecast = `
    <h1>Previsao das atividades para o proximo ciclo:</h1>`;
      for (const [tag, cards] of Object.entries(groupedCards.others)) {
        htmlForecast += `
      <h3>${tag} - Previstas ${cards.length} tarefas.</h3>
    `;
        for (const card of cards) {
          htmlForecast += `<p>- ${card.title}.`;
          if (card.due_date) {
            htmlForecast += ` Previsao de conclusao ${formatDateLong(card.due_date)}. `;
          }
          if (card.time_estimate) {
            htmlForecast += `Previstas ${card.time_estimate} horas gastas de trabalho.`;
          }
          htmlForecast += `</p>`;
        }
      }
      pdfForm.value.html = htmlContent + htmlDetal + htmlForecast;
    }
    watch(
      () => props.cards,
      () => applyFilters(),
      { immediate: true, deep: true }
    );
    watch(
      filteredCards,
      () => generatePDFContent(),
      { deep: true }
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_ReportTimeline = __nuxt_component_0;
      const _component_ReportCalendar = __nuxt_component_1$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "report" }, _attrs))} data-v-12305431><div class="view-tabs" data-v-12305431><button class="${ssrRenderClass([{ active: unref(showFilters) }, "view-tab"])}" data-v-12305431><i class="pi pi-filter" data-v-12305431></i><span data-v-12305431>Filtros</span></button><button class="${ssrRenderClass([{ active: unref(showTimeline) }, "view-tab"])}" data-v-12305431><i class="pi pi-clock" data-v-12305431></i><span data-v-12305431>Timeline</span></button><button class="${ssrRenderClass([{ active: unref(showCalendar) }, "view-tab"])}" data-v-12305431><i class="pi pi-calendar" data-v-12305431></i><span data-v-12305431>Calendario</span></button><button class="${ssrRenderClass([{ active: unref(showHistory) }, "view-tab"])}" data-v-12305431><i class="pi pi-history" data-v-12305431></i><span data-v-12305431>Historico</span></button></div>`);
      if (unref(showFilters)) {
        _push(`<div data-v-12305431><div class="stats-grid" data-v-12305431><div class="stat-card" data-v-12305431><span class="stat-label" data-v-12305431>Total de Cards</span><span class="stat-value" data-v-12305431>${ssrInterpolate(__props.cards.length)}</span></div><div class="stat-card" data-v-12305431><span class="stat-label" data-v-12305431>Backlog</span><span class="stat-value" data-v-12305431>${ssrInterpolate(unref(backlogCount))}</span></div><div class="stat-card" data-v-12305431><span class="stat-label" data-v-12305431>Em Progresso</span><span class="stat-value" data-v-12305431>${ssrInterpolate(unref(inProgressCount))}</span></div><div class="stat-card" data-v-12305431><span class="stat-label" data-v-12305431>Concluidos</span><span class="stat-value" data-v-12305431>${ssrInterpolate(unref(completedCount))}</span></div></div><div class="filter-section mb-4" data-v-12305431><div class="filter-group" data-v-12305431><label data-v-12305431>Status:</label><div class="filter-options" data-v-12305431><!--[-->`);
        ssrRenderList(unref(canvasStatus), (status) => {
          _push(`<label class="filter-checkbox" data-v-12305431><input${ssrIncludeBooleanAttr(Array.isArray(unref(selectedStatus)) ? ssrLooseContain(unref(selectedStatus), status) : unref(selectedStatus)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", status)} data-v-12305431> ${ssrInterpolate(getStatusName(status))}</label>`);
        });
        _push(`<!--]--></div></div>`);
        if (unref(canvasTags).length) {
          _push(`<div class="filter-group" data-v-12305431><label data-v-12305431>Tags:</label><div class="filter-options" data-v-12305431><!--[-->`);
          ssrRenderList(unref(canvasTags), (tag) => {
            _push(`<label class="filter-checkbox" data-v-12305431><input${ssrIncludeBooleanAttr(Array.isArray(unref(selectedTags)) ? ssrLooseContain(unref(selectedTags), tag) : unref(selectedTags)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", tag)} data-v-12305431> ${ssrInterpolate(tag)}</label>`);
          });
          _push(`<!--]--></div></div>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(canvasMembers).length) {
          _push(`<div class="filter-group" data-v-12305431><label data-v-12305431>Membros:</label><div class="filter-options" data-v-12305431><!--[-->`);
          ssrRenderList(unref(canvasMembers), (member) => {
            _push(`<label class="filter-checkbox" data-v-12305431><input${ssrIncludeBooleanAttr(Array.isArray(unref(selectedMembers)) ? ssrLooseContain(unref(selectedMembers), member._id) : unref(selectedMembers)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", member._id)} data-v-12305431> ${ssrInterpolate(member.name)}</label>`);
          });
          _push(`<!--]--></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="filter-group" data-v-12305431><label data-v-12305431>Periodo:</label><div class="date-range" data-v-12305431><input${ssrRenderAttr("value", unref(startDate))} type="date" class="date-input" data-v-12305431><span data-v-12305431>ate</span><input${ssrRenderAttr("value", unref(endDate))} type="date" class="date-input" data-v-12305431></div></div></div><div class="export-actions" data-v-12305431><button class="action-btn" data-v-12305431><i class="pi pi-download" data-v-12305431></i><span data-v-12305431>Exportar CSV</span></button><button class="action-btn" data-v-12305431><i class="pi pi-file-pdf" data-v-12305431></i><span data-v-12305431>Editar PDF</span></button></div><div class="table-container" data-v-12305431><h4 class="table-title" data-v-12305431>Lista de Cards (${ssrInterpolate(unref(filteredCards).length)})</h4>`);
        if (unref(filteredCards).length) {
          _push(`<table class="report-table" data-v-12305431><thead data-v-12305431><tr data-v-12305431><th data-v-12305431>Titulo</th><th data-v-12305431>Status</th><th data-v-12305431>Tags</th><th data-v-12305431>Membros</th><th data-v-12305431>Data Entregue</th><th data-v-12305431>Horas Gastas</th></tr></thead><tbody data-v-12305431><!--[-->`);
          ssrRenderList(unref(filteredCards), (card) => {
            _push(`<tr data-v-12305431><td data-v-12305431>${ssrInterpolate(card.title)}</td><td data-v-12305431><span class="${ssrRenderClass([getStatusClass(card.status), "badge"])}" data-v-12305431>${ssrInterpolate(getStatusName(card.status))}</span></td><td data-v-12305431><!--[-->`);
            ssrRenderList(card.tags, (tag) => {
              _push(`<span class="tag-badge mr-1" data-v-12305431>${ssrInterpolate(tag)}</span>`);
            });
            _push(`<!--]--></td><td data-v-12305431><!--[-->`);
            ssrRenderList(card.members, (memberId) => {
              _push(`<span class="d-block" data-v-12305431>${ssrInterpolate(findMemberNameById(memberId))}</span>`);
            });
            _push(`<!--]--></td><td data-v-12305431>${ssrInterpolate(formatDate(card.end_date))}</td><td data-v-12305431>${ssrInterpolate(card.time_spent || "-")}</td></tr>`);
          });
          _push(`<!--]--><tr class="total-row" data-v-12305431><td colspan="5" class="text-right" data-v-12305431><strong data-v-12305431>Total de Horas Gastas:</strong></td><td data-v-12305431><strong data-v-12305431>${ssrInterpolate(calculateTotalHours())}</strong></td></tr></tbody></table>`);
        } else {
          _push(`<p class="text-muted text-center py-4" data-v-12305431>Nenhum card encontrado com os filtros selecionados</p>`);
        }
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showTimeline)) {
        _push(`<div data-v-12305431><h4 class="section-title mb-4" data-v-12305431>Timeline do Projeto</h4>`);
        _push(ssrRenderComponent(_component_ReportTimeline, { cards: __props.cards }, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showCalendar)) {
        _push(`<div data-v-12305431><h4 class="section-title mb-4" data-v-12305431>Calendario do Projeto</h4>`);
        _push(ssrRenderComponent(_component_ReportCalendar, { cards: __props.cards }, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showHistory)) {
        _push(`<div data-v-12305431><h4 class="section-title" data-v-12305431>Historico de Relatorios</h4>`);
        if (unref(historical).length) {
          _push(`<div class="table-container" data-v-12305431><table class="report-table" data-v-12305431><thead data-v-12305431><tr data-v-12305431><th data-v-12305431>Titulo</th><th data-v-12305431>Data de criacao</th><th data-v-12305431>Acoes</th></tr></thead><tbody data-v-12305431><!--[-->`);
          ssrRenderList(unref(historical), (item) => {
            _push(`<tr data-v-12305431><td data-v-12305431>${ssrInterpolate(item.title)}</td><td data-v-12305431>${ssrInterpolate(formatDate(item.createdAt))}</td><td class="actions-cell" data-v-12305431><a${ssrRenderAttr("href", `/api/projects/pdf?report=${item._id}`)} target="_blank" class="icon-btn" data-v-12305431><i class="pi pi-file-pdf" data-v-12305431></i></a><button class="icon-btn danger" data-v-12305431><i class="pi pi-trash" data-v-12305431></i></button></td></tr>`);
          });
          _push(`<!--]--></tbody></table></div>`);
        } else {
          _push(`<div class="empty-state" data-v-12305431><i class="pi pi-file" data-v-12305431></i><p data-v-12305431>Nenhum relatorio gerado ainda</p></div>`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showPdfModal)) {
          _push2(`<div class="modal-overlay" data-v-12305431><div class="modal-content large" data-v-12305431><div class="modal-header" data-v-12305431><h3 data-v-12305431>Editar Relatorio PDF</h3><button class="modal-close" data-v-12305431><i class="pi pi-times" data-v-12305431></i></button></div><div class="modal-body" data-v-12305431><div class="form-field mb-4" data-v-12305431><label data-v-12305431>Titulo do Relatorio</label><input${ssrRenderAttr("value", unref(pdfForm).title)} type="text" class="form-input" data-v-12305431></div><div class="form-field mb-4" data-v-12305431><label data-v-12305431>Conteudo</label>`);
          _push2(ssrRenderComponent(unref(QuillEditor), {
            content: unref(pdfForm).html,
            "onUpdate:content": ($event) => unref(pdfForm).html = $event,
            "content-type": "html",
            theme: "snow"
          }, null, _parent));
          _push2(`</div><div class="modal-actions" data-v-12305431><button class="btn-save" data-v-12305431><i class="pi pi-download mr-2" data-v-12305431></i> Exportar PDF </button></div></div></div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div>`);
    };
  }
};
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Report.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-12305431"]]);
const _sfc_main$1 = {
  props: {
    project: {
      type: Object,
      required: true
    }
  }
};
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  var _a;
  if ($props.project) {
    _push(`<div${ssrRenderAttrs(mergeProps({ class: "information" }, _attrs))} data-v-eca8ae22><div class="info-container" data-v-eca8ae22><h4 class="info-title" data-v-eca8ae22>Informacoes do Projeto</h4><div class="info-grid" data-v-eca8ae22><div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Nome</label><p data-v-eca8ae22>${ssrInterpolate($props.project.name)}</p></div><div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Cor</label><div class="color-display" data-v-eca8ae22><span class="color-preview" style="${ssrRenderStyle({ backgroundColor: $props.project.color || "#02d35f" })}" data-v-eca8ae22></span><span class="color-value" data-v-eca8ae22>${ssrInterpolate($props.project.color || "#02d35f")}</span></div></div></div><div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Descricao</label><p data-v-eca8ae22>${ssrInterpolate($props.project.description || "Sem descricao")}</p></div><div class="info-grid" data-v-eca8ae22><div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Dias do Ciclo</label><p data-v-eca8ae22>${ssrInterpolate($props.project.numberCycleDays || 30)}</p></div><div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Dia Inicio Ciclo</label><p data-v-eca8ae22>${ssrInterpolate($props.project.startDayEachCycle || 5)}</p></div></div>`);
    if ($props.project.gitRepositoryLink) {
      _push(`<div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Repositorio Git</label><p data-v-eca8ae22><a${ssrRenderAttr("href", $props.project.gitRepositoryLink)} target="_blank" class="info-link" data-v-eca8ae22><i class="pi pi-github" data-v-eca8ae22></i> ${ssrInterpolate($props.project.gitRepositoryLink)}</a></p></div>`);
    } else {
      _push(`<!---->`);
    }
    if ($props.project.linkDocNextclound) {
      _push(`<div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>NextCloud</label><p data-v-eca8ae22><a${ssrRenderAttr("href", $props.project.linkDocNextclound)} target="_blank" class="info-link" data-v-eca8ae22><i class="pi pi-cloud" data-v-eca8ae22></i> ${ssrInterpolate($props.project.linkDocNextclound)}</a></p></div>`);
    } else {
      _push(`<!---->`);
    }
    if ($props.project.matrixRoomLink) {
      _push(`<div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Sala Matrix</label><p data-v-eca8ae22><a${ssrRenderAttr("href", $props.project.matrixRoomLink)} target="_blank" class="info-link" data-v-eca8ae22><i class="pi pi-comments" data-v-eca8ae22></i> ${ssrInterpolate($props.project.matrixRoomLink)}</a></p></div>`);
    } else {
      _push(`<!---->`);
    }
    if ($props.project.documentationLink) {
      _push(`<div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Documentacao</label><p data-v-eca8ae22><a${ssrRenderAttr("href", $props.project.documentationLink)} target="_blank" class="info-link" data-v-eca8ae22><i class="pi pi-book" data-v-eca8ae22></i> ${ssrInterpolate($props.project.documentationLink)}</a></p></div>`);
    } else {
      _push(`<!---->`);
    }
    if ((_a = $props.project.tags) == null ? void 0 : _a.length) {
      _push(`<div class="info-item" data-v-eca8ae22><label data-v-eca8ae22>Tags</label><div class="tags-container" data-v-eca8ae22><!--[-->`);
      ssrRenderList($props.project.tags, (tag) => {
        _push(`<span class="tag-badge" data-v-eca8ae22>${ssrInterpolate(tag)}</span>`);
      });
      _push(`<!--]--></div></div>`);
    } else {
      _push(`<!---->`);
    }
    _push(`</div></div>`);
  } else {
    _push(`<!---->`);
  }
}
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Information.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_2 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["ssrRender", _sfc_ssrRender], ["__scopeId", "data-v-eca8ae22"]]);
const _sfc_main = {
  __name: "[id]",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const { getAuthHeader } = useAuth();
    const mainStore = useMainStore();
    const showProjectForm = ref(false);
    const showCardForm = ref(false);
    const showKanban = ref(true);
    const showReport = ref(false);
    const showInformation = ref(false);
    const showNotes = ref(false);
    const cards = ref([]);
    const projects = computed(() => mainStore.projects);
    const project = computed(() => {
      if (projects.value) {
        return projects.value.find((p) => p._id === route.params.id);
      }
      return null;
    });
    async function loadCards() {
      try {
        cards.value = await $fetch("/api/cards", {
          headers: getAuthHeader(),
          params: { project: route.params.id }
        });
      } catch (error) {
        console.error("Error loading cards:", error);
      }
    }
    function cardSaved() {
      loadCards();
      showCardForm.value = false;
    }
    function projectSaved() {
      showProjectForm.value = false;
      mainStore.loadProjects();
    }
    function projectArchived() {
      projectSaved();
      router.push("/projects");
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Kanban = __nuxt_component_1$2;
      const _component_Report = __nuxt_component_1;
      const _component_Information = __nuxt_component_2;
      const _component_FormProjectForm = resolveComponent("FormProjectForm");
      const _component_FormCardForm = resolveComponent("FormCardForm");
      if (unref(project)) {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "project-page" }, _attrs))} data-v-07639545><div class="project-header" data-v-07639545><div class="project-info" data-v-07639545><div class="project-title-row" data-v-07639545><span class="project-color" style="${ssrRenderStyle({ backgroundColor: unref(project).color || "#02d35f" })}" data-v-07639545></span><h2 class="project-title" data-v-07639545>${ssrInterpolate(unref(project).name)}</h2></div>`);
        if (unref(project).description) {
          _push(`<p class="project-description" data-v-07639545>${ssrInterpolate(unref(project).description)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="project-actions" data-v-07639545><button class="action-btn" data-v-07639545><i class="pi pi-pencil" data-v-07639545></i></button><button class="action-btn primary" data-v-07639545><i class="pi pi-plus" data-v-07639545></i><span data-v-07639545>Adicionar cartao</span></button></div></div><div class="view-tabs" data-v-07639545><button class="${ssrRenderClass([{ active: unref(showKanban) }, "view-tab"])}" data-v-07639545><i class="pi pi-th-large" data-v-07639545></i><span data-v-07639545>Kanban</span></button><button class="${ssrRenderClass([{ active: unref(showInformation) }, "view-tab"])}" data-v-07639545><i class="pi pi-info-circle" data-v-07639545></i><span data-v-07639545>Informacoes</span></button><button class="${ssrRenderClass([{ active: unref(showReport) }, "view-tab"])}" data-v-07639545><i class="pi pi-file" data-v-07639545></i><span data-v-07639545>Relatorios</span></button><button class="${ssrRenderClass([{ active: unref(showNotes) }, "view-tab"])}" data-v-07639545><i class="pi pi-book" data-v-07639545></i><span data-v-07639545>Notas</span></button></div><div class="project-content" data-v-07639545>`);
        if (unref(showKanban)) {
          _push(ssrRenderComponent(_component_Kanban, {
            cards: unref(cards),
            onChange: cardSaved
          }, null, _parent));
        } else {
          _push(`<!---->`);
        }
        if (unref(showReport)) {
          _push(ssrRenderComponent(_component_Report, {
            cards: unref(cards),
            project: unref(project)
          }, null, _parent));
        } else {
          _push(`<!---->`);
        }
        if (unref(showInformation)) {
          _push(ssrRenderComponent(_component_Information, { project: unref(project) }, null, _parent));
        } else {
          _push(`<!---->`);
        }
        if (unref(showNotes)) {
          _push(`<div class="notes-placeholder" data-v-07639545><i class="pi pi-book" data-v-07639545></i><p data-v-07639545>Notas em desenvolvimento</p></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        ssrRenderTeleport(_push, (_push2) => {
          if (unref(showProjectForm)) {
            _push2(`<div class="modal-overlay" data-v-07639545><div class="modal-content large" data-v-07639545><div class="modal-header" data-v-07639545><h3 data-v-07639545>Editar Projeto</h3><button class="modal-close" data-v-07639545><i class="pi pi-times" data-v-07639545></i></button></div><div class="modal-body" data-v-07639545>`);
            _push2(ssrRenderComponent(_component_FormProjectForm, {
              edit: unref(project),
              onChange: projectSaved,
              onArchived: projectArchived
            }, null, _parent));
            _push2(`</div></div></div>`);
          } else {
            _push2(`<!---->`);
          }
        }, "body", false, _parent);
        ssrRenderTeleport(_push, (_push2) => {
          if (unref(showCardForm)) {
            _push2(`<div class="modal-overlay" data-v-07639545><div class="modal-content large" data-v-07639545><button class="modal-close" data-v-07639545><i class="pi pi-times" data-v-07639545></i></button>`);
            _push2(ssrRenderComponent(_component_FormCardForm, {
              project: unref(project),
              onChange: cardSaved
            }, null, _parent));
            _push2(`</div></div>`);
          } else {
            _push2(`<!---->`);
          }
        }, "body", false, _parent);
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/projects/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-07639545"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-B1JgMUiD.mjs.map
