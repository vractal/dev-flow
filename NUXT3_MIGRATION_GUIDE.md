# Nuxt 2 to Nuxt 3 Migration Guide - DevFlow

## Project Overview

**DevFlow** is a full-stack collaboration platform being migrated from Nuxt 2/Vue 2 to Nuxt 3/Vue 3.

### Critical Requirements

1. **Production Database Compatibility**: The Nuxt 3 version MUST work with the existing production MongoDB database. No schema changes, no breaking changes to data structures.

2. **Feature Parity**: Every single field, feature, and functionality from Nuxt 2 must be replicated exactly in Nuxt 3. Missing a field means broken functionality for existing users.

3. **Design Consistency**: Use PrimeVue components where possible, but customize them to match the app's dark theme. When PrimeVue components don't fit, use custom components that follow the established design patterns.

---

## Directory Structure

```
/Users/macmias/Documents/Projects/dev-flow/
├── nuxt3/           # NEW Nuxt 3 application (target)
│   ├── components/  # Vue 3 components
│   ├── composables/ # Vue 3 composables (replacing Vuex)
│   ├── pages/       # File-based routing
│   ├── server/      # Nitro server (API routes)
│   │   ├── api/     # API endpoints
│   │   ├── models/  # Mongoose models
│   │   └── utils/   # Server utilities (auth, etc.)
│   └── stores/      # Pinia stores
│
├── api/             # OLD Nuxt 2 Express backend (reference)
│   ├── models/      # Original Mongoose models
│   └── routes/      # Original Express routes
│
├── components/      # OLD Nuxt 2 Vue components (reference)
├── pages/           # OLD Nuxt 2 pages (reference)
└── store/           # OLD Nuxt 2 Vuex store (reference)
```

---

## Migration Approach

### Step-by-Step Process for Each Feature

1. **Read the Nuxt 2 Version First**
   - Read the original Vue 2 component/page
   - Read the original Vuex store module
   - Read the original Express API route
   - Read the original Mongoose model
   - Document ALL fields, props, methods, computed properties

2. **Check Existing Nuxt 3 Patterns**
   - Look at already-migrated components for patterns
   - Check existing modals (e.g., `pages/projects/index.vue`)
   - Check existing API routes for auth patterns
   - Check existing composables for state management

3. **Migrate the Model** (if not already done)
   - Copy model to `nuxt3/server/models/`
   - Keep the exact same schema - DO NOT CHANGE FIELDS
   - Update syntax for Nuxt 3/TypeScript if needed

4. **Migrate the API Routes**
   - Create in `nuxt3/server/api/`
   - Use `requireAuth()` from `~/server/utils/auth`
   - Match exact endpoint paths
   - Return same data structures

5. **Migrate the Store/State**
   - Use Pinia stores in `nuxt3/stores/`
   - Or use composables in `nuxt3/composables/`
   - Match all state properties and actions

6. **Migrate Components**
   - Convert Options API to Composition API with `<script setup>`
   - Add TypeScript: `<script setup lang="ts">`
   - Convert Vuex to Pinia/composables
   - Keep exact same props and emits
   - Match all template bindings

7. **Migrate Pages**
   - File-based routing should match
   - Convert Options API to Composition API
   - Ensure all functionality works

8. **Test Against Production Database**
   - Run with real data
   - Verify all fields display correctly
   - Test all CRUD operations

---

## Completed Migrations

### Authentication System
- **Files**:
  - `nuxt3/composables/useAuth.ts`
  - `nuxt3/server/api/auth/login.post.ts`
  - `nuxt3/server/api/auth/register.post.ts`
  - `nuxt3/server/api/auth/me.get.ts`
  - `nuxt3/server/utils/auth.ts`
- **Status**: Complete

### Organizations
- **Files**:
  - `nuxt3/pages/organizations/index.vue`
  - `nuxt3/components/organizations/List.vue`
  - `nuxt3/components/organizations/OrganizationInfo.vue`
  - `nuxt3/server/api/organizations/[id].put.ts`
  - `nuxt3/server/api/organizations/[id]/join.post.ts`
  - `nuxt3/server/api/organizations/[id]/leave.post.ts`
  - `nuxt3/server/api/organizations/new.post.ts`
