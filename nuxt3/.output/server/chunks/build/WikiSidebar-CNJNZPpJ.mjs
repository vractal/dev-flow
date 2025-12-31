import { _ as __nuxt_component_0$2 } from './nuxt-link-DTbue_i1.mjs';
import script$3 from './index-DCLLyUua.mjs';
import { defineComponent, ref, computed, watch, mergeProps, unref, isRef, withCtx, createVNode, withKeys, createBlock, createCommentVNode, toDisplayString, openBlock, withModifiers, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderList, ssrRenderComponent, ssrRenderClass, ssrInterpolate, ssrRenderStyle } from 'vue/server-renderer';
import { d as defineStore, _ as _export_sfc, u as useRouter } from './server.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import script$2 from './index-B1NugN7B.mjs';
import script$1 from './index-CaKEmZLn.mjs';
import script from './index-CaOu3IK5.mjs';
import { u as useMainStore } from './main-CDHG_wLA.mjs';

const useWikiStore = defineStore("wiki", {
  state: () => ({
    folders: [],
    notes: [],
    expandedFolders: /* @__PURE__ */ new Set(),
    selectedItem: null,
    loading: false,
    homeNoteId: null,
    visitedThisSession: false
  }),
  getters: {
    rootFolders: (state) => {
      return state.folders.filter((f) => !f.parent).sort((a, b) => a.order - b.order);
    },
    rootNotes: (state) => {
      return state.notes.filter((n) => !n.folder);
    },
    getFolderChildren: (state) => {
      return (folderId) => {
        return state.folders.filter((f) => f.parent === folderId).sort((a, b) => a.order - b.order);
      };
    },
    getFolderNotes: (state) => {
      return (folderId) => {
        return state.notes.filter((n) => n.folder === folderId);
      };
    },
    getFolder: (state) => {
      return (id) => {
        return state.folders.find((f) => f.id === id);
      };
    },
    getNote: (state) => {
      return (id) => {
        return state.notes.find((n) => n.id === id);
      };
    },
    folderPath: (state) => {
      return (folderId) => {
        const path = [];
        let currentId = folderId;
        while (currentId) {
          const folder = state.folders.find((f) => f.id === currentId);
          if (folder) {
            path.unshift(folder);
            currentId = folder.parent;
          } else {
            break;
          }
        }
        return path;
      };
    }
  },
  actions: {
    async loadFolders(organizationId) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch("/api/folders", {
          headers: getAuthHeader(),
          params: { organization: organizationId }
        });
        this.folders = response;
      } catch (error) {
        console.error("Error loading folders:", error);
      }
    },
    async loadNotes(organizationId) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch("/api/notes", {
          headers: getAuthHeader(),
          params: { organization: organizationId }
        });
        this.notes = response;
      } catch (error) {
        console.error("Error loading notes:", error);
      }
    },
    async loadAll(organizationId) {
      this.loading = true;
      await Promise.all([
        this.loadFolders(organizationId),
        this.loadNotes(organizationId)
      ]);
      this.loading = false;
    },
    async createFolder(data) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch("/api/folders", {
          method: "POST",
          headers: getAuthHeader(),
          body: data
        });
        this.folders.push(response);
        return response;
      } catch (error) {
        console.error("Error creating folder:", error);
        throw error;
      }
    },
    async updateFolder(id, data) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch(`/api/folders/${id}`, {
          method: "PUT",
          headers: getAuthHeader(),
          body: data
        });
        const index = this.folders.findIndex((f) => f.id === id);
        if (index !== -1) {
          this.folders[index] = response;
        }
        return response;
      } catch (error) {
        console.error("Error updating folder:", error);
        throw error;
      }
    },
    async deleteFolder(id) {
      var _a, _b;
      const { getAuthHeader } = useAuth();
      try {
        await $fetch(`/api/folders/${id}`, {
          method: "DELETE",
          headers: getAuthHeader()
        });
        this.folders = this.folders.filter((f) => f.id !== id);
        const orgId = ((_a = this.folders[0]) == null ? void 0 : _a.organization) || ((_b = this.notes[0]) == null ? void 0 : _b.organization);
        if (orgId) {
          await this.loadNotes(orgId);
        }
      } catch (error) {
        console.error("Error deleting folder:", error);
        throw error;
      }
    },
    async createNote(data) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch("/api/notes", {
          method: "POST",
          headers: getAuthHeader(),
          body: data
        });
        this.notes.push(response);
        return response;
      } catch (error) {
        console.error("Error creating note:", error);
        throw error;
      }
    },
    async updateNote(id, data) {
      const { getAuthHeader } = useAuth();
      try {
        const response = await $fetch(`/api/notes/${id}`, {
          method: "PUT",
          headers: getAuthHeader(),
          body: data
        });
        const index = this.notes.findIndex((n) => n.id === id);
        if (index !== -1) {
          this.notes[index] = response;
        }
        return response;
      } catch (error) {
        console.error("Error updating note:", error);
        throw error;
      }
    },
    async deleteNote(id) {
      const { getAuthHeader } = useAuth();
      try {
        await $fetch(`/api/notes/${id}`, {
          method: "DELETE",
          headers: getAuthHeader()
        });
        this.notes = this.notes.filter((n) => n.id !== id);
      } catch (error) {
        console.error("Error deleting note:", error);
        throw error;
      }
    },
    toggleFolder(id) {
      if (this.expandedFolders.has(id)) {
        this.expandedFolders.delete(id);
      } else {
        this.expandedFolders.add(id);
      }
    },
    expandToNote(noteId) {
      const note = this.notes.find((n) => n.id === noteId);
      if (note == null ? void 0 : note.folder) {
        let currentId = note.folder;
        while (currentId) {
          this.expandedFolders.add(currentId);
          const folder = this.folders.find((f) => f.id === currentId);
          currentId = (folder == null ? void 0 : folder.parent) || null;
        }
      }
    },
    selectItem(type, id) {
      this.selectedItem = { type, id };
    },
    clearSelection() {
      this.selectedItem = null;
    },
    setHomeNote(noteId) {
      var _a;
      this.homeNoteId = noteId;
      (_a = this.notes.find((n) => n.id === noteId)) == null ? void 0 : _a.organization;
    },
    clearHomeNote() {
      if (this.homeNoteId && false) ;
      this.homeNoteId = null;
    },
    loadHomeNote(organizationId) {
    },
    markVisited() {
      this.visitedThisSession = true;
    },
    getHomeNoteId(organizationId) {
      return null;
    }
  }
});
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "NoteTreeItem",
  __ssrInlineRender: true,
  props: {
    note: {}
  },
  setup(__props) {
    const props = __props;
    const wikiStore = useWikiStore();
    const contextMenu = ref();
    const isSelected = computed(
      () => {
        var _a, _b;
        return ((_a = wikiStore.selectedItem) == null ? void 0 : _a.type) === "note" && ((_b = wikiStore.selectedItem) == null ? void 0 : _b.id) === props.note.id;
      }
    );
    const isHome = computed(() => wikiStore.homeNoteId === props.note.id);
    const noteIcon = computed(() => {
      if (props.note.icon) return props.note.icon;
      return props.note.type === "page" ? "pi pi-file" : "pi pi-file-edit";
    });
    const menuItems = computed(() => [
      {
        label: isHome.value ? "Remove as home" : "Set as home",
        icon: "pi pi-home",
        command: () => {
          if (isHome.value) {
            wikiStore.clearHomeNote();
          } else {
            wikiStore.setHomeNote(props.note.id);
          }
        }
      },
      { separator: true },
      {
        label: "Rename",
        icon: "pi pi-pencil",
        command: () => {
        }
      },
      {
        label: "Delete",
        icon: "pi pi-trash",
        class: "text-danger",
        command: async () => {
          if (confirm("Are you sure you want to delete this note?")) {
            await wikiStore.deleteNote(props.note.id);
          }
        }
      }
    ]);
    function handleClick() {
      wikiStore.selectItem("note", props.note.id);
    }
    function openContextMenu(event) {
      var _a;
      (_a = contextMenu.value) == null ? void 0 : _a.toggle(event);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$2;
      const _component_Menu = script$3;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "tree-item" }, _attrs))} data-v-418cdc8a>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: `/wiki/${__props.note.id}`,
        class: ["tree-row", { selected: unref(isSelected), "is-home": unref(isHome) }],
        onClick: handleClick,
        onContextmenu: openContextMenu
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span class="expand-spacer" data-v-418cdc8a${_scopeId}></span><i class="${ssrRenderClass(["item-icon", unref(noteIcon)])}" data-v-418cdc8a${_scopeId}></i><span class="item-name" data-v-418cdc8a${_scopeId}>${ssrInterpolate(__props.note.title || "Untitled")}</span>`);
            if (unref(isHome)) {
              _push2(`<i class="pi pi-home home-badge" title="Home page" data-v-418cdc8a${_scopeId}></i>`);
            } else {
              _push2(`<!---->`);
            }
            if (__props.note.type === "page") {
              _push2(`<span class="note-type-badge" data-v-418cdc8a${_scopeId}><i class="pi pi-th-large" data-v-418cdc8a${_scopeId}></i></span>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`<div class="item-actions" data-v-418cdc8a${_scopeId}><button class="action-btn" title="More" data-v-418cdc8a${_scopeId}><i class="pi pi-ellipsis-h" data-v-418cdc8a${_scopeId}></i></button></div>`);
          } else {
            return [
              createVNode("span", { class: "expand-spacer" }),
              createVNode("i", {
                class: ["item-icon", unref(noteIcon)]
              }, null, 2),
              createVNode("span", { class: "item-name" }, toDisplayString(__props.note.title || "Untitled"), 1),
              unref(isHome) ? (openBlock(), createBlock("i", {
                key: 0,
                class: "pi pi-home home-badge",
                title: "Home page"
              })) : createCommentVNode("", true),
              __props.note.type === "page" ? (openBlock(), createBlock("span", {
                key: 1,
                class: "note-type-badge"
              }, [
                createVNode("i", { class: "pi pi-th-large" })
              ])) : createCommentVNode("", true),
              createVNode("div", { class: "item-actions" }, [
                createVNode("button", {
                  class: "action-btn",
                  title: "More",
                  onClick: withModifiers(openContextMenu, ["stop", "prevent"])
                }, [
                  createVNode("i", { class: "pi pi-ellipsis-h" })
                ])
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_Menu, {
        ref_key: "contextMenu",
        ref: contextMenu,
        model: unref(menuItems),
        popup: true
      }, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/wiki/NoteTreeItem.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const __nuxt_component_0$1 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-418cdc8a"]]);
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "FolderTreeItem",
  __ssrInlineRender: true,
  props: {
    folder: {}
  },
  emits: ["create-note", "create-folder"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    useRouter();
    const wikiStore = useWikiStore();
    const editing = ref(false);
    const editName = ref("");
    ref();
    const isExpanded = computed(() => wikiStore.expandedFolders.has(props.folder.id));
    const isSelected = computed(
      () => {
        var _a, _b;
        return ((_a = wikiStore.selectedItem) == null ? void 0 : _a.type) === "folder" && ((_b = wikiStore.selectedItem) == null ? void 0 : _b.id) === props.folder.id;
      }
    );
    const childFolders = computed(() => wikiStore.getFolderChildren(props.folder.id));
    const folderNotes = computed(() => wikiStore.getFolderNotes(props.folder.id));
    const hasChildren = computed(() => childFolders.value.length > 0 || folderNotes.value.length > 0);
    const iconStyle = computed(() => {
      if (props.folder.color) {
        return { color: props.folder.color };
      }
      return {};
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_FolderTreeItem = __nuxt_component_1;
      const _component_NoteTreeItem = __nuxt_component_0$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "tree-item" }, _attrs))} data-v-cc0cc48b><div class="${ssrRenderClass(["tree-row", { selected: unref(isSelected), "is-folder": true }])}" data-v-cc0cc48b><button class="${ssrRenderClass([{ expanded: unref(isExpanded), hidden: !unref(hasChildren) }, "expand-btn"])}" data-v-cc0cc48b><i class="pi pi-chevron-right" data-v-cc0cc48b></i></button><i class="${ssrRenderClass(["item-icon", __props.folder.icon || "pi pi-folder"])}" style="${ssrRenderStyle(unref(iconStyle))}" data-v-cc0cc48b></i>`);
      if (!unref(editing)) {
        _push(`<span class="item-name" data-v-cc0cc48b>${ssrInterpolate(__props.folder.name)}</span>`);
      } else {
        _push(`<input${ssrRenderAttr("value", unref(editName))} class="name-input" data-v-cc0cc48b>`);
      }
      _push(`<div class="item-actions" data-v-cc0cc48b><button class="action-btn" title="New note" data-v-cc0cc48b><i class="pi pi-file-plus" data-v-cc0cc48b></i></button><button class="action-btn" title="New folder" data-v-cc0cc48b><i class="pi pi-folder-plus" data-v-cc0cc48b></i></button><button class="action-btn" title="More" data-v-cc0cc48b><i class="pi pi-ellipsis-h" data-v-cc0cc48b></i></button></div></div>`);
      if (unref(isExpanded)) {
        _push(`<div class="tree-children" data-v-cc0cc48b><!--[-->`);
        ssrRenderList(unref(childFolders), (child) => {
          _push(ssrRenderComponent(_component_FolderTreeItem, {
            key: child.id,
            folder: child,
            onCreateNote: ($event) => _ctx.$emit("create-note", $event),
            onCreateFolder: ($event) => _ctx.$emit("create-folder", $event)
          }, null, _parent));
        });
        _push(`<!--]--><!--[-->`);
        ssrRenderList(unref(folderNotes), (note) => {
          _push(ssrRenderComponent(_component_NoteTreeItem, {
            key: note.id,
            note
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/wiki/FolderTreeItem.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-cc0cc48b"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "WikiSidebar",
  __ssrInlineRender: true,
  emits: ["create-note"],
  setup(__props, { emit: __emit }) {
    const wikiStore = useWikiStore();
    const mainStore = useMainStore();
    const router = useRouter();
    const searchQuery = ref("");
    const showNewFolderDialog = ref(false);
    const newFolderName = ref("");
    const newFolderParent = ref(null);
    const loading = computed(() => wikiStore.loading);
    const rootFolders = computed(() => wikiStore.rootFolders);
    const rootNotes = computed(() => wikiStore.rootNotes);
    const filteredNotes = computed(() => {
      if (!searchQuery.value) return [];
      const query = searchQuery.value.toLowerCase();
      return wikiStore.notes.filter(
        (note) => {
          var _a;
          return note.title.toLowerCase().includes(query) || ((_a = note.content) == null ? void 0 : _a.toLowerCase().includes(query));
        }
      );
    });
    const activeOrgId = computed(() => {
      var _a;
      return (_a = mainStore.organization) == null ? void 0 : _a._id;
    });
    watch(activeOrgId, async (orgId) => {
      if (orgId) {
        await wikiStore.loadAll(orgId);
        wikiStore.loadHomeNote(orgId);
      }
    }, { immediate: true });
    async function handleCreateNote(folderId) {
      if (!activeOrgId.value) return;
      try {
        const note = await wikiStore.createNote({
          organization: activeOrgId.value,
          folder: folderId,
          title: "",
          type: "markdown",
          content: ""
        });
        router.push(`/wiki/${note.id}`);
      } catch (error) {
        console.error("Failed to create note:", error);
      }
    }
    function handleCreateFolder(parentId) {
      newFolderParent.value = parentId;
      newFolderName.value = "";
      showNewFolderDialog.value = true;
    }
    async function confirmCreateFolder() {
      if (!newFolderName.value.trim() || !activeOrgId.value) return;
      try {
        await wikiStore.createFolder({
          organization: activeOrgId.value,
          parent: newFolderParent.value,
          name: newFolderName.value.trim(),
          order: 0
        });
        showNewFolderDialog.value = false;
      } catch (error) {
        console.error("Failed to create folder:", error);
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NoteTreeItem = __nuxt_component_0$1;
      const _component_FolderTreeItem = __nuxt_component_1;
      const _component_Dialog = script;
      const _component_InputText = script$1;
      const _component_Button = script$2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "wiki-sidebar" }, _attrs))} data-v-efd6c375><div class="sidebar-header" data-v-efd6c375><h3 class="sidebar-title" data-v-efd6c375>Wiki</h3><div class="header-actions" data-v-efd6c375><button class="header-btn" title="New note" data-v-efd6c375><i class="pi pi-file-plus" data-v-efd6c375></i></button><button class="header-btn" title="New folder" data-v-efd6c375><i class="pi pi-folder-plus" data-v-efd6c375></i></button></div></div><div class="sidebar-search" data-v-efd6c375><i class="pi pi-search search-icon" data-v-efd6c375></i><input${ssrRenderAttr("value", unref(searchQuery))} type="text" placeholder="Search..." class="search-input" data-v-efd6c375></div><div class="sidebar-content" data-v-efd6c375>`);
      if (unref(loading)) {
        _push(`<div class="loading-state" data-v-efd6c375><i class="pi pi-spin pi-spinner" data-v-efd6c375></i></div>`);
      } else if (unref(searchQuery)) {
        _push(`<div class="search-results" data-v-efd6c375><!--[-->`);
        ssrRenderList(unref(filteredNotes), (note) => {
          _push(ssrRenderComponent(_component_NoteTreeItem, {
            key: note.id,
            note
          }, null, _parent));
        });
        _push(`<!--]-->`);
        if (!unref(filteredNotes).length) {
          _push(`<div class="empty-state" data-v-efd6c375> No results found </div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!--[--><div class="tree-container" data-v-efd6c375><!--[-->`);
        ssrRenderList(unref(rootFolders), (folder) => {
          _push(ssrRenderComponent(_component_FolderTreeItem, {
            key: folder.id,
            folder,
            onCreateNote: handleCreateNote,
            onCreateFolder: handleCreateFolder
          }, null, _parent));
        });
        _push(`<!--]--><!--[-->`);
        ssrRenderList(unref(rootNotes), (note) => {
          _push(ssrRenderComponent(_component_NoteTreeItem, {
            key: note.id,
            note
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
        if (!unref(rootFolders).length && !unref(rootNotes).length) {
          _push(`<div class="empty-state" data-v-efd6c375><i class="pi pi-inbox empty-icon" data-v-efd6c375></i><p data-v-efd6c375>No notes yet</p><p class="empty-hint" data-v-efd6c375>Create a note or folder to get started</p></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--]-->`);
      }
      _push(`</div>`);
      _push(ssrRenderComponent(_component_Dialog, {
        visible: unref(showNewFolderDialog),
        "onUpdate:visible": ($event) => isRef(showNewFolderDialog) ? showNewFolderDialog.value = $event : null,
        modal: "",
        header: "New Folder",
        style: { width: "400px" },
        class: "dark-dialog"
      }, {
        footer: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent(_component_Button, {
              label: "Cancel",
              text: "",
              onClick: ($event) => showNewFolderDialog.value = false
            }, null, _parent2, _scopeId));
            _push2(ssrRenderComponent(_component_Button, {
              label: "Create",
              disabled: !unref(newFolderName).trim(),
              onClick: confirmCreateFolder
            }, null, _parent2, _scopeId));
          } else {
            return [
              createVNode(_component_Button, {
                label: "Cancel",
                text: "",
                onClick: ($event) => showNewFolderDialog.value = false
              }, null, 8, ["onClick"]),
              createVNode(_component_Button, {
                label: "Create",
                disabled: !unref(newFolderName).trim(),
                onClick: confirmCreateFolder
              }, null, 8, ["disabled"])
            ];
          }
        }),
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="dialog-content" data-v-efd6c375${_scopeId}><label class="form-label" data-v-efd6c375${_scopeId}>Folder name</label>`);
            _push2(ssrRenderComponent(_component_InputText, {
              modelValue: unref(newFolderName),
              "onUpdate:modelValue": ($event) => isRef(newFolderName) ? newFolderName.value = $event : null,
              class: "w-full",
              placeholder: "Enter folder name...",
              autofocus: "",
              onKeydown: confirmCreateFolder
            }, null, _parent2, _scopeId));
            _push2(`</div>`);
          } else {
            return [
              createVNode("div", { class: "dialog-content" }, [
                createVNode("label", { class: "form-label" }, "Folder name"),
                createVNode(_component_InputText, {
                  modelValue: unref(newFolderName),
                  "onUpdate:modelValue": ($event) => isRef(newFolderName) ? newFolderName.value = $event : null,
                  class: "w-full",
                  placeholder: "Enter folder name...",
                  autofocus: "",
                  onKeydown: withKeys(confirmCreateFolder, ["enter"])
                }, null, 8, ["modelValue", "onUpdate:modelValue"])
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/wiki/WikiSidebar.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-efd6c375"]]);

export { __nuxt_component_0 as _, useWikiStore as u };
//# sourceMappingURL=WikiSidebar-CNJNZPpJ.mjs.map
