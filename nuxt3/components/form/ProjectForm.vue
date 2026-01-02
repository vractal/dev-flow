<template>
  <form @submit.prevent="save" class="project-form">
    <!-- Header: Color + Name -->
    <div class="form-header">
      <div class="color-selector" @click="showColorPicker = !showColorPicker">
        <span class="selected-color" :style="{ backgroundColor: form.color }" />
        <i class="pi pi-chevron-down" />
      </div>
      <input
        ref="nameInput"
        v-model="form.name"
        type="text"
        class="name-input"
        placeholder="Nome do projeto"
        required
      />
    </div>

    <!-- Color Picker Dropdown -->
    <div v-if="showColorPicker" class="color-dropdown">
      <div class="color-grid">
        <button
          v-for="color in colorPalette"
          :key="color"
          type="button"
          class="color-dot"
          :class="{ active: form.color === color }"
          :style="{ backgroundColor: color }"
          @click="selectColor(color)"
        />
        <label class="color-dot custom-color">
          <input v-model="form.color" type="color" class="color-picker-input" @change="showColorPicker = false" />
          <i class="pi pi-palette" />
        </label>
      </div>
    </div>

    <!-- Description -->
    <div class="field">
      <textarea
        v-model="form.description"
        class="text-area"
        rows="2"
        placeholder="Adicione uma descricao..."
        @input="autoResize"
      />
    </div>

    <!-- Links Section -->
    <div class="field">
      <label class="field-label">Links</label>
      <div class="links-list">
        <div class="link-row">
          <i class="pi pi-github" />
          <input v-model="form.gitRepositoryLink" type="text" placeholder="Repositorio Git" />
        </div>
        <div class="link-row">
          <i class="pi pi-cloud" />
          <input v-model="form.linkDocNextclound" type="text" placeholder="NextCloud" />
        </div>
        <div class="link-row">
          <i class="pi pi-comments" />
          <input v-model="form.matrixRoomLink" type="text" placeholder="Sala Matrix" />
        </div>
        <div class="link-row">
          <i class="pi pi-book" />
          <input v-model="form.documentationLink" type="text" placeholder="Documentacao" />
        </div>
      </div>
    </div>

    <!-- Settings Row: Cycle + Tags -->
    <div class="settings-row">
      <!-- Cycle Settings -->
      <div class="setting-group">
        <label class="field-label">Ciclo</label>
        <div class="cycle-inputs">
          <div class="number-field">
            <label>Dias</label>
            <input v-model="form.numberCycleDays" type="number" min="1" />
          </div>
          <div class="number-field">
            <label>Inicio</label>
            <input v-model="form.startDayEachCycle" type="number" min="1" />
          </div>
        </div>
      </div>

      <!-- Tags -->
      <div class="setting-group tags-group">
        <label class="field-label">Tags</label>
        <div class="tags-container">
          <span v-for="(tag, i) in form.tags" :key="i" class="tag">
            {{ tag }}
            <i class="pi pi-times" @click="removeTag(i)" />
          </span>
          <input
            v-model="newTag"
            type="text"
            class="tag-input"
            placeholder="+ tag"
            @keydown.enter.prevent="addTag"
            @blur="addTag"
          />
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="form-actions">
      <button v-if="edit" type="button" class="btn-delete" @click="archive">
        <i class="pi pi-trash" />
      </button>
      <button type="submit" class="btn-save">Salvar</button>
    </div>
  </form>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  props: {
    edit: { type: Object, default: null },
  },
  emits: ['change', 'archived'],
  setup() {
    const { getAuthHeader } = useAuth()
    const mainStore = useMainStore()
    return { getAuthHeader, mainStore }
  },
  data() {
    return {
      showColorPicker: false,
      colorPalette: [
        '#02d35f', '#3b82f6', '#8b5cf6', '#ec4899',
        '#f59e0b', '#ef4444', '#6366f1', '#14b8a6',
      ],
      form: {
        name: '',
        description: '',
        color: '#02d35f',
        tags: [],
        numberCycleDays: 30,
        startDayEachCycle: 5,
        gitRepositoryLink: '',
        linkDocNextclound: '',
        matrixRoomLink: '',
        documentationLink: '',
      },
      newTag: '',
    }
  },
  mounted() {
    if (this.edit) {
      this.form = {
        name: this.edit.name || '',
        description: this.edit.description || '',
        color: this.edit.color || '#02d35f',
        tags: this.edit.tags || [],
        numberCycleDays: this.edit.numberCycleDays || 30,
        startDayEachCycle: this.edit.startDayEachCycle || 5,
        gitRepositoryLink: this.edit.gitRepositoryLink || '',
        linkDocNextclound: this.edit.linkDocNextclound || '',
        matrixRoomLink: this.edit.matrixRoomLink || '',
        documentationLink: this.edit.documentationLink || '',
      }
    }
    this.$nextTick(() => this.$refs.nameInput?.focus())
  },
  methods: {
    selectColor(color) {
      this.form.color = color
      this.showColorPicker = false
    },
    autoResize(e) {
      e.target.style.height = 'auto'
      e.target.style.height = e.target.scrollHeight + 'px'
    },
    async save() {
      const body = { ...this.form, organization: this.mainStore.organization?._id }
      try {
        const url = this.edit ? `/api/projects/${this.edit._id}` : '/api/projects'
        const method = this.edit ? 'PUT' : 'POST'
        const project = await $fetch(url, { method, headers: this.getAuthHeader(), body })
        this.$emit('change', project)
      } catch (e) {
        console.error('Error saving:', e)
      }
    },
    async archive() {
      if (!confirm('Arquivar este projeto?')) return
      try {
        await $fetch(`/api/projects/${this.edit._id}`, { method: 'DELETE', headers: this.getAuthHeader() })
        this.$emit('archived')
      } catch (e) {
        console.error('Error archiving:', e)
      }
    },
    addTag() {
      const tag = this.newTag.trim()
      if (tag && !this.form.tags.includes(tag)) {
        this.form.tags.push(tag)
        this.newTag = ''
      }
    },
    removeTag(i) {
      this.form.tags.splice(i, 1)
    },
  },
}
</script>