- **Features**:
  - Organization list in sidebar
  - Organization info card with avatar
  - Dashboard stats (members, projects, cards)
  - Create organization modal
  - Edit organization
  - Leave organization
  - Invite link generation
  - Cookie-based persistence of active organization
- **Status**: Complete

### Projects
- **Files**:
  - `nuxt3/pages/projects/index.vue`
  - Project-related API routes
- **Status**: Complete (reference for modal pattern)

### Reports
- **Files**:
  - `nuxt3/server/api/reports/[id].get.ts`
  - `nuxt3/server/api/reports/[id].put.ts`
  - `nuxt3/server/api/reports/[id].delete.ts`
  - `nuxt3/server/api/reports/index.get.ts`
  - `nuxt3/server/api/reports/new.post.ts`
  - `nuxt3/server/models/Report.ts`
- **Status**: Complete

### Time Tracking
- **Status**: Needs verification against Nuxt 2 version

---

## Pending Migrations

Check the old Nuxt 2 `pages/` directory for pages that need migration:
- Cards/Kanban board
- User profile/settings
- Admin pages
- Any other feature pages

---

## Code Patterns

### API Route Pattern (Server)

```typescript
// nuxt3/server/api/[resource]/[id].get.ts
import Model from '~/server/models/Model'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event) // ALWAYS call this first
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, message: 'ID is required' })
  }

  try {
    const item = await Model.findById(id)
    if (!item) {
      throw createError({ statusCode: 404, message: 'Not found' })
    }
    return item
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
```

### Component Pattern (Vue 3 Composition API)

```vue
<template>
  <!-- Template here -->
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'

// Props
const props = defineProps<{
  item: {
    _id: string
    name: string
    // ALL fields from original component
  }
}>()

// Emits
const emit = defineEmits<{
  updated: []
  deleted: [id: string]
}>()

// Composables
const { getAuthHeader } = useAuth()
const mainStore = useMainStore()

// Reactive state
const isLoading = ref(false)
const form = ref({
  name: '',
  // ALL fields
})

// Computed
const computedValue = computed(() => {
  return props.item.name
})

// Methods
async function saveItem() {
  isLoading.value = true
  try {
    await $fetch(`/api/items/${props.item._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: form.value,
    })
    emit('updated')
  } catch (error) {
    console.error('Error:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Styles here */
</style>
```

### Modal Pattern (Custom, NOT PrimeVue Dialog)

```vue
<Teleport to="body">
  <Transition name="modal">
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Modal Title</h3>
          <button class="modal-close" @click="showModal = false">
            <i class="pi pi-times" />
          </button>
        </div>
        <div class="modal-body">
          <!-- Form fields -->
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showModal = false">
            Cancelar
          </button>
          <button class="btn-submit" :disabled="!isValid" @click="submit">
            Salvar
          </button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
```

### Modal Styles (Copy these exactly for consistency)

```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  position: relative;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #21262d;
}

.modal-header h3 {
  margin: 0;
  color: #f0f6fc;
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #8b949e;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s;
}

.modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: #f85149;
}

.modal-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #21262d;
}

/* Transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}
```

---

## Design System

### Colors (Dark Theme)

```css
/* Backgrounds */
--bg-primary: #0d1117;      /* Page background */
--bg-secondary: #161b22;    /* Card background */
--bg-tertiary: #21262d;     /* Hover states */

/* Borders */
--border-default: #30363d;
--border-muted: #21262d;
--border-emphasis: #484f58;

/* Text */
--text-primary: #f0f6fc;    /* Headers, important text */
--text-secondary: #c9d1d9;  /* Body text */
--text-muted: #8b949e;      /* Labels, hints */
--text-faint: #6e7681;      /* Disabled, very subtle */
--text-placeholder: #484f58;

/* Accent Colors */
--accent-green: #02d35f;    /* Primary buttons, active states */
--accent-green-hover: #01b850;
--accent-blue: #58a6ff;     /* Links, icons */
--accent-red: #f85149;      /* Danger, errors */
--accent-red-bg: rgba(248, 81, 73, 0.15);
```

### Button Patterns

```css
/* Primary (Green) */
.btn-primary {
  background: #02d35f;
  color: #0d1117;
  border: none;
}
.btn-primary:hover {
  background: #01b850;
}

