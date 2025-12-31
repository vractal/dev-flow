import { ref, computed, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderAttr, ssrRenderList, ssrRenderStyle, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { d as defineStore, _ as _export_sfc } from './server.mjs';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';

const useTimeStore = defineStore("time", {
  state: () => ({
    entries: [],
    activeEntry: null,
    projects: [],
    cards: [],
    loadingProjects: false,
    loadingCards: false,
    elapsedSeconds: 0
  }),
  getters: {
    allEntries: (state) => state.entries,
    isTracking: (state) => !!(state.activeEntry && !state.activeEntry.endTime),
    projectsList: (state) => state.projects,
    cardsList: (state) => state.cards,
    // Computed elapsed time from active entry
    elapsedTime: (state) => {
      var _a;
      if (!((_a = state.activeEntry) == null ? void 0 : _a.startTime)) return 0;
      const start = new Date(state.activeEntry.startTime).getTime();
      const now = Date.now();
      return Math.floor((now - start) / 1e3);
    },
    // Get entries filtered by card
    getEntriesByCardId: (state) => {
      return (cardId) => state.entries.filter((e) => {
        var _a;
        const entryCardId = ((_a = e.cardId) == null ? void 0 : _a._id) || e.cardId;
        return entryCardId === cardId;
      });
    }
  },
  actions: {
    // Fetch entries with optional filters
    async fetchEntries(params) {
      try {
        const queryParams = new URLSearchParams();
        if (params == null ? void 0 : params.start) queryParams.append("start", params.start);
        if (params == null ? void 0 : params.end) queryParams.append("end", params.end);
        if (params == null ? void 0 : params.userId) queryParams.append("userId", params.userId);
        const queryString = queryParams.toString();
        const url = queryString ? `/api/time-entries?${queryString}` : "/api/time-entries";
        const entries = await $fetch(url);
        this.entries = entries.map((e) => {
          var _a, _b, _c;
          return {
            ...e,
            cardId: ((_a = e.cardId) == null ? void 0 : _a._id) ? e.cardId : e.cardId || null,
            projectId: ((_b = e.projectId) == null ? void 0 : _b._id) ? e.projectId : e.projectId || null,
            userId: ((_c = e.userId) == null ? void 0 : _c._id) ? e.userId : e.userId
          };
        });
        const active = this.entries.find((e) => !e.endTime);
        if (active) {
          this.activeEntry = active;
        }
      } catch (error) {
        console.error("Error fetching entries:", error);
        throw error;
      }
    },
    // Fetch projects for dropdowns
    async fetchProjects(organizationId) {
      this.loadingProjects = true;
      try {
        const url = organizationId ? `/api/projects?organizationId=${organizationId}` : "/api/projects";
        this.projects = await $fetch(url);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        this.loadingProjects = false;
      }
    },
    // Fetch cards for dropdowns
    async fetchCards(organizationId) {
      this.loadingCards = true;
      try {
        const url = organizationId ? `/api/cards?organizationId=${organizationId}` : "/api/cards";
        this.cards = await $fetch(url);
      } catch (error) {
        console.error("Error fetching cards:", error);
      } finally {
        this.loadingCards = false;
      }
    },
    // Start tracking a new entry
    async startTracking(entry) {
      try {
        const payload = {
          startTime: (/* @__PURE__ */ new Date()).toISOString(),
          endTime: null,
          description: entry.description || "",
          cardId: entry.cardId || null,
          projectId: entry.projectId || null,
          tags: entry.tags || [],
          userId: entry.userId
        };
        const created = await $fetch("/api/time-entries", {
          method: "POST",
          body: payload
        });
        this.entries.unshift(created);
        this.activeEntry = created;
      } catch (error) {
        console.error("Error starting tracking:", error);
        throw error;
      }
    },
    // Stop the active tracking
    async stopTracking() {
      if (!this.activeEntry) return;
      try {
        const updated = await $fetch(`/api/time-entries/${this.activeEntry._id}`, {
          method: "PUT",
          body: { endTime: (/* @__PURE__ */ new Date()).toISOString() }
        });
        const index = this.entries.findIndex((e) => e._id === updated._id);
        if (index !== -1) {
          this.entries[index] = updated;
        }
        this.activeEntry = null;
      } catch (error) {
        console.error("Error stopping tracking:", error);
        throw error;
      }
    },
    // Update an existing entry
    async updateEntry(entry) {
      var _a;
      try {
        const updated = await $fetch(`/api/time-entries/${entry._id}`, {
          method: "PUT",
          body: entry
        });
        const index = this.entries.findIndex((e) => e._id === updated._id);
        if (index !== -1) {
          this.entries[index] = updated;
        }
        if (((_a = this.activeEntry) == null ? void 0 : _a._id) === updated._id) {
          if (updated.endTime) {
            this.activeEntry = null;
          } else {
            this.activeEntry = updated;
          }
        }
        return updated;
      } catch (error) {
        console.error("Error updating entry:", error);
        throw error;
      }
    },
    // Delete an entry
    async deleteEntry(id) {
      var _a;
      try {
        await $fetch(`/api/time-entries/${id}`, { method: "DELETE" });
        this.entries = this.entries.filter((e) => e._id !== id);
        if (((_a = this.activeEntry) == null ? void 0 : _a._id) === id) {
          this.activeEntry = null;
        }
      } catch (error) {
        console.error("Error deleting entry:", error);
        throw error;
      }
    },
    // Fetch entries by card ID
    async fetchEntriesByCard(cardId) {
      try {
        const entries = await $fetch(`/api/time-entries?cardId=${cardId}`);
        return entries;
      } catch (error) {
        console.error("Error fetching entries by card:", error);
        return [];
      }
    },
    // Create a manual entry (with both start and end time)
    async createEntry(entry) {
      try {
        const created = await $fetch("/api/time-entries", {
          method: "POST",
          body: entry
        });
        this.entries.unshift(created);
        return created;
      } catch (error) {
        console.error("Error creating entry:", error);
        throw error;
      }
    },
    // Update elapsed seconds (called by interval)
    setElapsedSeconds(seconds) {
      this.elapsedSeconds = seconds;
    }
  }
});
const _sfc_main = {
  __name: "TimeEntryForm",
  __ssrInlineRender: true,
  props: {
    entry: { type: Object, default: null }
  },
  emits: ["saved", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    useAuth();
    useTimeStore();
    const mainStore = useMainStore();
    const form = ref({
      description: "",
      startTime: "",
      endTime: "",
      projectId: "",
      cardId: "",
      userId: "",
      _id: null
    });
    const dateValue = ref("");
    const startTimeValue = ref("");
    const endTimeValue = ref("");
    const projectSearch = ref("");
    const cardSearch = ref("");
    const tagInput = ref("");
    const tagsArray = ref([]);
    const showProjectDropdown = ref(false);
    const showCardDropdown = ref(false);
    const isEdit = computed(() => !!props.entry);
    const projectsList = computed(() => mainStore.projects || []);
    const cardsList = computed(() => {
      if (!form.value.projectId) return [];
      return mainStore.cardsByProject(form.value.projectId);
    });
    const filteredProjects = computed(() => {
      const q = projectSearch.value.toLowerCase();
      return projectsList.value.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8);
    });
    const filteredCards = computed(() => {
      const q = cardSearch.value.toLowerCase();
      return cardsList.value.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 8);
    });
    const isValid = computed(() => dateValue.value && startTimeValue.value);
    const formattedDuration = computed(() => {
      if (!startTimeValue.value || !endTimeValue.value) return "0h 0m";
      const [sh, sm] = startTimeValue.value.split(":").map(Number);
      const [eh, em] = endTimeValue.value.split(":").map(Number);
      let mins = eh * 60 + em - (sh * 60 + sm);
      if (mins < 0) mins += 24 * 60;
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return `${h}h ${m}m`;
    });
    watch(() => props.entry, (val) => {
      var _a, _b, _c;
      if (val) {
        form.value = {
          description: val.description || "",
          projectId: ((_a = val.projectId) == null ? void 0 : _a._id) || val.projectId || "",
          cardId: ((_b = val.cardId) == null ? void 0 : _b._id) || val.cardId || "",
          userId: ((_c = val.userId) == null ? void 0 : _c._id) || val.userId || "",
          _id: val._id || null
        };
        tagsArray.value = val.tags ? [...val.tags] : [];
        if (val.startTime) {
          const start = new Date(val.startTime);
          dateValue.value = start.toISOString().split("T")[0];
          startTimeValue.value = start.toTimeString().slice(0, 5);
        }
        if (val.endTime) {
          const end = new Date(val.endTime);
          endTimeValue.value = end.toTimeString().slice(0, 5);
        }
        const proj = projectsList.value.find((p) => p._id === form.value.projectId);
        if (proj) projectSearch.value = proj.name;
        const card = cardsList.value.find((c) => c._id === form.value.cardId);
        if (card) cardSearch.value = card.title;
      }
    }, { immediate: true });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "entry-form" }, _attrs))} data-v-7d9dd47f><div class="form-header" data-v-7d9dd47f><div class="duration-display" data-v-7d9dd47f><span class="duration-value" data-v-7d9dd47f>${ssrInterpolate(unref(formattedDuration))}</span><span class="duration-label" data-v-7d9dd47f>duracao</span></div></div><div class="field" data-v-7d9dd47f><input${ssrRenderAttr("value", unref(form).description)} type="text" class="description-input" placeholder="O que voce fez?" autofocus data-v-7d9dd47f></div><div class="time-row" data-v-7d9dd47f><div class="time-field" data-v-7d9dd47f><label data-v-7d9dd47f>Data</label><input${ssrRenderAttr("value", unref(dateValue))} type="date" data-v-7d9dd47f></div><div class="time-field" data-v-7d9dd47f><label data-v-7d9dd47f>Inicio</label><input${ssrRenderAttr("value", unref(startTimeValue))} type="time" data-v-7d9dd47f></div><div class="time-field" data-v-7d9dd47f><label data-v-7d9dd47f>Fim</label><input${ssrRenderAttr("value", unref(endTimeValue))} type="time" data-v-7d9dd47f></div></div><div class="field" data-v-7d9dd47f><label class="field-label" data-v-7d9dd47f><span class="label-prefix" data-v-7d9dd47f>@</span> Projeto </label><div class="select-container" data-v-7d9dd47f><input${ssrRenderAttr("value", unref(projectSearch))} type="text" class="select-input" placeholder="Selecionar projeto..." data-v-7d9dd47f>`);
      if (unref(form).projectId) {
        _push(`<button class="clear-btn" type="button" data-v-7d9dd47f><i class="pi pi-times" data-v-7d9dd47f></i></button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showProjectDropdown) && unref(filteredProjects).length) {
        _push(`<div class="dropdown" data-v-7d9dd47f><!--[-->`);
        ssrRenderList(unref(filteredProjects), (project) => {
          _push(`<button class="dropdown-item" data-v-7d9dd47f><span class="project-dot" style="${ssrRenderStyle({ background: project.color || "#02d35f" })}" data-v-7d9dd47f></span> ${ssrInterpolate(project.name)}</button>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="field" data-v-7d9dd47f><label class="field-label" data-v-7d9dd47f><span class="label-prefix card" data-v-7d9dd47f>!</span> Card </label><div class="select-container" data-v-7d9dd47f><input${ssrRenderAttr("value", unref(cardSearch))} type="text" class="select-input"${ssrRenderAttr("placeholder", unref(form).projectId ? "Vincular card..." : "Selecione um projeto primeiro")}${ssrIncludeBooleanAttr(!unref(form).projectId) ? " disabled" : ""} data-v-7d9dd47f>`);
      if (unref(form).cardId) {
        _push(`<button class="clear-btn" type="button" data-v-7d9dd47f><i class="pi pi-times" data-v-7d9dd47f></i></button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showCardDropdown) && unref(filteredCards).length) {
        _push(`<div class="dropdown" data-v-7d9dd47f><!--[-->`);
        ssrRenderList(unref(filteredCards), (card) => {
          _push(`<button class="dropdown-item" data-v-7d9dd47f>${ssrInterpolate(card.title)}</button>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="field" data-v-7d9dd47f><label class="field-label" data-v-7d9dd47f><span class="label-prefix tag" data-v-7d9dd47f>#</span> Tags </label><div class="tags-container" data-v-7d9dd47f><!--[-->`);
      ssrRenderList(unref(tagsArray), (tag, i) => {
        _push(`<span class="tag-chip" data-v-7d9dd47f>${ssrInterpolate(tag)} <button type="button" data-v-7d9dd47f><i class="pi pi-times" data-v-7d9dd47f></i></button></span>`);
      });
      _push(`<!--]--><input${ssrRenderAttr("value", unref(tagInput))} type="text" class="tag-input" placeholder="Adicionar tag..." data-v-7d9dd47f></div></div><div class="form-actions" data-v-7d9dd47f>`);
      if (unref(isEdit)) {
        _push(`<button type="button" class="btn-delete" data-v-7d9dd47f><i class="pi pi-trash" data-v-7d9dd47f></i> Excluir </button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button type="button" class="btn-save"${ssrIncludeBooleanAttr(!unref(isValid)) ? " disabled" : ""} data-v-7d9dd47f><i class="pi pi-check" data-v-7d9dd47f></i> Salvar </button></div></div>`);
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/TimeEntryForm.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7d9dd47f"]]);

export { __nuxt_component_0 as _, useTimeStore as u };
//# sourceMappingURL=TimeEntryForm-Bd1tW5qp.mjs.map
