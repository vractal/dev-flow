# Reusable Components Refactoring Plan

## Current Problem

We have duplicated styles and patterns across multiple files:
- Modal styles copied in `pages/projects/index.vue` and `pages/organizations/index.vue`
- Button styles duplicated everywhere
- Form field styles repeated in every component
- Card styles inconsistent

This violates DRY (Don't Repeat Yourself) and will cause maintenance issues.

---

## Components to Create

### 1. `components/ui/AppModal.vue`

**Purpose**: Consistent modal wrapper using Teleport + Transition

**Props**:
- `modelValue: boolean` - v-model for visibility
- `title: string` - Modal header title
- `size: 'sm' | 'md' | 'lg' | 'xl'` - Width variants
- `closable: boolean` - Show close button (default: true)
- `closeOnOverlay: boolean` - Close when clicking overlay (default: true)

**Slots**:
- `default` - Modal body content
- `header` - Custom header (optional)
- `footer` - Action buttons area

**Currently duplicated in**:
- `pages/projects/index.vue`
- `pages/organizations/index.vue`
- Any other page with modals

---

### 2. `components/ui/AppButton.vue`

**Purpose**: Consistent button styling with variants

**Props**:
- `variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'ghost-danger'`
- `size: 'sm' | 'md' | 'lg'`
- `disabled: boolean`
- `loading: boolean`
- `icon: string` - PrimeIcon class (optional)
- `iconPos: 'left' | 'right'`
- `block: boolean` - Full width

**Can wrap PrimeVue Button** with `:pt` passthrough for consistent styling

**Currently duplicated in**:
- `components/organizations/OrganizationInfo.vue` (.btn-primary, .btn-secondary, .btn-ghost-danger)
- `pages/organizations/index.vue` (.btn-create, .btn-cancel, .btn-submit)
- `pages/projects/index.vue`
- Every component with buttons

---

### 3. `components/ui/AppCard.vue`

**Purpose**: Consistent card container

**Props**:
- `padding: 'none' | 'sm' | 'md' | 'lg'`
- `hoverable: boolean`
- `clickable: boolean`

**Slots**:
- `default` - Card content
- `header` - Optional header
- `footer` - Optional footer

**Currently duplicated in**:
- `components/organizations/OrganizationInfo.vue` (.org-info-card)
- `components/organizations/List.vue` (.org-list)
- Project cards, time entry cards, etc.

---

### 4. `components/ui/AppInput.vue`

**Purpose**: Consistent text input styling

**Props**:
- `modelValue: string`
- `type: 'text' | 'email' | 'password' | 'number'`
- `placeholder: string`
- `disabled: boolean`
- `error: string` - Error message to display
- `label: string` - Optional label above input

**Can wrap PrimeVue InputText** with custom styling

**Currently duplicated in**:
- `pages/organizations/index.vue` (.form-input)
- `components/organizations/OrganizationInfo.vue` (.input-field)
- Every form in the app

---

### 5. `components/ui/AppTextarea.vue`

**Purpose**: Consistent textarea styling

**Props**:
- `modelValue: string`
- `placeholder: string`
- `rows: number`
- `disabled: boolean`
- `error: string`
- `label: string`

**Currently duplicated in**:
- `pages/organizations/index.vue` (.form-textarea)
- Any component with textareas

---

### 6. `components/ui/AppFormField.vue`

**Purpose**: Wrapper for form fields with label and error handling

**Props**:
- `label: string`
- `required: boolean`
- `optional: boolean` - Shows "(optional)" text
- `error: string`
- `hint: string`

**Slots**:
- `default` - The form control (input, select, etc.)

**Currently duplicated in**:
- `pages/organizations/index.vue` (.form-field)
- `components/organizations/OrganizationInfo.vue` (.edit-field)

---

### 7. `components/ui/AppAvatar.vue`

**Purpose**: User/Organization avatar with fallback initials

**Props**:
- `src: string` - Image URL
- `name: string` - For generating initials fallback
- `size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'` - Predefined sizes
- `rounded: boolean` - Circle shape (default: true)

**Currently exists as**:
- `components/Avatar.vue` - May need enhancement

**Duplicated patterns in**:
- `components/organizations/OrganizationInfo.vue` (.org-avatar, .org-avatar-placeholder)

---

### 8. `components/ui/AppEmptyState.vue`

**Purpose**: Consistent empty state display

**Props**:
- `icon: string` - PrimeIcon class
- `title: string`
- `description: string`

**Slots**:
- `action` - Optional action button

**Currently duplicated in**:
- `pages/organizations/index.vue` (.empty-state)
- `components/organizations/List.vue` (.empty-list)

---

### 9. `components/ui/AppBadge.vue`

**Purpose**: Small badges/pills for counts, status, etc.

**Props**:
- `value: string | number`
- `variant: 'default' | 'success' | 'warning' | 'danger' | 'info'`
- `size: 'sm' | 'md'`

**Currently duplicated in**:
- `components/organizations/List.vue` (.badge)

---

### 10. `components/ui/AppConfirmDialog.vue`

**Purpose**: Simple confirmation modal

**Props**:
- `modelValue: boolean`
- `title: string`
- `message: string`
- `confirmLabel: string` (default: "Confirmar")
- `cancelLabel: string` (default: "Cancelar")
- `variant: 'danger' | 'warning' | 'default'`

**Emits**:
- `confirm`
- `cancel`

**Currently using**: Native `confirm()` calls which are ugly

---

### 11. `components/ui/AppDropdown.vue`

**Purpose**: Consistent select/dropdown styling

**Props**:
- `modelValue: any`
- `options: Array`
- `optionLabel: string`
- `optionValue: string`
- `placeholder: string`
- `disabled: boolean`
- `searchable: boolean`

**Can wrap PrimeVue Dropdown** with custom styling

---

### 12. `components/ui/AppStats.vue`

**Purpose**: Stats display row (like org dashboard stats)

**Props**:
- `stats: Array<{ icon: string, value: number, label: string }>`

**Currently duplicated in**:
- `components/organizations/OrganizationInfo.vue` (.dashboard-stats, .stat-item)
- Time tracker stats
- Other dashboard displays

---

## PrimeVue Theme Configuration

Instead of avoiding PrimeVue, we should configure it properly:

### Option 1: Custom Preset (Recommended)

Create `assets/primevue-preset.ts`:

```typescript
import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'

const DevFlowPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#e6fcf0',
      100: '#b3f5d3',
      // ... full color scale
      500: '#02d35f',
      600: '#01b850',
      // ...
    },
    colorScheme: {
      dark: {
        surface: {
          0: '#0d1117',
          50: '#161b22',
          100: '#21262d',
          200: '#30363d',
          // ...
        }
      }
    }
  }
})

export default DevFlowPreset
```

### Option 2: Global CSS Overrides

Create `assets/primevue-overrides.css` with CSS custom properties.

---

## Migration Priority

### Phase 1 (Critical - Do First)
1. `AppModal.vue` - Used everywhere, most duplication
2. `AppButton.vue` - Used everywhere
3. `AppInput.vue` / `AppTextarea.vue` - Used in all forms

### Phase 2 (Important)
4. `AppFormField.vue` - Reduces form boilerplate
5. `AppCard.vue` - Common container
6. `AppConfirmDialog.vue` - Replace ugly confirm()

### Phase 3 (Nice to Have)
7. `AppEmptyState.vue`
8. `AppBadge.vue`
9. `AppStats.vue`
10. `AppDropdown.vue`
11. `AppAvatar.vue` enhancement

---

## File Locations

All UI components should go in:
```
nuxt3/components/ui/
├── AppModal.vue
├── AppButton.vue
├── AppCard.vue
├── AppInput.vue
├── AppTextarea.vue
├── AppFormField.vue
├── AppAvatar.vue
├── AppEmptyState.vue
├── AppBadge.vue
├── AppConfirmDialog.vue
├── AppDropdown.vue
├── AppStats.vue
└── index.ts (optional barrel export)
```

With Nuxt's auto-import, these will be available as:
- `<AppModal>`
- `<UiAppModal>` (with components dir prefix)

---

## Example Refactored Usage

### Before (Current - Bad)
```vue
<!-- pages/organizations/index.vue -->
<Teleport to="body">
  <Transition name="modal">
    <div v-if="showModal" class="modal-overlay">
      <!-- 50 lines of modal HTML -->
    </div>
  </Transition>
</Teleport>

<style scoped>
/* 100 lines of duplicated modal CSS */
</style>
```

### After (Good)
```vue
<!-- pages/organizations/index.vue -->
<AppModal v-model="showModal" title="Nova Organizacao">
  <AppFormField label="Nome">
    <AppInput v-model="form.name" placeholder="Nome da organizacao" />
  </AppFormField>
  <AppFormField label="Descricao" optional>
    <AppTextarea v-model="form.description" placeholder="Descreva..." />
  </AppFormField>

  <template #footer>
    <AppButton variant="ghost" @click="showModal = false">Cancelar</AppButton>
    <AppButton variant="primary" :loading="isCreating" @click="create">Criar</AppButton>
  </template>
</AppModal>
```

---

## Notes for Implementation

1. **Start with AppModal and AppButton** - Most impact, most duplication
2. **Keep existing functionality** - Don't break anything
3. **Add TypeScript** - All props should be typed
4. **Test in all existing usages** before removing duplicated code
5. **Update NUXT3_MIGRATION_GUIDE.md** with new patterns after completion
