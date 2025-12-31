import { u as useWikiStore, _ as __nuxt_component_0 } from './WikiSidebar-CNJNZPpJ.mjs';
import { _ as __nuxt_component_0$1 } from './nuxt-link-DTbue_i1.mjs';
import { defineComponent, ref, computed, watch, mergeProps, unref, withCtx, createVNode, isRef, createTextVNode, resolveDynamicComponent, nextTick, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderList, ssrInterpolate, ssrRenderClass, ssrRenderAttr, ssrRenderVNode, ssrRenderTeleport, ssrRenderStyle } from 'vue/server-renderer';
import { _ as _export_sfc, e as useRoute, u as useRouter } from './server.mjs';
import script$1 from './index-CaOu3IK5.mjs';
import script from './index-B1NugN7B.mjs';
import { u as useMainStore } from './main-CDHG_wLA.mjs';
import { marked } from 'marked';
import { useDebounceFn } from '@vueuse/core';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';
import './index-DCLLyUua.mjs';
import '@primeuix/utils';
import '@primeuix/utils/dom';
import '@primeuix/utils/zindex';
import './index-1v7fOn3J.mjs';
import '@primeuix/utils/object';
import './index-rAVNvoJo.mjs';
import '@primeuix/utils/eventbus';
import './index-D21vFaAL.mjs';
import './index-DI7ROuCk.mjs';
import '@primeuix/styled';
import '@primeuix/styles/menu';
import './index-BVmCEVFM.mjs';
import './index-DA3RQQMs.mjs';
import '@primeuix/utils/uuid';
import '@primeuix/styles/ripple';
import './index-CaKEmZLn.mjs';
import './index-xRlVhXwl.mjs';
import './index-BDpKneMc.mjs';
import '@primeuix/styles/inputtext';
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
import 'node:url';
import 'vue-router';
import '@primeuix/styles/base';
import './index-tNm0a1Rf.mjs';
import './index-DxKIPVaB.mjs';
import './index-i6azE7xM.mjs';
import './index-Din928lO.mjs';
import './index-UkdBiBMI.mjs';
import './index-B3IFQ61a.mjs';

