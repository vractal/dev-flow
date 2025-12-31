import { u as useTimeStore, _ as __nuxt_component_0$3 } from './TimeEntryForm-Bd1tW5qp.mjs';
import { ref, computed, mergeProps, unref, watch, nextTick, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderList, ssrInterpolate, ssrRenderStyle, ssrRenderTeleport, ssrRenderClass, ssrRenderAttr, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { _ as _export_sfc } from './server.mjs';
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
import 'vue-router';
import '@primeuix/utils/eventbus';
import '@primeuix/utils';
import '@primeuix/styles/base';
import '@primeuix/utils/dom';

const startHour = 8;
const endHour = 20;
const _sfc_main$5 = {
  __name: "TimelineView",
  __ssrInlineRender: true,
  setup(__props) {
    const timeStore = useTimeStore();
    const mainStore = useMainStore();
    ref(null);
    const viewMode = ref("week");
    const selectedDate = ref((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
    const isDragging = ref(false);
    const dragStart = ref(null);
    const dragEnd = ref(null);
    const dragDate = ref(null);
    ref(null);
    const showManualEntry = ref(false);
    const pendingEntry = ref(null);
    const hours = computed(
      () => Array.from({ length: endHour - startHour }, (_, i) => i + startHour)
    );
    const isToday = computed(() => {
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      if (viewMode.value === "week") {
        return weekDays.value.some((d) => d.isToday);
      }
      return selectedDate.value === today;
    });
    const formattedDate = computed(() => {
      const date = new Date(selectedDate.value);
      return date.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long"
      });
    });
    const weekStart = computed(() => {
      const date = new Date(selectedDate.value);
      const day = date.getDay();
      const diff = date.getDate() - day;
      const start = new Date(date.setDate(diff));
      return start.toISOString().split("T")[0];
    });
    const weekDays = computed(() => {
      const days = [];
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart.value);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];
        days.push({
          date: dateStr,
          label: date.getDate().toString(),
          dayName: date.toLocaleDateString("pt-BR", { weekday: "short" }),
          isToday: dateStr === today
        });
      }
      return days;
    });
    const weekLabel = computed(() => {
      const start = new Date(weekStart.value);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      const startStr = start.toLocaleDateString("pt-BR", {
        month: "short",
        day: "numeric"
      });
      const endStr = end.toLocaleDateString("pt-BR", {
        month: "short",
        day: "numeric"
      });
      return `${startStr} - ${endStr}`;
    });
    const todayEntries = computed(() => {
      const entries = timeStore.entries || [];
      return entries.filter((e) => {
        if (!e.startTime) return false;
        const entryDate = new Date(e.startTime).toISOString().split("T")[0];
        return entryDate === selectedDate.value;
      });
    });
    const allProjects = computed(() => mainStore.projects || []);
    computed(() => mainStore.cards || []);
    const entryForForm = computed(() => {
      if (!pendingEntry.value) return null;
      return {
        description: "",
        startTime: (/* @__PURE__ */ new Date(`${pendingEntry.value.date}T${pendingEntry.value.startTime}`)).toISOString(),
        endTime: (/* @__PURE__ */ new Date(`${pendingEntry.value.date}T${pendingEntry.value.endTime}`)).toISOString(),
        projectId: null,
        cardId: null,
        tags: []
      };
    });
    function formatHour(hour) {
      if (hour === 0) return "12 AM";
      if (hour === 12) return "12 PM";
      if (hour < 12) return `${hour} AM`;
      return `${hour - 12} PM`;
    }
    function getProjectName(projectId) {
      if (!projectId) return "Sem projeto";
      if (typeof projectId === "object") return projectId.name || "Sem projeto";
      const project = allProjects.value.find((p) => p._id === projectId);
      return project ? project.name : "Sem projeto";
    }
    function getProjectColor(projectId) {
      if (!projectId) return "#6b7280";
      if (typeof projectId === "object") return projectId.color || "#02d35f";
      const project = allProjects.value.find((p) => p._id === projectId);
      return (project == null ? void 0 : project.color) || "#02d35f";
    }
    function getEntriesForDate(date) {
      const entries = timeStore.entries || [];
      return entries.filter((e) => {
        if (!e.startTime) return false;
        const entryDate = new Date(e.startTime).toISOString().split("T")[0];
        return entryDate === date;
      });
    }
    function getEntryStyle(entry) {
      const startDate = new Date(entry.startTime);
      const endDate = entry.endTime ? new Date(entry.endTime) : /* @__PURE__ */ new Date();
      const startHourNum = startDate.getHours() + startDate.getMinutes() / 60;
      const endHourNum = endDate.getHours() + endDate.getMinutes() / 60;
      const top = (startHourNum - startHour) / hours.value.length * 100;
      const height = (endHourNum - startHourNum) / hours.value.length * 100;
      return {
        top: `${Math.max(0, top)}%`,
        height: `${Math.min(100 - top, height)}%`
      };
    }
    function getWeekEntryStyle(entry) {
      return getEntryStyle(entry);
    }
    function formatEntryTime(entry) {
      const start = new Date(entry.startTime);
      const end = entry.endTime ? new Date(entry.endTime) : null;
      const startStr = start.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
      });
      if (!end) return `${startStr} - ...`;
      const endStr = end.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
      });
      return `${startStr} - ${endStr}`;
    }
    function formatTimeFromPosition(pos) {
      const hour = Math.floor(pos);
      const minutes = Math.round((pos - hour) * 60);
      return `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }
    function getDragStyle() {
      if (dragStart.value === null || dragEnd.value === null) return {};
      const start = Math.min(dragStart.value, dragEnd.value);
      const end = Math.max(dragStart.value, dragEnd.value);
      const top = (start - startHour) / hours.value.length * 100;
      const height = (end - start) / hours.value.length * 100;
      return {
        top: `${top}%`,
        height: `${height}%`
      };
    }
    function closeModal() {
      showManualEntry.value = false;
      pendingEntry.value = null;
    }
    function handleEntrySaved() {
      closeModal();
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_TimeEntryForm = __nuxt_component_0$3;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "timeline-view" }, _attrs))} data-v-7869f258><div class="timeline-nav" data-v-7869f258><div class="nav-controls" data-v-7869f258><button class="nav-btn" data-v-7869f258><i class="pi pi-chevron-left" data-v-7869f258></i></button><span class="date-label" data-v-7869f258>${ssrInterpolate(unref(viewMode) === "week" ? unref(weekLabel) : unref(formattedDate))}</span><button class="nav-btn" data-v-7869f258><i class="pi pi-chevron-right" data-v-7869f258></i></button></div><div class="nav-actions" data-v-7869f258><div class="view-toggle" data-v-7869f258><button class="${ssrRenderClass(["toggle-btn", { active: unref(viewMode) === "day" }])}" data-v-7869f258> Dia </button><button class="${ssrRenderClass(["toggle-btn", { active: unref(viewMode) === "week" }])}" data-v-7869f258> Semana </button></div>`);
      if (!unref(isToday)) {
        _push(`<button class="today-btn" data-v-7869f258> Hoje </button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
      if (unref(viewMode) === "day") {
        _push(`<div class="timeline-grid" data-v-7869f258><div class="hour-labels" data-v-7869f258><!--[-->`);
        ssrRenderList(unref(hours), (hour) => {
          _push(`<div class="hour-label" data-v-7869f258>${ssrInterpolate(formatHour(hour))}</div>`);
        });
        _push(`<!--]--></div><div class="timeline-content" data-v-7869f258><!--[-->`);
        ssrRenderList(unref(hours), (hour) => {
          _push(`<div class="hour-line" data-v-7869f258></div>`);
        });
        _push(`<!--]--><!--[-->`);
        ssrRenderList(unref(todayEntries), (entry) => {
          _push(`<div class="timeline-entry" style="${ssrRenderStyle(getEntryStyle(entry))}" data-v-7869f258><div class="entry-color-bar" style="${ssrRenderStyle({ backgroundColor: getProjectColor(entry.projectId) })}" data-v-7869f258></div><div class="entry-info" data-v-7869f258><div class="entry-description" data-v-7869f258>${ssrInterpolate(entry.description || "Sem descricao")}</div><div class="entry-meta" data-v-7869f258><span class="entry-project" style="${ssrRenderStyle({ color: getProjectColor(entry.projectId) })}" data-v-7869f258>${ssrInterpolate(getProjectName(entry.projectId))}</span><span class="entry-time" data-v-7869f258>${ssrInterpolate(formatEntryTime(entry))}</span></div></div></div>`);
        });
        _push(`<!--]-->`);
        if (unref(isDragging) && unref(dragStart) !== null && unref(dragEnd) !== null) {
          _push(`<div class="drag-selection" style="${ssrRenderStyle(getDragStyle())}" data-v-7869f258><div class="drag-time start" data-v-7869f258>${ssrInterpolate(formatTimeFromPosition(Math.min(unref(dragStart), unref(dragEnd))))}</div><div class="drag-time end" data-v-7869f258>${ssrInterpolate(formatTimeFromPosition(Math.max(unref(dragStart), unref(dragEnd))))}</div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div>`);
      } else {
        _push(`<div class="week-view" data-v-7869f258><div class="week-hour-labels" data-v-7869f258><div class="week-header-spacer" data-v-7869f258></div><!--[-->`);
        ssrRenderList(unref(hours), (hour) => {
          _push(`<div class="week-hour-label" data-v-7869f258>${ssrInterpolate(formatHour(hour))}</div>`);
        });
        _push(`<!--]--></div><div class="week-columns" data-v-7869f258><!--[-->`);
        ssrRenderList(unref(weekDays), (day) => {
          _push(`<div class="week-column" data-v-7869f258><div class="${ssrRenderClass(["week-day-header", { today: day.isToday }])}" data-v-7869f258><span class="day-name" data-v-7869f258>${ssrInterpolate(day.dayName)}</span><span class="day-number" data-v-7869f258>${ssrInterpolate(day.label)}</span></div><div class="week-timeline"${ssrRenderAttr("data-date", day.date)} data-v-7869f258><!--[-->`);
          ssrRenderList(unref(hours), (hour) => {
            _push(`<div class="week-hour-line" data-v-7869f258></div>`);
          });
          _push(`<!--]--><!--[-->`);
          ssrRenderList(getEntriesForDate(day.date), (entry) => {
            _push(`<div class="week-timeline-entry" style="${ssrRenderStyle(getWeekEntryStyle(entry))}"${ssrRenderAttr("title", `${entry.description || "Sem descricao"}
${getProjectName(entry.projectId)}`)} data-v-7869f258><div class="week-entry-bar" style="${ssrRenderStyle({ backgroundColor: getProjectColor(entry.projectId) })}" data-v-7869f258></div><div class="week-entry-text" data-v-7869f258>${ssrInterpolate(entry.description || "-")}</div></div>`);
          });
          _push(`<!--]-->`);
          if (unref(isDragging) && unref(dragStart) !== null && unref(dragEnd) !== null && unref(dragDate) === day.date) {
            _push(`<div class="drag-selection week" style="${ssrRenderStyle(getDragStyle())}" data-v-7869f258><div class="drag-time start small" data-v-7869f258>${ssrInterpolate(formatTimeFromPosition(Math.min(unref(dragStart), unref(dragEnd))))}</div></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div>`);
        });
        _push(`<!--]--></div></div>`);
      }
      _push(`<div class="timeline-footer" data-v-7869f258>Arraste para criar uma entrada de tempo</div>`);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showManualEntry)) {
          _push2(`<div class="modal-overlay" data-v-7869f258><div class="modal-content" data-v-7869f258><button class="modal-close" data-v-7869f258><i class="pi pi-times" data-v-7869f258></i></button>`);
          _push2(ssrRenderComponent(_component_TimeEntryForm, {
            entry: unref(entryForForm),
            onSaved: handleEntrySaved,
            onClose: closeModal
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
const _sfc_setup$5 = _sfc_main$5.setup;
_sfc_main$5.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/TimelineView.vue");
  return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
const __nuxt_component_0$2 = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["__scopeId", "data-v-7869f258"]]);
const _sfc_main$4 = {
  __name: "CompactTimerInput",
  __ssrInlineRender: true,
  emits: ["create-tag"],
  setup(__props, { emit: __emit }) {
    useAuth();
    const timeStore = useTimeStore();
    const mainStore = useMainStore();
    ref(null);
    ref(null);
    const minutesInput = ref(null);
    const secondsInput = ref(null);
    const mode = ref("timer");
    const inputValue = ref("");
    const showSuggestions = ref(false);
    const suggestionType = ref(null);
    const suggestionQuery = ref("");
    const highlightedIndex = ref(-1);
    ref(0);
    const showProjectDropdown = ref(false);
    const showCardDropdown = ref(false);
    const showTagDropdown = ref(false);
    const projectSearchQuery = ref("");
    const cardSearchQuery = ref("");
    const selectedProjectId = ref(null);
    const selectedCardId = ref(null);
    const tagsArray = ref([]);
    const currentTagInput = ref("");
    const now = ref(Date.now());
    const manualDate = ref((/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
    const manualStartTime = ref((/* @__PURE__ */ new Date()).toTimeString().slice(0, 5));
    const manualEndTime = ref("");
    const manualDurationHours = ref(0);
    const manualDurationMinutes = ref(0);
    const manualDurationSeconds = ref(0);
    const hoursDisplay = ref("00");
    const minutesDisplay = ref("00");
    const secondsDisplay = ref("00");
    const saving = ref(false);
    const allProjects = computed(() => mainStore.projects || []);
    const allCards = computed(() => mainStore.cards || []);
    const cardsForSelectedProject = computed(() => {
      if (!selectedProjectId.value) return [];
      return allCards.value.filter((c) => {
        var _a;
        const cardProjectId = ((_a = c.project) == null ? void 0 : _a._id) || c.project;
        return cardProjectId === selectedProjectId.value;
      });
    });
    const filteredProjectsForDropdown = computed(() => {
      const query = projectSearchQuery.value.toLowerCase().trim();
      return allProjects.value.filter((p) => !query || p.name.toLowerCase().includes(query)).slice(0, 10);
    });
    const filteredCardsForDropdown = computed(() => {
      const query = cardSearchQuery.value.toLowerCase().trim();
      const cards = selectedProjectId.value ? cardsForSelectedProject.value : allCards.value;
      return cards.filter((c) => !query || c.title.toLowerCase().includes(query)).slice(0, 8);
    });
    const existingTags = computed(() => {
      const entries = timeStore.entries || [];
      const tagSet = /* @__PURE__ */ new Set();
      entries.forEach((e) => {
        if (e.tags && Array.isArray(e.tags)) {
          e.tags.forEach((t) => tagSet.add(t));
        }
      });
      return Array.from(tagSet);
    });
    const filteredTagSuggestions = computed(() => {
      const query = currentTagInput.value.toLowerCase().trim();
      if (!query) return existingTags.value.slice(0, 6);
      return existingTags.value.filter((t) => t.toLowerCase().includes(query) && !tagsArray.value.includes(t)).slice(0, 6);
    });
    const isTracking = computed(() => timeStore.isTracking);
    const activeEntry = computed(() => timeStore.activeEntry);
    const elapsedSeconds = computed(() => {
      var _a;
      if (!((_a = activeEntry.value) == null ? void 0 : _a.startTime)) return 0;
      const start = new Date(activeEntry.value.startTime).getTime();
      const elapsed = Math.floor((now.value - start) / 1e3);
      return Math.max(0, elapsed);
    });
    const formattedTime = computed(() => {
      const total = elapsedSeconds.value;
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor(total % 3600 / 60);
      const seconds = total % 60;
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    });
    const isUserEditing = ref(false);
    let updateDebounceTimer = null;
    function populateFromActiveEntry() {
      var _a, _b;
      const entry = activeEntry.value;
      if (!entry || entry.endTime || isUserEditing.value) return;
      inputValue.value = entry.description || "";
      const projectId = ((_a = entry.projectId) == null ? void 0 : _a._id) || entry.projectId;
      if (projectId) {
        selectedProjectId.value = projectId;
        const project = allProjects.value.find((p) => p._id === projectId);
        if (project) {
          projectSearchQuery.value = project.name;
        }
      } else {
        selectedProjectId.value = null;
        projectSearchQuery.value = "";
      }
      const cardId = ((_b = entry.cardId) == null ? void 0 : _b._id) || entry.cardId;
      if (cardId) {
        selectedCardId.value = cardId;
        const card = allCards.value.find((c) => c._id === cardId);
        if (card) {
          cardSearchQuery.value = card.title;
        }
      } else {
        selectedCardId.value = null;
        cardSearchQuery.value = "";
      }
      tagsArray.value = entry.tags ? [...entry.tags] : [];
    }
    function updateActiveEntry() {
      if (!activeEntry.value || activeEntry.value.endTime) return;
      if (updateDebounceTimer) {
        clearTimeout(updateDebounceTimer);
        updateDebounceTimer = null;
      }
      updateDebounceTimer = setTimeout(async () => {
        if (!activeEntry.value) return;
        try {
          await timeStore.updateEntry({
            _id: activeEntry.value._id,
            description: description.value,
            projectId: selectedProjectId.value || null,
            cardId: selectedCardId.value || null,
            tags: [...tagsArray.value]
          });
        } catch (e) {
          console.error("Failed to update active entry:", e);
        } finally {
          updateDebounceTimer = null;
        }
      }, 1e3);
    }
    watch(activeEntry, (newEntry, oldEntry) => {
      if ((newEntry == null ? void 0 : newEntry._id) !== (oldEntry == null ? void 0 : oldEntry._id)) {
        isUserEditing.value = false;
      }
      populateFromActiveEntry();
    }, { immediate: true });
    watch([allProjects, allCards], () => {
      if (activeEntry.value && !activeEntry.value.endTime && !isUserEditing.value) {
        populateFromActiveEntry();
      }
    });
    watch(inputValue, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(selectedProjectId, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(selectedCardId, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    });
    watch(tagsArray, () => {
      if (isTracking.value) {
        isUserEditing.value = true;
        updateActiveEntry();
      }
    }, { deep: true });
    const description = computed(() => {
      return inputValue.value.replace(/@\S+/g, "").replace(/!\S+/g, "").replace(/#\S+/g, "").trim();
    });
    const filteredSuggestions = computed(() => {
      if (suggestionType.value === "project") {
        const query = suggestionQuery.value.toLowerCase();
        return allProjects.value.filter((p) => !query || p.name.toLowerCase().includes(query)).slice(0, 6);
      } else if (suggestionType.value === "card") {
        const query = suggestionQuery.value.toLowerCase();
        const cards = selectedProjectId.value ? cardsForSelectedProject.value : allCards.value;
        return cards.filter((c) => !query || c.title.toLowerCase().includes(query)).map((c) => {
          let projectName = null;
          if (!selectedProjectId.value && c.project) {
            const projectId = c.project._id || c.project;
            const project = allProjects.value.find((p) => p._id === projectId);
            projectName = project ? project.name : null;
          }
          return { ...c, name: c.title, projectName };
        }).slice(0, 6);
      } else if (suggestionType.value === "tag") {
        const query = suggestionQuery.value.toLowerCase();
        return existingTags.value.filter((t) => !query || t.toLowerCase().includes(query)).map((t) => ({ name: t, _id: t })).slice(0, 6);
      }
      return [];
    });
    const canCreateNew = computed(() => {
      if (suggestionType.value !== "tag") return false;
      const query = suggestionQuery.value.trim().toLowerCase();
      if (!query) return false;
      return !existingTags.value.some((t) => t.toLowerCase() === query);
    });
    const canStart = computed(() => description.value.length > 0 || isTracking.value);
    const isManualValid = computed(
      () => description.value.trim().length > 0 && manualDate.value && manualStartTime.value && manualEndTime.value
    );
    watch(manualStartTime, () => updateDurationFromTimes());
    watch(manualEndTime, () => updateDurationFromTimes());
    watch(manualDurationHours, (val) => {
      hoursDisplay.value = String(val || 0).padStart(2, "0");
    });
    watch(manualDurationMinutes, (val) => {
      minutesDisplay.value = String(val || 0).padStart(2, "0");
    });
    watch(manualDurationSeconds, (val) => {
      secondsDisplay.value = String(val || 0).padStart(2, "0");
    });
    watch(hoursDisplay, (val) => {
      const num = parseInt(val.replace(/\D/g, ""), 10) || 0;
      if (manualDurationHours.value !== num) {
        manualDurationHours.value = num;
        updateEndTimeFromDuration();
      }
      if (val.replace(/\D/g, "").length >= 2) {
        nextTick(() => {
          var _a, _b;
          (_a = minutesInput.value) == null ? void 0 : _a.focus();
          (_b = minutesInput.value) == null ? void 0 : _b.select();
        });
      }
    });
    watch(minutesDisplay, (val) => {
      let num = parseInt(val.replace(/\D/g, ""), 10) || 0;
      if (num > 59) num = 59;
      if (manualDurationMinutes.value !== num) {
        manualDurationMinutes.value = num;
        updateEndTimeFromDuration();
      }
      const digits = val.replace(/\D/g, "");
      if (digits.length >= 2 || digits.length === 1 && parseInt(digits, 10) > 5) {
        nextTick(() => {
          var _a, _b;
          (_a = secondsInput.value) == null ? void 0 : _a.focus();
          (_b = secondsInput.value) == null ? void 0 : _b.select();
        });
      }
    });
    watch(secondsDisplay, (val) => {
      let num = parseInt(val.replace(/\D/g, ""), 10) || 0;
      if (num > 59) num = 59;
      if (manualDurationSeconds.value !== num) {
        manualDurationSeconds.value = num;
        updateEndTimeFromDuration();
      }
    });
    function updateDurationFromTimes() {
      if (!manualStartTime.value || !manualEndTime.value) return;
      const [startHours, startMinutes] = manualStartTime.value.split(":").map(Number);
      const [endHours, endMinutes] = manualEndTime.value.split(":").map(Number);
      const startTotalSeconds = startHours * 3600 + startMinutes * 60;
      const endTotalSeconds = endHours * 3600 + endMinutes * 60;
      let durationSeconds = endTotalSeconds - startTotalSeconds;
      if (durationSeconds < 0) durationSeconds += 24 * 3600;
      manualDurationHours.value = Math.floor(durationSeconds / 3600);
      manualDurationMinutes.value = Math.floor(durationSeconds % 3600 / 60);
      manualDurationSeconds.value = durationSeconds % 60;
    }
    function updateEndTimeFromDuration() {
      const [hours, minutes] = manualStartTime.value.split(":").map(Number);
      const startSeconds = hours * 3600 + minutes * 60;
      const endSeconds = startSeconds + (manualDurationHours.value || 0) * 3600 + (manualDurationMinutes.value || 0) * 60 + (manualDurationSeconds.value || 0);
      const endHours = Math.floor(endSeconds / 3600) % 24;
      const endMins = Math.floor(endSeconds % 3600 / 60);
      manualEndTime.value = `${String(endHours).padStart(2, "0")}:${String(endMins).padStart(2, "0")}`;
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_TimelineView = __nuxt_component_0$2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "compact-timer-card" }, _attrs))} data-v-7ba35d02><div class="mode-tabs" data-v-7ba35d02><button class="${ssrRenderClass(["mode-tab", { active: unref(mode) === "timer" }])}" data-v-7ba35d02><i class="pi pi-clock" data-v-7ba35d02></i><span data-v-7ba35d02>Timer</span></button><button class="${ssrRenderClass(["mode-tab", { active: unref(mode) === "manual" }])}" data-v-7ba35d02><i class="pi pi-pencil" data-v-7ba35d02></i><span data-v-7ba35d02>Manual</span></button><button class="${ssrRenderClass(["mode-tab", { active: unref(mode) === "calendar" }])}" data-v-7ba35d02><i class="pi pi-calendar" data-v-7ba35d02></i></button></div>`);
      if (unref(mode) === "calendar") {
        _push(`<div class="calendar-view" data-v-7ba35d02>`);
        _push(ssrRenderComponent(_component_TimelineView, null, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="timer-content" data-v-7ba35d02><div class="input-row" data-v-7ba35d02><div class="input-container" data-v-7ba35d02><input${ssrRenderAttr("value", unref(inputValue))} type="text" class="${ssrRenderClass(["main-input", { tracking: unref(isTracking) && unref(mode) === "timer" }])}"${ssrRenderAttr(
          "placeholder",
          unref(mode) === "timer" ? "No que voce esta trabalhando? Use @projeto !card #tag" : "Descreva a atividade... Use @projeto !card #tag"
        )} data-v-7ba35d02>`);
        if (unref(showSuggestions) && (unref(filteredSuggestions).length > 0 || unref(canCreateNew))) {
          _push(`<div class="suggestions-dropdown" data-v-7ba35d02><!--[-->`);
          ssrRenderList(unref(filteredSuggestions), (item, index2) => {
            _push(`<button class="${ssrRenderClass(["suggestion-item", { highlighted: unref(highlightedIndex) === index2 }])}" data-v-7ba35d02>`);
            if (unref(suggestionType) === "project") {
              _push(`<span class="project-dot" style="${ssrRenderStyle({ backgroundColor: item.color || "#02d35f" })}" data-v-7ba35d02></span>`);
            } else if (unref(suggestionType) === "card") {
              _push(`<span class="card-icon" data-v-7ba35d02>!</span>`);
            } else {
              _push(`<span class="tag-icon" data-v-7ba35d02>#</span>`);
            }
            _push(`<span data-v-7ba35d02>${ssrInterpolate(item.name)}</span>`);
            if (item.projectName) {
              _push(`<span class="suggestion-project-name" data-v-7ba35d02> (${ssrInterpolate(item.projectName)}) </span>`);
            } else {
              _push(`<!---->`);
            }
            _push(`</button>`);
          });
          _push(`<!--]-->`);
          if (unref(canCreateNew) && unref(suggestionType) === "tag") {
            _push(`<button class="${ssrRenderClass(["suggestion-item create-new", { highlighted: unref(highlightedIndex) === unref(filteredSuggestions).length }])}" data-v-7ba35d02><span class="create-icon" data-v-7ba35d02>+</span><span data-v-7ba35d02>Criar &quot;${ssrInterpolate(unref(suggestionQuery))}&quot;</span></button>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (unref(mode) === "timer") {
          _push(`<!--[--><div class="${ssrRenderClass(["timer-display", { active: unref(isTracking) }])}" data-v-7ba35d02>${ssrInterpolate(unref(formattedTime))}</div><div class="timer-actions" data-v-7ba35d02>`);
          if (!unref(isTracking)) {
            _push(`<button class="btn-start"${ssrIncludeBooleanAttr(!unref(canStart)) ? " disabled" : ""} data-v-7ba35d02><i class="pi pi-play" data-v-7ba35d02></i></button>`);
          } else {
            _push(`<button class="btn-stop" data-v-7ba35d02><i class="pi pi-stop" data-v-7ba35d02></i></button>`);
          }
          _push(`</div><!--]-->`);
        } else {
          _push(`<!--[--><div class="timer-display editable" data-v-7ba35d02><input${ssrRenderAttr("value", unref(hoursDisplay))} type="text" maxlength="2" class="duration-digit" data-v-7ba35d02><span class="duration-separator" data-v-7ba35d02>:</span><input${ssrRenderAttr("value", unref(minutesDisplay))} type="text" maxlength="2" class="duration-digit" data-v-7ba35d02><span class="duration-separator" data-v-7ba35d02>:</span><input${ssrRenderAttr("value", unref(secondsDisplay))} type="text" maxlength="2" class="duration-digit" data-v-7ba35d02></div><button class="btn-add"${ssrIncludeBooleanAttr(!unref(isManualValid) || unref(saving)) ? " disabled" : ""} data-v-7ba35d02>${ssrInterpolate(unref(saving) ? "Salvando..." : "Adicionar")}</button><!--]-->`);
        }
        _push(`</div>`);
        if (unref(mode) === "manual") {
          _push(`<div class="manual-controls" data-v-7ba35d02><div class="control-group" data-v-7ba35d02><input${ssrRenderAttr("value", unref(manualDate))} type="date" class="control-input" data-v-7ba35d02></div><div class="control-group" data-v-7ba35d02><input${ssrRenderAttr("value", unref(manualStartTime))} type="time" class="control-input time-input" data-v-7ba35d02><span class="separator" data-v-7ba35d02>-</span><input${ssrRenderAttr("value", unref(manualEndTime))} type="time" class="control-input time-input" data-v-7ba35d02></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="metadata-row" data-v-7ba35d02><div class="autocomplete-field" data-v-7ba35d02><label class="field-label" data-v-7ba35d02><span class="label-icon" data-v-7ba35d02>@</span><span data-v-7ba35d02>Projeto</span></label><div class="autocomplete-container" data-v-7ba35d02><div class="input-with-clear" data-v-7ba35d02><input${ssrRenderAttr("value", unref(projectSearchQuery))} type="text" class="metadata-input" placeholder="Selecionar projeto..." data-v-7ba35d02>`);
        if (unref(selectedProjectId)) {
          _push(`<button class="clear-btn" type="button" data-v-7ba35d02> x </button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (unref(showProjectDropdown) && unref(filteredProjectsForDropdown).length) {
          _push(`<div class="autocomplete-dropdown" data-v-7ba35d02><!--[-->`);
          ssrRenderList(unref(filteredProjectsForDropdown), (project) => {
            _push(`<div class="autocomplete-item" data-v-7ba35d02><span class="project-dot" style="${ssrRenderStyle({ backgroundColor: project.color || "#02d35f" })}" data-v-7ba35d02></span> ${ssrInterpolate(project.name)}</div>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div class="autocomplete-field" data-v-7ba35d02><label class="field-label" data-v-7ba35d02><span class="label-icon card" data-v-7ba35d02>!</span><span data-v-7ba35d02>Card</span></label><div class="autocomplete-container" data-v-7ba35d02><div class="input-with-clear" data-v-7ba35d02><input${ssrRenderAttr("value", unref(cardSearchQuery))} type="text" class="metadata-input" placeholder="Vincular card..." data-v-7ba35d02>`);
        if (unref(selectedCardId)) {
          _push(`<button class="clear-btn" type="button" data-v-7ba35d02> x </button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (unref(showCardDropdown) && unref(filteredCardsForDropdown).length) {
          _push(`<div class="autocomplete-dropdown" data-v-7ba35d02><!--[-->`);
          ssrRenderList(unref(filteredCardsForDropdown), (card) => {
            _push(`<div class="autocomplete-item" data-v-7ba35d02>${ssrInterpolate(card.title)}</div>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div class="autocomplete-field tags-field" data-v-7ba35d02><label class="field-label" data-v-7ba35d02><span class="label-icon tag" data-v-7ba35d02>#</span><span data-v-7ba35d02>Tags</span></label><div class="autocomplete-container" data-v-7ba35d02><div class="tags-input-container" data-v-7ba35d02><!--[-->`);
        ssrRenderList(unref(tagsArray), (tag, index2) => {
          _push(`<span class="tag-chip" data-v-7ba35d02>${ssrInterpolate(tag)} <button class="tag-remove" data-v-7ba35d02>x</button></span>`);
        });
        _push(`<!--]--><input${ssrRenderAttr("value", unref(currentTagInput))} type="text" class="tags-input" placeholder="Adicionar..." data-v-7ba35d02></div>`);
        if (unref(showTagDropdown) && unref(filteredTagSuggestions).length) {
          _push(`<div class="autocomplete-dropdown" data-v-7ba35d02><!--[-->`);
          ssrRenderList(unref(filteredTagSuggestions), (tag) => {
            _push(`<div class="autocomplete-item" data-v-7ba35d02> #${ssrInterpolate(tag)}</div>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div></div>`);
      }
      _push(`</div>`);
    };
  }
};
const _sfc_setup$4 = _sfc_main$4.setup;
_sfc_main$4.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/CompactTimerInput.vue");
  return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
const __nuxt_component_0$1 = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-7ba35d02"]]);
const _sfc_main$3 = {
  __name: "BarChart",
  __ssrInlineRender: true,
  props: {
    data: {
      type: Array,
      default: () => []
    },
    maxBars: {
      type: Number,
      default: null
    },
    labelKey: {
      type: String,
      default: "label"
    },
    valueKey: {
      type: String,
      default: "value"
    }
  },
  setup(__props) {
    const props = __props;
    const limitedData = computed(() => {
      if (props.maxBars !== null) {
        return props.data.slice(0, props.maxBars);
      }
      return props.data;
    });
    const maxValue = computed(() => {
      if (!props.data.length) return 0;
      return Math.max(...props.data.map((d) => d[props.valueKey] || 0));
    });
    function scaledHeight(item) {
      if (maxValue.value === 0) return "0%";
      const value = item[props.valueKey] || 0;
      const percent = Math.max(value / maxValue.value * 100, 2);
      return percent + "%";
    }
    function darkenColor(color) {
      if (!color || !color.startsWith("#")) return color;
      const hex = color.slice(1);
      const num = parseInt(hex, 16);
      const r = Math.max(0, (num >> 16) - 30);
      const g = Math.max(0, (num >> 8 & 255) - 30);
      const b = Math.max(0, (num & 255) - 30);
      return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
    }
    function getBarStyle(item) {
      const style = { height: scaledHeight(item) };
      if (item.color) {
        style.background = `linear-gradient(135deg, ${item.color} 0%, ${darkenColor(item.color)} 100%)`;
        style.boxShadow = `0 2px 6px ${item.color}40`;
      }
      return style;
    }
    function humanizeValue(minutes) {
      if (!minutes || minutes < 1) return minutes + "m";
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      if (h > 0 && m > 0) return `${h}h ${m}m`;
      if (h > 0) return `${h}h`;
      return `${m}m`;
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "bar-chart" }, _attrs))} data-v-df978158><!--[-->`);
      ssrRenderList(unref(limitedData), (item, index2) => {
        _push(`<div class="bar-container" data-v-df978158>`);
        if (item[__props.valueKey] !== void 0 && item[__props.valueKey] !== null) {
          _push(`<div class="bar-value" data-v-df978158>${ssrInterpolate(humanizeValue(item[__props.valueKey]))}</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="bar" style="${ssrRenderStyle(getBarStyle(item))}" data-v-df978158></div><div class="label" data-v-df978158>${ssrInterpolate(item[__props.labelKey])}</div></div>`);
      });
      _push(`<!--]--></div>`);
    };
  }
};
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/BarChart.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-df978158"]]);
const _sfc_main$2 = {
  __name: "TimeGraphLast7Days",
  __ssrInlineRender: true,
  props: {
    entries: {
      type: Array,
      required: true
    },
    title: {
      type: String,
      default: ""
    }
  },
  setup(__props) {
    const props = __props;
    const chartData = computed(() => {
      if (!props.entries || !Array.isArray(props.entries)) {
        return [];
      }
      const today = /* @__PURE__ */ new Date();
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        date.setHours(0, 0, 0, 0);
        last7Days.push(date);
      }
      const dayTotals = {};
      props.entries.forEach((entry) => {
        if (!entry.startTime) return;
        const entryDate = new Date(entry.startTime);
        entryDate.setHours(0, 0, 0, 0);
        const dayKey = entryDate.getTime();
        const start = new Date(entry.startTime).getTime();
        const end = entry.endTime ? new Date(entry.endTime).getTime() : Date.now();
        const duration = (end - start) / 1e3 / 60;
        dayTotals[dayKey] = (dayTotals[dayKey] || 0) + duration;
      });
      return last7Days.map((date) => {
        const dayKey = date.getTime();
        const value = Math.round(dayTotals[dayKey] || 0);
        const label = date.toLocaleDateString("pt-BR", {
          weekday: "short",
          day: "2-digit",
          month: "2-digit"
        });
        return {
          label,
          value
        };
      });
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_BarChart = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "time-graph" }, _attrs))} data-v-9e7c28bf>`);
      if (__props.title) {
        _push(`<h3 class="chart-title" data-v-9e7c28bf>${ssrInterpolate(__props.title)}</h3>`);
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_BarChart, {
        data: unref(chartData),
        "max-bars": 7
      }, null, _parent));
      _push(`</div>`);
    };
  }
};
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/TimeGraphLast7Days.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-9e7c28bf"]]);
const _sfc_main$1 = {
  __name: "TimeGraphProjects",
  __ssrInlineRender: true,
  props: {
    labels: {
      type: Array,
      required: true
    },
    values: {
      type: Array,
      required: true
    },
    colors: {
      type: Array,
      default: () => []
    },
    maxBars: {
      type: Number,
      default: null
    },
    title: {
      type: String,
      default: ""
    }
  },
  setup(__props) {
    const props = __props;
    const chartData = computed(() => {
      return props.labels.map((label, i) => ({
        label,
        value: props.values[i] || 0,
        color: props.colors[i] || null
      }));
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_BarChart = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "time-graph" }, _attrs))} data-v-64aabc33>`);
      if (__props.title) {
        _push(`<h3 class="chart-title" data-v-64aabc33>${ssrInterpolate(__props.title)}</h3>`);
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_BarChart, {
        data: unref(chartData),
        "max-bars": __props.maxBars
      }, null, _parent));
      _push(`</div>`);
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/TimeGraphProjects.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_2 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-64aabc33"]]);
const _sfc_main = {
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const timeStore = useTimeStore();
    const mainStore = useMainStore();
    const loading = ref(true);
    const showEditModal = ref(false);
    const selectedEntry = ref(null);
    const now = ref(Date.now());
    const entries = computed(() => timeStore.entries || []);
    const allProjects = computed(() => mainStore.projects || []);
    const allCards = computed(() => mainStore.cards || []);
    const todayTotal = computed(() => {
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      return entries.value.filter((e) => e.startTime && new Date(e.startTime).toISOString().split("T")[0] === today).reduce((acc, e) => acc + getEntryDurationMs(e), 0);
    });
    const weekTotal = computed(() => {
      const nowDate = /* @__PURE__ */ new Date();
      const startOfWeek = new Date(nowDate);
      startOfWeek.setDate(nowDate.getDate() - nowDate.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return entries.value.filter((e) => e.startTime && new Date(e.startTime) >= startOfWeek).reduce((acc, e) => acc + getEntryDurationMs(e), 0);
    });
    const monthTotal = computed(() => {
      const nowDate = /* @__PURE__ */ new Date();
      const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1);
      return entries.value.filter((e) => e.startTime && new Date(e.startTime) >= startOfMonth).reduce((acc, e) => acc + getEntryDurationMs(e), 0);
    });
    const groupedEntries = computed(() => {
      const groups = {};
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 864e5).toISOString().split("T")[0];
      entries.value.filter((e) => e.startTime).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()).forEach((entry) => {
        const dateStr = new Date(entry.startTime).toISOString().split("T")[0];
        if (!groups[dateStr]) {
          let label = new Date(dateStr).toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long"
          });
          if (dateStr === today) label = "Hoje";
          else if (dateStr === yesterday) label = "Ontem";
          groups[dateStr] = {
            date: dateStr,
            label,
            entries: [],
            total: 0
          };
        }
        groups[dateStr].entries.push(entry);
        groups[dateStr].total += getEntryDurationMs(entry);
      });
      return Object.values(groups);
    });
    const projectStats = computed(() => {
      const nowDate = /* @__PURE__ */ new Date();
      const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1);
      const stats = {};
      entries.value.filter((e) => e.startTime && new Date(e.startTime) >= startOfMonth).forEach((entry) => {
        var _a;
        const projectId = ((_a = entry.projectId) == null ? void 0 : _a._id) || entry.projectId || "no-project";
        if (!stats[projectId]) {
          stats[projectId] = { total: 0, name: getProjectName(entry.projectId), color: getProjectColor(entry.projectId) };
        }
        stats[projectId].total += getEntryDurationMs(entry);
      });
      return Object.values(stats).sort((a, b) => b.total - a.total).slice(0, 5);
    });
    const projectLabels = computed(() => projectStats.value.map((s) => s.name));
    const projectValues = computed(() => projectStats.value.map((s) => Math.round(s.total / 6e4)));
    const projectColors = computed(() => projectStats.value.map((s) => s.color));
    function getEntryDurationMs(entry) {
      if (!entry.startTime) return 0;
      const start = new Date(entry.startTime).getTime();
      const end = entry.endTime ? new Date(entry.endTime).getTime() : now.value;
      return end - start;
    }
    function formatDuration(ms) {
      const totalMinutes = Math.floor(ms / 6e4);
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      if (hours > 0) return `${hours}h ${minutes}m`;
      return `${minutes}m`;
    }
    function formatEntryDuration(entry) {
      return formatDuration(getEntryDurationMs(entry));
    }
    function formatTimeRange(entry) {
      const start = new Date(entry.startTime);
      const startStr = start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      if (!entry.endTime) return `${startStr} - em andamento`;
      const end = new Date(entry.endTime);
      const endStr = end.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      return `${startStr} - ${endStr}`;
    }
    function getProjectName(projectId) {
      if (!projectId) return "Sem projeto";
      if (typeof projectId === "object") return projectId.name || "Sem projeto";
      const project = allProjects.value.find((p) => p._id === projectId);
      return project ? project.name : "Sem projeto";
    }
    function getProjectColor(projectId) {
      if (!projectId) return "#6b7280";
      if (typeof projectId === "object") return projectId.color || "#02d35f";
      const project = allProjects.value.find((p) => p._id === projectId);
      return (project == null ? void 0 : project.color) || "#02d35f";
    }
    function getCardName(cardId) {
      if (!cardId) return "";
      if (typeof cardId === "object") return cardId.title || "";
      const card = allCards.value.find((c) => c._id === cardId);
      return (card == null ? void 0 : card.title) || "";
    }
    function closeEditModal() {
      showEditModal.value = false;
      selectedEntry.value = null;
    }
    function onEntrySaved() {
      closeEditModal();
      timeStore.fetchEntries();
    }
    function handleCreateTag(tag) {
      console.log("New tag created:", tag);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_CompactTimerInput = __nuxt_component_0$1;
      const _component_TimeGraphLast7Days = __nuxt_component_1;
      const _component_TimeGraphProjects = __nuxt_component_2;
      const _component_TimeEntryForm = __nuxt_component_0$3;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "time-page" }, _attrs))} data-v-78735d97><div class="time-container" data-v-78735d97><div class="time-main" data-v-78735d97>`);
      _push(ssrRenderComponent(_component_CompactTimerInput, { onCreateTag: handleCreateTag }, null, _parent));
      _push(`<div class="entries-section" data-v-78735d97><h3 class="section-title" data-v-78735d97><i class="pi pi-history" data-v-78735d97></i> Entradas Recentes </h3>`);
      if (unref(loading)) {
        _push(`<div class="loading-state" data-v-78735d97><span data-v-78735d97>Carregando entradas...</span></div>`);
      } else if (unref(groupedEntries).length === 0) {
        _push(`<div class="empty-state" data-v-78735d97><i class="pi pi-clock" data-v-78735d97></i><p data-v-78735d97>Nenhuma entrada de tempo registrada</p><small data-v-78735d97>Use o timer acima para comecar a rastrear seu tempo</small></div>`);
      } else {
        _push(`<div class="entries-list" data-v-78735d97><!--[-->`);
        ssrRenderList(unref(groupedEntries), (group) => {
          _push(`<div class="entry-group" data-v-78735d97><div class="group-header" data-v-78735d97><span class="group-date" data-v-78735d97>${ssrInterpolate(group.label)}</span><span class="group-total" data-v-78735d97>${ssrInterpolate(formatDuration(group.total))}</span></div><!--[-->`);
          ssrRenderList(group.entries, (entry) => {
            _push(`<div class="entry-item" data-v-78735d97><div class="entry-color" style="${ssrRenderStyle({ backgroundColor: getProjectColor(entry.projectId) })}" data-v-78735d97></div><div class="entry-content" data-v-78735d97><div class="entry-description" data-v-78735d97>${ssrInterpolate(entry.description || "Sem descricao")}</div><div class="entry-meta" data-v-78735d97><span class="entry-project" style="${ssrRenderStyle({ color: getProjectColor(entry.projectId) })}" data-v-78735d97>${ssrInterpolate(getProjectName(entry.projectId))}</span>`);
            if (entry.cardId) {
              _push(`<span class="entry-card" data-v-78735d97><i class="pi pi-check-square" data-v-78735d97></i> ${ssrInterpolate(getCardName(entry.cardId))}</span>`);
            } else {
              _push(`<!---->`);
            }
            if (entry.tags && entry.tags.length) {
              _push(`<span class="entry-tags" data-v-78735d97><!--[-->`);
              ssrRenderList(entry.tags, (tag) => {
                _push(`<span class="tag" data-v-78735d97>#${ssrInterpolate(tag)}</span>`);
              });
              _push(`<!--]--></span>`);
            } else {
              _push(`<!---->`);
            }
            _push(`</div></div><div class="entry-time-info" data-v-78735d97><div class="entry-times" data-v-78735d97>${ssrInterpolate(formatTimeRange(entry))}</div><div class="entry-duration" data-v-78735d97>${ssrInterpolate(formatEntryDuration(entry))}</div></div><div class="entry-actions-row" data-v-78735d97><button class="play-btn" title="Iniciar novamente" data-v-78735d97><i class="pi pi-play" data-v-78735d97></i></button><button class="delete-btn" data-v-78735d97><i class="pi pi-trash" data-v-78735d97></i></button></div></div>`);
          });
          _push(`<!--]--></div>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`</div></div><div class="time-sidebar" data-v-78735d97><div class="stats-section" data-v-78735d97><div class="stat-card" data-v-78735d97><span class="stat-label" data-v-78735d97>Hoje</span><span class="stat-value" data-v-78735d97>${ssrInterpolate(formatDuration(unref(todayTotal)))}</span></div><div class="stat-card" data-v-78735d97><span class="stat-label" data-v-78735d97>Esta semana</span><span class="stat-value" data-v-78735d97>${ssrInterpolate(formatDuration(unref(weekTotal)))}</span></div><div class="stat-card" data-v-78735d97><span class="stat-label" data-v-78735d97>Este mes</span><span class="stat-value" data-v-78735d97>${ssrInterpolate(formatDuration(unref(monthTotal)))}</span></div></div><div class="chart-section" data-v-78735d97>`);
      _push(ssrRenderComponent(_component_TimeGraphLast7Days, {
        entries: unref(entries),
        title: "Ultimos 7 dias"
      }, null, _parent));
      _push(`</div><div class="chart-section" data-v-78735d97>`);
      _push(ssrRenderComponent(_component_TimeGraphProjects, {
        labels: unref(projectLabels),
        values: unref(projectValues),
        colors: unref(projectColors),
        title: "Por projeto (este mes)",
        "max-bars": 5
      }, null, _parent));
      _push(`</div></div></div>`);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showEditModal)) {
          _push2(`<div class="modal-overlay" data-v-78735d97><div class="modal-content" data-v-78735d97><button class="modal-close" data-v-78735d97><i class="pi pi-times" data-v-78735d97></i></button>`);
          _push2(ssrRenderComponent(_component_TimeEntryForm, {
            entry: unref(selectedEntry),
            onSaved: onEntrySaved,
            onClose: closeEditModal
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/time/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-78735d97"]]);

export { index as default };
//# sourceMappingURL=index-SgogWuXF.mjs.map