/* Secondary (Gray) */
.btn-secondary {
  background: #21262d;
  border: 1px solid #30363d;
  color: #c9d1d9;
}
.btn-secondary:hover {
  background: #30363d;
  border-color: #484f58;
}

/* Ghost Danger */
.btn-ghost-danger {
  background: transparent;
  border: none;
  color: #6e7681;
}
.btn-ghost-danger:hover {
  color: #f85149;
  background: rgba(248, 81, 73, 0.1);
}

/* Cancel (in modals) */
.btn-cancel {
  background: transparent;
  border: 1px solid #30363d;
  color: #8b949e;
}
.btn-cancel:hover {
  border-color: #484f58;
  color: #c9d1d9;
}

/* Submit (in modals) */
.btn-submit {
  background: #02d35f;
  border: none;
  color: #0d1117;
  font-weight: 500;
}
.btn-submit:disabled {
  background: #30363d;
  color: #6e7681;
  cursor: not-allowed;
}
```

### Form Fields

```css
.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  color: #8b949e;
  font-size: 0.8rem;
  font-weight: 500;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #c9d1d9;
  font-size: 0.875rem;
  transition: border-color 0.15s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #02d35f;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #484f58;
}
```

---

## PrimeVue Usage Guidelines

### DO Use PrimeVue For:
- DataTable (complex tables with sorting, filtering)
- Calendar/DatePicker
- Dropdown (simple selects)
- InputText (basic text inputs)
- Toast notifications
- ConfirmDialog (simple confirmations)
- Tooltip

### DO NOT Use PrimeVue For:
- Modals/Dialogs (use custom Teleport pattern above)
- Buttons (use custom styled buttons)
- Cards (use custom styled cards)
- Navigation components

### When Using PrimeVue:
- Always add `:pt` (passthrough) props to customize styling
- Override PrimeVue defaults with custom CSS
- Test that component matches dark theme
- If it looks "ugly" or inconsistent, switch to custom component

---

## Common Mistakes to Avoid

1. **Forgetting `requireAuth()`**: Always call this in protected API routes
   ```typescript
   const user = await requireAuth(event) // DO THIS
   // NOT: event.context.user (will be undefined)
   ```

2. **Missing TypeScript in script setup**:
   ```vue
   <script setup lang="ts"> <!-- Include lang="ts" -->
   ```

3. **Changing database field names**: NEVER rename fields. The Nuxt 3 app must work with existing data.

4. **Using PrimeVue Dialog**: Use custom modal pattern instead

5. **Inconsistent button styling**: Always use the established button patterns

6. **Forgetting to refresh auth data**: Call `initAuth(true)` after operations that change user data

7. **Not checking existing patterns**: Before implementing anything, check how similar features were done in already-migrated code

---

## Testing Checklist

For each migrated feature:

- [ ] All fields from Nuxt 2 version are present
- [ ] API endpoints return same data structure
- [ ] CRUD operations work (Create, Read, Update, Delete)
- [ ] UI matches established design patterns
- [ ] Works with existing production data
- [ ] No console errors
- [ ] Loading states work correctly
- [ ] Error handling works correctly
- [ ] Responsive design works (if applicable)

---

## How to Start a New Migration Session

1. Tell Claude: "We are continuing the Nuxt 2 to Nuxt 3 migration for DevFlow. Read NUXT3_MIGRATION_GUIDE.md for context."

2. Specify which feature/page to migrate next

3. Ask Claude to:
   - Read the original Nuxt 2 files first
   - Check existing Nuxt 3 patterns
   - List all fields/features before coding
   - Show the migration plan before implementing

4. Review carefully before approving changes

5. Test with real data after each migration

---

## Reference Files

When migrating, always compare against these:

### For Modal Pattern:
- `nuxt3/pages/projects/index.vue`
- `nuxt3/pages/organizations/index.vue`

### For Component Pattern:
- `nuxt3/components/organizations/OrganizationInfo.vue`
- `nuxt3/components/organizations/List.vue`

### For API Pattern:
- `nuxt3/server/api/organizations/[id].put.ts`
- `nuxt3/server/api/reports/[id].get.ts`

### For Auth Pattern:
- `nuxt3/composables/useAuth.ts`
- `nuxt3/server/utils/auth.ts`

### For Store Pattern:
- `nuxt3/stores/main.ts`
