# DevFlow Nuxt 3 Migration

This document tracks the migration progress from Nuxt 2 to Nuxt 3.

## Migration Status

**Branch**: `ui-design`
**Base Branch**: `dev`

### Completed Features

#### Core Infrastructure
- [x] Nuxt 3 project setup with TypeScript
- [x] PrimeVue integration with Aura theme
- [x] Pinia stores (replacing Vuex)
- [x] MongoDB connection via Nitro server plugin
- [x] Authentication system with cookies

#### Pages Migrated
- [x] Dashboard (`/pages/dashboard/index.vue`)
- [x] Projects (`/pages/projects/index.vue`, `/pages/projects/[id].vue`)
- [x] Organizations (`/pages/organizations/index.vue`, `/pages/organizations/[id]/`)
- [x] Wiki (`/pages/wiki/index.vue`, `/pages/wiki/[id].vue`)
- [x] Profile/Settings (`/pages/profile/index.vue`)
- [x] Time Tracker (`/pages/time/index.vue`)

#### UI Components
- [x] Navigation/Header
- [x] WikiSidebar with floating/docked modes
- [x] NoteTreeItem with drag support
- [x] FolderTreeItem with drag/drop support
- [x] OrganizationsList
- [x] OrganizationInfo
- [x] Project forms and modals

---

## Key Architectural Decisions

### 1. Component Auto-Import Configuration

**File**: `nuxt.config.ts`

```typescript
components: {
  dirs: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],
},
```

**Important**: With `pathPrefix: false`, components do NOT get folder prefixes. Use:
- `<OrganizationInfo>` NOT `<OrganizationsOrganizationInfo>`
- `<WikiSidebar>` NOT `<WikiWikiSidebar>`

### 2. State Management with Pinia

Replaced Vuex with Pinia stores:
- `stores/main.ts` - Organization, user, global state
- `stores/wiki.ts` - Wiki notes, folders, operations
- `stores/time.ts` - Time tracking entries

### 3. User Preferences System

**Composable**: `composables/useUserPreferences.ts`

Uses `useState` for SSR-safe shared state with localStorage persistence:

```typescript
export function useUserPreferences() {
  const preferences = useState<UserPreferences>('userPreferences', () => ({
    wikiSidebarStyle: 'floating'
  }))

  // Load from localStorage on client
  function loadPreferences() {
    if (import.meta.client) {
      const saved = localStorage.getItem('user_preferences')
      if (saved) {
        preferences.value = { ...defaultPreferences, ...JSON.parse(saved) }
      }
    }
  }

  // Computed properties for easy access
  const isWikiSidebarDocked = computed(() =>
    preferences.value.wikiSidebarStyle === 'docked'
  )

  return { preferences, loadPreferences, isWikiSidebarDocked, ... }
}
```

**Client Plugin**: `plugins/user-preferences.client.ts`
- Loads preferences early on client startup

### 4. CSS Architecture

- SCSS variables in `assets/css/variables.scss`
- Global styles in `assets/css/main.scss` and `theme.scss`
- Scoped styles in components
- Use `:deep()` selector for styling child components

### 5. PrimeVue Theme

Using Aura preset with dark mode:

```typescript
primevue: {
  options: {
    theme: {
      preset: Aura,
      options: {
        darkModeSelector: '.dark-mode',
        cssLayer: false,
      },
    },
    ripple: true,
  },
},
```

---

## Wiki System

### Sidebar Styles

Two styles configurable via Profile settings:

1. **Floating** (default): Rounded corners, margin from edges
2. **Docked**: Full-height, no rounded corners, attached to left edge

### Drag and Drop

Implemented HTML5 drag/drop for:
- Notes can be dragged to folders
- Folders can be dragged to other folders
- Drop on root sidebar moves item to root level
- Circular reference prevention for folders

**Key Methods in `stores/wiki.ts`**:
```typescript
isFolderDescendant(targetFolderId: string, parentFolderId: string): boolean
updateNote(id: string, updates: Partial<WikiNote>): Promise<void>
updateFolder(id: string, updates: Partial<WikiFolder>): Promise<void>
```

---

## Development Configuration

### Pagekite/External Tunnel Support

**File**: `nuxt.config.ts`

```typescript
vite: {
  server: {
    allowedHosts: ['lablab.pagekite.me'],
    hmr: false, // Disable HMR for external tunnels
  },
},
```

**Note**: HMR is disabled for external tunnels because WebSocket connections through pagekite can be unreliable. Manual page refresh is required during development with tunnels.

---

## Known Issues & TODOs