const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "BlockEditor",
  __ssrInlineRender: true,
  props: {
    modelValue: {}
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const focusedBlockId = ref(null);
    const showCommandMenu = ref(false);
    const commandSearch = ref("");
    const selectedCommandIndex = ref(0);
    const commandMenuPosition = ref({ top: "0px", left: "0px" });
    const commandSearchRef = ref();
    const pendingBlockIndex = ref(null);
    const commands = [
      { type: "paragraph", name: "Text", icon: "pi pi-align-left", description: "Plain text block" },
      { type: "heading", name: "Heading 1", icon: "pi pi-heading", description: "Large section heading", props: { level: 1 } },
      { type: "heading", name: "Heading 2", icon: "pi pi-heading", description: "Medium section heading", props: { level: 2 } },
      { type: "heading", name: "Heading 3", icon: "pi pi-heading", description: "Small section heading", props: { level: 3 } },
      { type: "todo", name: "To-do", icon: "pi pi-check-square", description: "Task with checkbox" },
      { type: "list", name: "Bullet list", icon: "pi pi-list", description: "Unordered list item", props: { ordered: false } },
      { type: "list", name: "Numbered list", icon: "pi pi-sort-numeric-up", description: "Ordered list item", props: { ordered: true } },
      { type: "code", name: "Code", icon: "pi pi-code", description: "Code block" },
      { type: "quote", name: "Quote", icon: "pi pi-comment", description: "Quotation block" },
      { type: "divider", name: "Divider", icon: "pi pi-minus", description: "Horizontal line" }
    ];
    const filteredCommands = computed(() => {
      if (!commandSearch.value) return commands;
      const query = commandSearch.value.toLowerCase();
      return commands.filter(
        (cmd) => cmd.name.toLowerCase().includes(query) || cmd.description.toLowerCase().includes(query)
      );
    });
    function generateId() {
      return Math.random().toString(36).substring(2, 11);
    }
    function createBlock(type, content = "", properties) {
      return {
        id: generateId(),
        type,
        content,
        properties
      };
    }
    function updateBlocks(newBlocks) {
      emit("update:modelValue", newBlocks);
    }
    function focusBlock(id) {
      focusedBlockId.value = id;
      nextTick(() => {
        const el = (void 0).querySelector(`[data-block-id="${id}"]`);
        if (el) {
          el.focus();
          const range = (void 0).createRange();
          range.selectNodeContents(el);
          range.collapse(false);
          const sel = (void 0).getSelection();
          sel == null ? void 0 : sel.removeAllRanges();
          sel == null ? void 0 : sel.addRange(range);
        }
      });
    }
    function handleInput(blockId, event) {
      const target = event.target;
      const content = target.textContent || "";
      const newBlocks = props.modelValue.map(
        (block) => block.id === blockId ? { ...block, content } : block
      );
      updateBlocks(newBlocks);
    }
    function handleKeydown(blockId, index, event) {
      const target = event.target;
      const content = target.textContent || "";
      if (event.key === "/" && content === "") {
        event.preventDefault();
        pendingBlockIndex.value = index;
        openCommandMenu(target);
        return;
      }
      if (event.key === "Enter" && !event.shiftKey) {
        const block = props.modelValue[index];
        if (block.type !== "code") {
          event.preventDefault();
          addBlockAfter(index);
          return;
        }
      }
      if (event.key === "Backspace") {
        const sel = (void 0).getSelection();
        if (sel && sel.anchorOffset === 0 && sel.focusOffset === 0 && content === "") {
          event.preventDefault();
          if (props.modelValue.length > 1) {
            deleteBlock(index);
            if (index > 0) {
              focusBlock(props.modelValue[index - 1].id);
            }
          }
          return;
        }
      }
      if (event.key === "ArrowUp" && index > 0) {
        const sel = (void 0).getSelection();
        if (sel && sel.anchorOffset === 0) {
          event.preventDefault();
          focusBlock(props.modelValue[index - 1].id);
        }
      }
      if (event.key === "ArrowDown" && index < props.modelValue.length - 1) {
        const sel = (void 0).getSelection();
        if (sel && sel.anchorOffset === content.length) {
          event.preventDefault();
          focusBlock(props.modelValue[index + 1].id);
        }
      }
    }
    function handlePaste(blockId, event) {
      var _a;
      event.preventDefault();
      const text = ((_a = event.clipboardData) == null ? void 0 : _a.getData("text/plain")) || "";
      (void 0).execCommand("insertText", false, text);
    }
    function addBlockAfter(index) {
      const newBlock = createBlock("paragraph");
      const newBlocks = [...props.modelValue];
      newBlocks.splice(index + 1, 0, newBlock);
      updateBlocks(newBlocks);
      nextTick(() => focusBlock(newBlock.id));
    }
    function deleteBlock(index) {
      if (props.modelValue.length <= 1) return;
      const newBlocks = props.modelValue.filter((_, i) => i !== index);
      updateBlocks(newBlocks);
    }
    function openCommandMenu(element) {
      const rect = element.getBoundingClientRect();
      commandMenuPosition.value = {
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`
      };
      showCommandMenu.value = true;
      commandSearch.value = "";
      selectedCommandIndex.value = 0;
      nextTick(() => {
        var _a;
        return (_a = commandSearchRef.value) == null ? void 0 : _a.focus();
      });
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "block-editor" }, _attrs))} data-v-e2023a47><!--[-->`);
      ssrRenderList(__props.modelValue, (block, index) => {
        var _a, _b, _c, _d, _e, _f;
        _push(`<div class="${ssrRenderClass(["block", `block-${block.type}`, { focused: unref(focusedBlockId) === block.id }])}" data-v-e2023a47><div class="block-handle" draggable="true" data-v-e2023a47><i class="pi pi-grip-vertical" data-v-e2023a47></i></div><div class="block-content" data-v-e2023a47>`);
        if (block.type === "paragraph") {
          _push(`<div${ssrRenderAttr("data-block-id", block.id)} contenteditable class="editable-content paragraph"${ssrRenderAttr("placeholder", index === 0 && !block.content ? "Start writing, or type / for commands..." : "")} data-v-e2023a47>${ssrInterpolate(block.content)}</div>`);
        } else if (block.type === "heading") {
          ssrRenderVNode(_push, createVNode(resolveDynamicComponent("h" + (((_a = block.properties) == null ? void 0 : _a.level) || 1)), {
            ref_for: true,
            ref: "blockRefs",
            "data-block-id": block.id,
            contenteditable: "",
            class: "editable-content heading",
            placeholder: "Heading",
            onInput: ($event) => handleInput(block.id, $event),
            onKeydown: ($event) => handleKeydown(block.id, index, $event),
            onPaste: ($event) => handlePaste(block.id, $event)
          }, null), _parent);
        } else if (block.type === "todo") {
          _push(`<div class="todo-block" data-v-e2023a47><button class="${ssrRenderClass(["todo-checkbox", { checked: (_b = block.properties) == null ? void 0 : _b.checked }])}" data-v-e2023a47>`);
          if ((_c = block.properties) == null ? void 0 : _c.checked) {
            _push(`<i class="pi pi-check" data-v-e2023a47></i>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</button><div${ssrRenderAttr("data-block-id", block.id)} contenteditable class="${ssrRenderClass(["editable-content todo-content", { checked: (_d = block.properties) == null ? void 0 : _d.checked }])}" placeholder="To-do" data-v-e2023a47>${ssrInterpolate(block.content)}</div></div>`);
        } else if (block.type === "list") {
          _push(`<div class="list-block" data-v-e2023a47><span class="list-marker" data-v-e2023a47>${ssrInterpolate(((_e = block.properties) == null ? void 0 : _e.ordered) ? `${index + 1}.` : "-")}</span><div${ssrRenderAttr("data-block-id", block.id)} contenteditable class="editable-content list-content" placeholder="List item" data-v-e2023a47>${ssrInterpolate(block.content)}</div></div>`);
        } else if (block.type === "code") {
          _push(`<div class="code-block" data-v-e2023a47><div class="code-header" data-v-e2023a47><span class="code-lang" data-v-e2023a47>${ssrInterpolate(((_f = block.properties) == null ? void 0 : _f.language) || "plain text")}</span></div><pre${ssrRenderAttr("data-block-id", block.id)} contenteditable class="editable-content code-content" placeholder="Write code..." data-v-e2023a47>${ssrInterpolate(block.content)}</pre></div>`);
        } else if (block.type === "quote") {
          _push(`<blockquote class="quote-block" data-v-e2023a47><div${ssrRenderAttr("data-block-id", block.id)} contenteditable class="editable-content quote-content" placeholder="Quote" data-v-e2023a47>${ssrInterpolate(block.content)}</div></blockquote>`);
        } else if (block.type === "divider") {
          _push(`<hr class="divider-block" data-v-e2023a47>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="block-actions" data-v-e2023a47><button class="block-action-btn" title="Add block" data-v-e2023a47><i class="pi pi-plus" data-v-e2023a47></i></button><button class="block-action-btn" title="Delete block" data-v-e2023a47><i class="pi pi-trash" data-v-e2023a47></i></button></div></div>`);
      });
      _push(`<!--]-->`);
      if (__props.modelValue.length === 0) {
        _push(`<div class="empty-editor" data-v-e2023a47><i class="pi pi-plus-circle" data-v-e2023a47></i><span data-v-e2023a47>Click to add your first block</span></div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(showCommandMenu)) {
          _push2(`<div class="command-menu" style="${ssrRenderStyle(unref(commandMenuPosition))}" data-v-e2023a47><div class="command-search" data-v-e2023a47><input${ssrRenderAttr("value", unref(commandSearch))} type="text" placeholder="Filter commands..." data-v-e2023a47></div><div class="command-list" data-v-e2023a47><!--[-->`);
          ssrRenderList(unref(filteredCommands), (cmd, i) => {
            _push2(`<button class="${ssrRenderClass(["command-item", { selected: i === unref(selectedCommandIndex) }])}" data-v-e2023a47><i class="${ssrRenderClass(cmd.icon)}" data-v-e2023a47></i><div class="command-info" data-v-e2023a47><span class="command-name" data-v-e2023a47>${ssrInterpolate(cmd.name)}</span><span class="command-desc" data-v-e2023a47>${ssrInterpolate(cmd.description)}</span></div></button>`);
          });
          _push2(`<!--]--></div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/wiki/BlockEditor.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_2 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-e2023a47"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const wikiStore = useWikiStore();
    const mainStore = useMainStore();
    const loading = ref(true);
    const showPreview = ref(false);
    const showDeleteDialog = ref(false);
    ref(false);
    const saveStatus = ref(null);
    ref();
    const noteTitle = ref("");
    const noteContent = ref("");
    const noteBlocks = ref([]);
    const noteData = ref(null);
    const noteId = computed(() => route.params.id);
    const activeOrgId = computed(() => {
      var _a;
      return (_a = mainStore.organization) == null ? void 0 : _a._id;
    });
    const note = computed(() => noteData.value);
    const breadcrumb = computed(() => {
      var _a;
      if (!((_a = note.value) == null ? void 0 : _a.folder)) return [];
      return wikiStore.folderPath(note.value.folder);
    });
    const renderedMarkdown = computed(() => {
      if (!noteContent.value) return "";
      try {
        return marked(noteContent.value);
      } catch {
        return noteContent.value;
      }
    });
    async function loadNote() {
      loading.value = true;
      noteData.value = null;
      if (activeOrgId.value && wikiStore.notes.length === 0) {
        await wikiStore.loadAll(activeOrgId.value);
      }
      if (noteId.value) {
        const { getAuthHeader } = useAuth();
        try {
          const fetchedNote = await $fetch(`/api/notes/${noteId.value}`, {
            headers: getAuthHeader()
          });
          if (fetchedNote) {
            noteData.value = fetchedNote;
            noteTitle.value = fetchedNote.title || "";
            noteContent.value = fetchedNote.content || "";
            noteBlocks.value = fetchedNote.blocks || [];
            const existingIndex = wikiStore.notes.findIndex((n) => n.id === fetchedNote.id);
            if (existingIndex === -1) {
              wikiStore.notes.push(fetchedNote);
            } else {
              wikiStore.notes[existingIndex] = fetchedNote;
            }
            wikiStore.expandToNote(noteId.value);
            wikiStore.selectItem("note", noteId.value);
          }
        } catch (error) {
          console.error("Failed to fetch note:", error);
        }
      }
      loading.value = false;
    }
    async function saveNote() {
      if (!note.value) return;
      saveStatus.value = "saving";
      try {
        const updatedNote = await wikiStore.updateNote(noteId.value, {
          title: noteTitle.value,
          content: note.value.type !== "page" ? noteContent.value : void 0,
          blocks: note.value.type === "page" ? noteBlocks.value : void 0
        });
        if (updatedNote) {
          noteData.value = updatedNote;
        }
        saveStatus.value = "saved";
        setTimeout(() => {
          saveStatus.value = null;
        }, 2e3);
      } catch (error) {
        console.error("Failed to save note:", error);
        saveStatus.value = null;
      }
    }
    const debouncedSave = useDebounceFn(saveNote, 500);
    function confirmDelete() {
      showDeleteDialog.value = true;
    }
    async function deleteNote() {
      try {
        await wikiStore.deleteNote(noteId.value);
        showDeleteDialog.value = false;
        router.push("/wiki");
      } catch (error) {
        console.error("Failed to delete note:", error);
      }
    }
    watch(noteId, () => {
      loadNote();
    }, { immediate: true });
    watch(activeOrgId, () => {
      if (activeOrgId.value) {
        loadNote();
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_WikiSidebar = __nuxt_component_0;
      const _component_NuxtLink = __nuxt_component_0$1;
      const _component_Button = script;
      const _component_BlockEditor = __nuxt_component_2;
      const _component_Dialog = script$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "wiki-page" }, _attrs))} data-v-7ae10523>`);
      _push(ssrRenderComponent(_component_WikiSidebar, { class: "wiki-sidebar" }, null, _parent));
      _push(`<div class="wiki-content" data-v-7ae10523>`);
      if (unref(loading)) {
        _push(`<div class="loading-state" data-v-7ae10523><i class="pi pi-spin pi-spinner" data-v-7ae10523></i></div>`);
      } else if (unref(note)) {
        _push(`<div class="note-editor" data-v-7ae10523><div class="note-header" data-v-7ae10523>`);
        if (unref(breadcrumb).length) {
          _push(`<div class="breadcrumb" data-v-7ae10523>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: "/wiki",
            class: "breadcrumb-item"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<i class="pi pi-home" data-v-7ae10523${_scopeId}></i>`);
              } else {
                return [
                  createVNode("i", { class: "pi pi-home" })
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`<!--[-->`);
          ssrRenderList(unref(breadcrumb), (folder) => {
            _push(`<!--[--><i class="pi pi-chevron-right breadcrumb-sep" data-v-7ae10523></i><span class="breadcrumb-item" data-v-7ae10523>${ssrInterpolate(folder.name)}</span><!--]-->`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="note-title-row" data-v-7ae10523><button class="icon-btn" data-v-7ae10523><i class="${ssrRenderClass(unref(note).icon || "pi pi-file")}" data-v-7ae10523></i></button><input${ssrRenderAttr("value", unref(noteTitle))} type="text" class="title-input" placeholder="Untitled" data-v-7ae10523><div class="title-actions" data-v-7ae10523><span class="note-type-indicator" data-v-7ae10523><i class="${ssrRenderClass(unref(note).type === "page" ? "pi pi-th-large" : "pi pi-file-edit")}" data-v-7ae10523></i> ${ssrInterpolate(unref(note).type === "page" ? "Page" : "Markdown")}</span>`);
        _push(ssrRenderComponent(_component_Button, {
          icon: "pi pi-trash",
          severity: "danger",
          text: "",
          onClick: confirmDelete
        }, null, _parent));
        _push(`</div></div></div>`);
        if (unref(note).type !== "page") {
          _push(`<div class="markdown-editor" data-v-7ae10523><div class="editor-toolbar" data-v-7ae10523><button class="toolbar-btn" title="Bold" data-v-7ae10523><i class="pi pi-bold" data-v-7ae10523></i></button><button class="toolbar-btn" title="Italic" data-v-7ae10523><i class="pi pi-italic" data-v-7ae10523></i></button><button class="toolbar-btn" title="Code" data-v-7ae10523><i class="pi pi-code" data-v-7ae10523></i></button><span class="toolbar-sep" data-v-7ae10523></span><button class="toolbar-btn" title="Heading 1" data-v-7ae10523> H1 </button><button class="toolbar-btn" title="Heading 2" data-v-7ae10523> H2 </button><button class="toolbar-btn" title="Heading 3" data-v-7ae10523> H3 </button><span class="toolbar-sep" data-v-7ae10523></span><button class="toolbar-btn" title="Bullet list" data-v-7ae10523><i class="pi pi-list" data-v-7ae10523></i></button><button class="toolbar-btn" title="Numbered list" data-v-7ae10523><i class="pi pi-sort-numeric-up" data-v-7ae10523></i></button><button class="toolbar-btn" title="Quote" data-v-7ae10523><i class="pi pi-comment" data-v-7ae10523></i></button><span class="toolbar-sep" data-v-7ae10523></span><button class="toolbar-btn" title="Link" data-v-7ae10523><i class="pi pi-link" data-v-7ae10523></i></button><span class="toolbar-spacer" data-v-7ae10523></span><button class="${ssrRenderClass(["toolbar-btn", { active: unref(showPreview) }])}" title="Preview" data-v-7ae10523><i class="pi pi-eye" data-v-7ae10523></i></button></div><div class="editor-container" data-v-7ae10523><textarea class="markdown-textarea" placeholder="Start writing..." data-v-7ae10523>${ssrInterpolate(unref(noteContent))}</textarea>`);
          if (unref(showPreview)) {
            _push(`<div class="markdown-preview" data-v-7ae10523>${(_a = unref(renderedMarkdown)) != null ? _a : ""}</div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div>`);
        } else if (unref(note).type === "page") {
          _push(`<div class="block-editor" data-v-7ae10523>`);
          _push(ssrRenderComponent(_component_BlockEditor, {
            modelValue: unref(noteBlocks),
            "onUpdate:modelValue": [($event) => isRef(noteBlocks) ? noteBlocks.value = $event : null, unref(debouncedSave)]
          }, null, _parent));
          _push(`</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="${ssrRenderClass([{ visible: unref(saveStatus) }, "save-status"])}" data-v-7ae10523><i class="${ssrRenderClass(unref(saveStatus) === "saving" ? "pi pi-spin pi-spinner" : "pi pi-check")}" data-v-7ae10523></i> ${ssrInterpolate(unref(saveStatus) === "saving" ? "Saving..." : "Saved")}</div></div>`);
      } else {
        _push(`<div class="not-found" data-v-7ae10523><i class="pi pi-exclamation-circle" data-v-7ae10523></i><h3 data-v-7ae10523>Note not found</h3>`);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/wiki" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`Back to Wiki`);
            } else {
              return [
                createTextVNode("Back to Wiki")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div>`);
      _push(ssrRenderComponent(_component_Dialog, {
        visible: unref(showDeleteDialog),
        "onUpdate:visible": ($event) => isRef(showDeleteDialog) ? showDeleteDialog.value = $event : null,
        modal: "",
        header: "Delete Note",
        style: { width: "400px" },
        class: "dark-dialog"
      }, {
        footer: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent(_component_Button, {
              label: "Cancel",
              text: "",
              onClick: ($event) => showDeleteDialog.value = false
            }, null, _parent2, _scopeId));
            _push2(ssrRenderComponent(_component_Button, {
              label: "Delete",
              severity: "danger",
              onClick: deleteNote
            }, null, _parent2, _scopeId));
          } else {
            return [
              createVNode(_component_Button, {
                label: "Cancel",
                text: "",
                onClick: ($event) => showDeleteDialog.value = false
              }, null, 8, ["onClick"]),
              createVNode(_component_Button, {
                label: "Delete",
                severity: "danger",
                onClick: deleteNote
              })
            ];
          }
        }),
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<p data-v-7ae10523${_scopeId}>Are you sure you want to delete this note? This action cannot be undone.</p>`);
          } else {
            return [
              createVNode("p", null, "Are you sure you want to delete this note? This action cannot be undone.")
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/wiki/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7ae10523"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-wiL1yrXe.mjs.map