<style scoped>
.project-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Header with color and name */
.form-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.color-selector {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.color-selector:hover {
  border-color: #484f58;
}

.selected-color {
  width: 24px;
  height: 24px;
  border-radius: 6px;
}

.color-selector i {
  font-size: 0.65rem;
  color: #6e7681;
}

.name-input {
  flex: 1;
  padding: 0;
  background: transparent;
  border: none;
  color: var(--app-text-primary);
  font-size: 1.25rem;
  font-weight: 600;
}

.name-input:focus {
  outline: none;
}

.name-input::placeholder {
  color: #484f58;
}

/* Color Dropdown */
.color-dropdown {
  padding: 0.75rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
}

.color-grid {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.color-dot {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
}

.color-dot:hover {
  transform: scale(1.1);
}

.color-dot.active {
  border-color: #fff;
}

.custom-color {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-tertiary);
  position: relative;
  overflow: hidden;
}

.custom-color i {
  font-size: 0.85rem;
  color: var(--app-text-muted);
}

.color-picker-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* Fields */
.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-label {
  color: var(--app-text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.text-area {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  line-height: 1.5;
  resize: none;
  min-height: 60px;
}

.text-area:focus {
  outline: none;
  border-color: var(--app-primary);
}

.text-area::placeholder {
  color: #484f58;
}

/* Links */
.links-list {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.link-row {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  transition: border-color 0.15s;
}

.link-row:focus-within {
  border-color: var(--app-primary);
}

.link-row i {
  color: #6e7681;
  font-size: 0.875rem;
  width: 18px;
  text-align: center;
}

.link-row input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--app-text-secondary);
  font-size: 0.8rem;
}

.link-row input:focus {
  outline: none;
}

.link-row input::placeholder {
  color: #484f58;
}

/* Settings Row */
.settings-row {
  display: flex;
  gap: 1.5rem;
}

.setting-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.tags-group {
  flex: 1;
}

/* Cycle inputs */
.cycle-inputs {
  display: flex;
  gap: 0.75rem;
}

.number-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.number-field label {
  color: #6e7681;
  font-size: 0.7rem;
}

.number-field input {
  width: 64px;
  padding: 0.5rem 0.625rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  text-align: center;
  -moz-appearance: textfield;
}

.number-field input::-webkit-outer-spin-button,
.number-field input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.number-field input:focus {
  outline: none;
  border-color: var(--app-primary);
}

/* Tags */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  padding: 0.5rem 0.625rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  min-height: 38px;
  align-items: center;
}

.tags-container:focus-within {
  border-color: var(--app-primary);
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  background: var(--app-bg-tertiary);
  border-radius: 4px;
  color: var(--app-text-secondary);
  font-size: 0.75rem;
}

.tag i {
  font-size: 0.6rem;
  color: #6e7681;
  cursor: pointer;
  transition: color 0.15s;
}

.tag i:hover {
  color: var(--app-danger);
}

.tag-input {
  flex: 1;
  min-width: 60px;
  background: transparent;
  border: none;
  color: var(--app-text-secondary);
  font-size: 0.8rem;
}

.tag-input:focus {
  outline: none;
}

.tag-input::placeholder {
  color: #484f58;
}

/* Actions */
.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.625rem;
  padding-top: 1rem;
  border-top: 1px solid var(--app-border-color);
}

.btn-delete {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: #6e7681;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-delete:hover {
  border-color: var(--app-danger);
  background: rgba(248, 81, 73, 0.1);
  color: var(--app-danger);
}

.btn-save {
  padding: 0.625rem 1.5rem;
  background: var(--app-primary);
  border: none;
  border-radius: 8px;
  color: var(--app-text-inverse);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-save:hover {
  background: var(--app-primary-hover);
}

@media (max-width: 500px) {
  .settings-row {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