### Potential Issues
1. **Wiki Style Preference**: The preference toggle was implemented but may need additional testing. If styles don't switch, check:
   - `useUserPreferences` composable is imported correctly
   - Client plugin is loading
   - localStorage is accessible

### Remaining Work
- [ ] Complete testing of all migrated features
- [ ] Verify API endpoints are all working
- [ ] Test authentication flow end-to-end
- [ ] Mobile responsive testing
- [ ] Performance optimization

---

## File Reference

### New Files Created During Migration

```
nuxt3/
├── composables/
│   └── useUserPreferences.ts      # User preferences with localStorage
├── plugins/
│   └── user-preferences.client.ts # Early preference loading
├── stores/
│   ├── main.ts                    # Main app store
│   ├── wiki.ts                    # Wiki store with drag/drop helpers
│   └── time.ts                    # Time tracking store
├── pages/
│   ├── dashboard/index.vue
│   ├── projects/index.vue
│   ├── projects/[id].vue
│   ├── organizations/index.vue
│   ├── organizations/[id]/
│   ├── wiki/index.vue
│   ├── wiki/[id].vue
│   ├── profile/index.vue
│   └── time/index.vue
└── components/
    ├── wiki/
    │   ├── WikiSidebar.vue
    │   ├── NoteTreeItem.vue
    │   └── FolderTreeItem.vue
    └── organizations/
        ├── OrganizationInfo.vue
        └── OrganizationsList.vue
```

---

## Running the Project

```bash
# Install dependencies
yarn install

# Development server
yarn dev

# With external tunnel (pagekite)
# 1. Start dev server: yarn dev
# 2. Run pagekite: pagekite.py 3000 lablab.pagekite.me

# Build for production
yarn build
yarn preview
```

---

## Recent Session Summary (December 2024)

### UI Changes Made

1. **Wiki Sidebar Floating/Docked Styles**
   - Added CSS grid layouts with `grid-template-columns: 300px 1fr`
   - Floating style: rounded corners (12px), margins from edges
   - Docked style: full-height, attached to left edge, no rounded corners
   - Toggle in Profile settings via SelectButton

2. **Wiki Content Area**
   - Removed background and border from wiki-content area
   - Note editor has 4.5rem total spacing from sidebar (1.5rem gap + 3rem left padding)
   - Clean floating appearance

3. **Font Size Increases**
   - Folders and notes: 0.95rem (up from smaller)
   - Icons: 20px

4. **Drag and Drop Implementation**
   - Notes draggable to folders or root
   - Folders draggable to other folders or root
   - Root-level drop zone on sidebar background
   - Circular reference prevention via `isFolderDescendant()`

### Files Modified in Recent Sessions

```
nuxt3/
├── composables/useUserPreferences.ts  # NEW - User preferences with localStorage
├── plugins/user-preferences.client.ts # NEW - Early preference loading
├── stores/wiki.ts                     # Added isFolderDescendant method
├── pages/
│   ├── wiki/index.vue                 # Added docked/floating class support
│   ├── wiki/[id].vue                  # Added docked/floating, content spacing
│   ├── organizations/index.vue        # Fixed component names
│   └── profile/index.vue              # Added wiki style setting
├── components/
│   ├── wiki/
│   │   ├── WikiSidebar.vue           # Docked styles, root drop zone
│   │   ├── NoteTreeItem.vue          # Draggable notes
│   │   └── FolderTreeItem.vue        # Draggable folders, drop zones
│   └── organizations/
│       ├── OrganizationInfo.vue      # Renamed for correct import
│       └── OrganizationsList.vue     # Renamed from List.vue
└── nuxt.config.ts                     # Added pagekite allowedHosts, disabled HMR
```

### Testing Notes

1. **Wiki Style Toggle**:
   - Setting should persist across page refreshes
   - If it doesn't switch, verify localStorage is accessible
   - Check browser console for preference loading errors

2. **Drag and Drop**:
   - Drag notes to folders, folders to other folders
   - Drag to empty sidebar space to move to root
   - Cannot drag folder into its own descendants

3. **Pagekite/External Access**:
   - HMR is disabled for tunnel reliability
   - Manual page refresh required during development

---

## Migration Checklist for New Pages

When migrating a new page:

1. [ ] Convert Options API to Composition API with `<script setup>`
2. [ ] Replace Vuex with Pinia store actions
3. [ ] Update component imports (remember `pathPrefix: false`)
4. [ ] Replace Bootstrap-Vue components with PrimeVue
5. [ ] Update CSS to match new design system
6. [ ] Test SSR compatibility
7. [ ] Verify API calls work with new auth system
