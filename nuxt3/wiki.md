# Wiki Feature - Comprehensive Analysis

## Executive Summary

The Wiki feature allows users to create and organize notes in a hierarchical folder structure. The system supports two note types: markdown notes and block-based pages (Notion-style). This analysis covers every component, API endpoint, database model, and state management pattern.

**CRITICAL FINDING:** The store was recently refactored from simple flat arrays to a per-organization structure (`byOrg`). This refactoring is the likely root cause of the performance issues. See the [Performance Analysis](#performance-analysis) section for details.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Database Models](#database-models)
3. [API Endpoints](#api-endpoints)
4. [Store (State Management)](#store-state-management)
5. [Components](#components)
6. [Pages](#pages)
7. [Data Flow](#data-flow)
8. [Performance Analysis](#performance-analysis)
9. [Known Issues](#known-issues)
10. [Recommendations](#recommendations)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                           Pages                                  │
│  ┌─────────────────────┐    ┌─────────────────────────────────┐ │
│  │   /wiki/index.vue   │    │      /wiki/[id].vue             │ │
│  │   (Landing page)    │    │      (Note editor)              │ │
│  └─────────────────────┘    └─────────────────────────────────┘ │
└───────────────────────────────────────┬─────────────────────────┘
                                        │
┌───────────────────────────────────────▼─────────────────────────┐
│                         Components                               │
│  ┌───────────────┐  ┌─────────────────┐  ┌────────────────────┐ │
│  │  WikiSidebar  │  │ FolderTreeItem  │  │   NoteTreeItem     │ │
│  │  (Main nav)   │  │ (Recursive)     │  │   (Note link)      │ │
│  └───────────────┘  └─────────────────┘  └────────────────────┘ │
└───────────────────────────────────────┬─────────────────────────┘
                                        │
┌───────────────────────────────────────▼─────────────────────────┐
│                       Pinia Store                                │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                     stores/wiki.ts                          │ │
│  │  - byOrg: Record<string, {folders[], notes[], loadedAt}>   │ │
│  │  - currentOrgId, expandedFolders, selectedItem             │ │
│  │  - loadingByOrg: Record<string, boolean>                   │ │
│  └────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────┬─────────────────────────┘
                                        │
┌───────────────────────────────────────▼─────────────────────────┐
│                         API Layer                                │
│  /api/folders (GET, POST)    /api/folders/[id] (GET, PUT, DEL)  │
│  /api/notes (GET, POST)      /api/notes/[id] (GET, PUT, DEL)    │
└───────────────────────────────────────┬─────────────────────────┘
                                        │
┌───────────────────────────────────────▼─────────────────────────┐
│                      MongoDB Models                              │
│            Folder.ts                    Note.ts                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Models

### Folder Model (`server/models/Folder.ts`)

```typescript
interface IFolder {
  organization: ObjectId    // Required - links to Organization
  creator?: ObjectId        // Optional - who created it
  parent?: ObjectId         // Optional - parent folder (null = root)
  name: string              // Required - folder name
  icon?: string             // Optional - defaults to 'pi-folder'
  color?: string            // Optional - custom color
  order: number             // For sorting (default: 0)
  archived: boolean         // Soft delete (default: false)
  createdAt: Date
  updatedAt: Date
}
```

**Virtuals:**
- `children` - Child folders (via `parent` foreign key)
- `notes` - Notes in this folder (via `folder` foreign key)

**Analysis:**
- Uses `parent` reference for hierarchy (adjacency list pattern)
- Hierarchy depth is unlimited
- No cascading delete - deleting a folder orphans children

---

### Note Model (`server/models/Note.ts`)

```typescript
type NoteType = 'markdown' | 'page'

interface IBlock {
  id: string
  type: 'paragraph' | 'heading' | 'list' | 'todo' | 'code' | 'quote' | 'divider' | 'image'
  content: string
  properties?: Record<string, any>
  children?: IBlock[]
}

interface INote {
  organization: ObjectId    // Required
  creator?: ObjectId        // Optional
  folder?: ObjectId         // Optional - null = root level
  project?: ObjectId        // Optional - link to project
  title?: string            // Default: 'Sem titulo'
  type: NoteType            // 'markdown' or 'page'
  content?: string          // For markdown notes
  blocks?: IBlock[]         // For page notes (Notion-style blocks)
  icon?: string
  cover?: string
  tags: string[]            // Default: []
  archived: boolean         // Default: false
  createdAt: Date
  updatedAt: Date
}
```

**Analysis:**
- Two content models: `content` (string) for markdown, `blocks` (array) for pages
- Blocks support nesting via `children` for lists, etc.
- Full content is stored in database (not just metadata)

---

## API Endpoints

### GET /api/folders (`server/api/folders/index.get.ts`)

**Request:**
```
GET /api/folders?organization={orgId}
```

**Response:**
```json
[
  {
    "id": "...",
    "_id": "...",
    "name": "Folder Name",
    "parent": "parentId" | null,
    "icon": "pi-folder",
    "color": "#fff",
    "order": 0,
    "organization": "orgId",
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```

**Analysis:**
- Returns ALL folders for the organization (not paginated)
- Filters out archived folders
- Sorts by `order`, then `name`
- Converts all ObjectIds to strings ✓

---

### POST /api/folders (`server/api/folders/index.post.ts`)

**Request Body:**
```json
{
  "organization": "required",
  "name": "required",
  "parent": "optional",
  "icon": "optional",
  "color": "optional",
  "order": "optional"
}
```

**Analysis:**
- Creates folder with provided data
- Sets `creator` to authenticated user

---

### PUT /api/folders/[id] (`server/api/folders/[id].put.ts`)

**Request Body:**
```json
{
  "name": "optional",
  "parent": "optional",
  "icon": "optional",
  "color": "optional",
  "order": "optional"
}
```

**CRITICAL FIX (Applied):**
```typescript
const ALLOWED_FIELDS = ['name', 'parent', 'icon', 'color', 'order'] as const

const updateData = Object.fromEntries(
  ALLOWED_FIELDS
    .filter(key => key in body)
    .map(key => [key, key === 'parent' ? (body[key] || null) : body[key]])
)
```

**Analysis:**
- Only updates fields that are present in the request body
- This was previously broken - it was overwriting ALL fields even if undefined
- This caused drag-and-drop to break (moving a folder would clear its name)

---

### GET /api/notes (`server/api/notes/index.get.ts`)

**Request:**
```
GET /api/notes?organization={orgId}&folder={folderId}&root=true
```

**Query Parameters:**
- `organization` - Filter by org
- `folder` - Filter by specific folder
- `root=true` - Get only root-level notes (folder=null)

**Response:**
```json
[
  {
    "id": "...",
    "_id": "...",
    "title": "Note Title",
    "type": "markdown" | "page",
    "content": "...",        // Full content returned
    "blocks": [...],         // Full blocks returned
    "folder": "folderId" | null,
    "icon": "...",
    "cover": "...",
    "tags": [...],
    "organization": "orgId",
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```

**Analysis:**
- Returns ALL notes for the organization (including full content)
- Filters out archived notes
- Sorts by `updatedAt` descending
- **POTENTIAL ISSUE:** Returns full `content` and `blocks` for every note

---

### PUT /api/notes/[id] (`server/api/notes/[id].put.ts`)

**Request Body:**
```json
{
  "title": "optional",
  "content": "optional",
  "blocks": "optional",
  "folder": "optional",
  "icon": "optional",
  "cover": "optional",
  "tags": "optional",
  "archived": "optional"
}
```

**Analysis:**
- Only updates fields present in request body ✓
- Uses `$set` for atomic updates
- Properly handles `folder: null` to move to root

---

## Store (State Management)

### Current Structure (`stores/wiki.ts`)

```typescript
interface OrgWikiData {
  folders: IFolder[]
  notes: INote[]
  loadedAt: number | null    // Timestamp when loaded
}

interface WikiState {
  byOrg: Record<string, OrgWikiData>   // Per-org data cache
  currentOrgId: string | null
  expandedFolders: string[]             // Was Set<string> before
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loadingByOrg: Record<string, boolean>
  homeNoteId: string | null
  dashboardNoteIds: string[]
  visitedThisSession: boolean
}
```

### Original Structure (Before Refactor)

```typescript
interface WikiState {
  folders: IFolder[]           // Simple flat array
  notes: INote[]               // Simple flat array
  expandedFolders: Set<string> // O(1) lookup
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loading: boolean             // Single loading state
  homeNoteId: string | null
  dashboardNoteIds: string[]
  visitedThisSession: boolean
}
```

### Key Getters

| Getter | Description |
|--------|-------------|
| `folders` | Returns `state.byOrg[currentOrgId]?.folders \|\| []` |
| `notes` | Returns `state.byOrg[currentOrgId]?.notes \|\| []` |
| `loading` | Returns `state.loadingByOrg[currentOrgId] \|\| false` |
| `rootFolders` | Folders where `parent === null`, sorted by order |
| `rootNotes` | Notes where `folder === null` |
| `getFolderChildren(id)` | Child folders of given folder |
| `getFolderNotes(id)` | Notes in given folder |
| `getFolder(id)` | Find folder by ID |
| `getNote(id)` | Find note by ID |
| `folderPath(id)` | Get folder ancestors (for breadcrumbs) |

### Key Actions

| Action | Description |
|--------|-------------|
| `initOrg(orgId)` | Initialize empty data structure for org |
| `setCurrentOrg(orgId)` | Switch active org, clear expandedFolders |
| `loadFolders(orgId)` | Fetch folders from API |
| `loadNotes(orgId)` | Fetch notes from API |
| `loadAll(orgId)` | Load both, with deduplication |
| `fetchNote(noteId)` | Fetch single note and update store |
| `createFolder/Note` | Create and add to store |
| `updateFolder/Note` | Update via API and update store |
| `deleteFolder/Note` | Delete via API and remove from store |
| `toggleFolder(id)` | Toggle folder expansion |
| `expandToNote(noteId)` | Expand all parent folders to show note |
| `selectItem(type, id)` | Set selected item |
| `setHomeNote(noteId)` | Set home note (persisted to localStorage) |
| `addDashboardNote(noteId)` | Add note to dashboard (persisted) |

### loadAll Implementation

```typescript
async loadAll(organizationId: string) {
  this.setCurrentOrg(organizationId)
  this.initOrg(organizationId)

  // Prevent concurrent loads and skip if already loaded
  if (this.loadingByOrg[organizationId] || this.byOrg[organizationId].loadedAt) {
    return
  }

  this.loadingByOrg[organizationId] = true
  try {
    await Promise.all([
      this.loadFolders(organizationId),
      this.loadNotes(organizationId),
    ])
    this.byOrg[organizationId].loadedAt = Date.now()
  } finally {
    this.loadingByOrg[organizationId] = false
  }
}
```

**Analysis:**
- Prevents concurrent loads ✓
- Skips reload if already loaded (`loadedAt` is set) ✓
- No cache invalidation/TTL implemented

---

## Components

### WikiSidebar (`components/wiki/WikiSidebar.vue`)

**Purpose:** Main navigation sidebar for wiki

**Key Features:**
- Search (filters folders and notes by name)
- Create new folder (inline creation)
- Create new note (modal dialog)
- Folder/note tree rendering
- Drag-and-drop to root level
- Welcome dialog (first visit)

**State:**
```typescript
const loading = computed(() => wikiStore.loading)
const rootFolders = computed(() => wikiStore.rootFolders)
const rootNotes = computed(() => wikiStore.rootNotes)
const hasData = computed(() => wikiStore.notes.length > 0 || wikiStore.folders.length > 0)
```

**Data Loading:**
```typescript
watch(activeOrgId, async (orgId) => {
  if (orgId) {
    await wikiStore.loadAll(orgId)
    wikiStore.loadHomeNote(orgId)
  }
}, { immediate: true })
```

**Analysis:**
- Watches `activeOrgId` and calls `loadAll` when it changes
- `immediate: true` triggers load on mount
- Loading state shows spinner only when no data exists

---

### FolderTreeItem (`components/wiki/FolderTreeItem.vue`)

**Purpose:** Recursive folder tree node

**Props:**
```typescript
props: {
  folder: IFolder
  creatingSubfolder?: boolean
  creatingFolderParentId?: string | null
}
```

**Key Features:**
- Expand/collapse toggle
- Inline folder renaming (double-click)
- Create note/subfolder buttons (shown on hover)
- Drag source (can be dragged)
- Drop target (can receive folders/notes)
- Context menu (TODO)
- SVG folder icon with open/closed states

**Drag & Drop:**
```typescript
function onDragStart(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', JSON.stringify({
    type: 'folder',
    id: props.folder.id,
  }))
}

async function onDrop(event: DragEvent) {
  const data = JSON.parse(event.dataTransfer?.getData('text/plain'))

  // Prevent circular references
  if (data.type === 'folder') {
    const isChild = wikiStore.isFolderDescendant(props.folder.id, data.id)
    if (isChild) return
  }

  if (data.type === 'note') {
    await wikiStore.updateNote(data.id, { folder: props.folder.id })
  } else if (data.type === 'folder') {
    await wikiStore.updateFolder(data.id, { parent: props.folder.id })
  }
}
```

**Analysis:**
- Uses `dragEnterCounter` to handle nested drag events
- Prevents dropping folder into its own descendant
- Updates parent/folder via store action

---

### NoteTreeItem (`components/wiki/NoteTreeItem.vue`)

**Purpose:** Note list item in sidebar

**Props:**
```typescript
props: {
  note: INote
}
```

**Key Features:**
- Link to `/wiki/[id]`
- Home badge (if set as home)
- Dashboard badge (if added to dashboard)
- Context menu (set home, add to dashboard, delete)
- Drag source (can be dragged to folders)

**Analysis:**
- Uses `NuxtLink` for navigation
- Context menu via PrimeVue `Menu` component
- No edit functionality here (editing is on note page)

---

## Pages

### Wiki Index (`pages/wiki/index.vue`)

Not analyzed in this session - likely just a landing page with WikiSidebar.

---

### Note Editor (`pages/wiki/[id].vue`)

**Purpose:** View and edit individual notes

**Key Features:**
1. **Title editing** - Inline input, auto-saves
2. **Breadcrumb** - Shows folder path
3. **Note type indicator** - Markdown or Page
4. **Markdown editor:**
   - View mode (rendered markdown)
   - Edit mode (textarea with toolbar)
   - Live preview toggle
   - Toolbar: bold, italic, code, headings, lists, quotes, links
5. **Block editor:** Separate `BlockEditor` component for page type
6. **Auto-save** - Debounced (500ms)
7. **@ mentions** - Link to other wiki pages
8. **Options menu** - Set as home, add to dashboard, delete

**Data Loading:**
```typescript
async function loadNote() {
  // Show cached version immediately
  const cachedNote = wikiStore.notes.find(n => n.id === noteId.value)
  if (cachedNote) {
    noteData.value = cachedNote
    // ... populate local refs
  }

  // Load wiki data if needed
  if (activeOrgId.value) {
    await wikiStore.loadAll(activeOrgId.value)
  }

  // Fetch fresh data in background
  const fetchedNote = await wikiStore.fetchNote(noteId.value)
  // ... update local refs if changed
}
```

**Analysis:**
- Uses local `noteData` ref for reliable reactivity
- Shows cached data immediately, fetches fresh in background
- Compares JSON-stringified data to avoid unnecessary updates
- `hasEverLoaded` tracks if we've ever loaded data in this session

---

## Data Flow

### Initial Load Flow

```
1. User navigates to /wiki or /wiki/[id]
2. WikiSidebar mounts
3. watch(activeOrgId) triggers with immediate: true
4. wikiStore.loadAll(orgId) called
5. loadAll checks if already loaded (loadedAt)
6. If not loaded:
   a. setCurrentOrg(orgId) - clears expandedFolders
   b. initOrg(orgId) - creates empty structure
   c. Promise.all([loadFolders, loadNotes])
   d. Sets loadedAt timestamp
7. Components re-render with data
```

### Drag-and-Drop Flow

```
1. User drags folder/note
2. onDragStart sets dataTransfer with {type, id}
3. User drops on FolderTreeItem
4. onDrop parses data, validates (no circular refs)
5. Calls wikiStore.updateFolder/Note({parent/folder: targetId})
6. Store action:
   a. Sends PUT request to API
   b. API updates only the `parent` or `folder` field
   c. Returns updated document
   d. Store updates local array with splice()
7. Component re-renders
```

### Note Save Flow

```
1. User types in title/content
2. debouncedSave triggered (500ms delay)
3. saveNote() called
4. wikiStore.updateNote(id, {title, content/blocks})
5. PUT /api/notes/[id] with changed fields
6. API returns updated note
7. Store updates via splice()
8. Local noteData ref updated
9. Save status shown
```

---

## Performance Analysis

### Root Cause: Store Refactoring

**Before (Fast):**
```typescript
state: {
  folders: IFolder[],
  notes: INote[],
  expandedFolders: Set<string>,
  loading: boolean
}
```

**After (Slow):**
```typescript
state: {
  byOrg: Record<string, { folders: [], notes: [], loadedAt }>,
  currentOrgId: string | null,
  expandedFolders: string[],
  loadingByOrg: Record<string, boolean>
}
```

### Issues Introduced by Refactoring

1. **Nested Object Access Overhead**
   - Before: `state.folders`
   - After: `state.byOrg[state.currentOrgId]?.folders || []`
   - Every getter has conditional chaining and nullish coalescing

2. **Array Instead of Set for expandedFolders**
   - Before: `Set<string>` - O(1) lookup with `has()`
   - After: `string[]` - O(n) lookup with `includes()`
   - Checked on every folder render

3. **Multiple Object Allocations**
   - `initOrg` creates new object: `{ folders: [], notes: [], loadedAt: null }`
   - This happens even when switching back to already-loaded org

4. **Reactive Complexity**
   - Pinia has to track nested object changes
   - `byOrg[orgId].folders` mutations may not trigger proper reactivity
   - Using `splice()` helps, but adds complexity

5. **setCurrentOrg Side Effects**
   - Clears `expandedFolders` when switching orgs
   - This causes flicker if you navigate within same org

### API Performance Issues

1. **Full Content in List API**
   - `GET /api/notes` returns full `content` and `blocks`
   - For many notes, this is a lot of data
   - Should return metadata only, fetch content on demand

2. **No Pagination**
   - All folders and notes fetched at once
   - For large wikis, this is slow

### Loading State Issues

The `loading` getter:
```typescript
loading: (state): boolean => {
  if (!state.currentOrgId) return false
  return state.loadingByOrg[state.currentOrgId] || false
}
```

If `currentOrgId` is null, loading returns false even during initial load.

---

## Known Issues

1. **Slow initial load** - byOrg structure adds overhead
2. **expandedFolders uses array** - Should be Set for O(1) lookup
3. **Full content in list API** - Should be metadata only
4. **No cache invalidation** - Data never refreshes after initial load
5. **Folder delete doesn't cascade** - Orphaned notes/folders
6. **No optimistic updates** - Wait for API before UI update
7. **setCurrentOrg clears expandedFolders** - Unnecessary if same org

---

## Recommendations

### High Priority (Performance Fixes)

1. **Revert to Simple State Structure**
   ```typescript
   state: {
     folders: IFolder[],
     notes: INote[],
     currentOrgId: string | null,
     expandedFolders: Set<string>,
     loading: boolean,
     loadedOrgId: string | null  // Track which org is loaded
   }
   ```

2. **Change expandedFolders to Set**
   ```typescript
   expandedFolders: new Set<string>()

   // In toggleFolder:
   if (this.expandedFolders.has(id)) {
     this.expandedFolders.delete(id)
   } else {
     this.expandedFolders.add(id)
   }
   ```

3. **API: Return Metadata Only in List**
   ```typescript
   // GET /api/notes should return:
   return notes.map(note => ({
     id: note._id.toString(),
     title: note.title,
     type: note.type,
     folder: note.folder?.toString() || null,
     icon: note.icon,
     updatedAt: note.updatedAt,
     // NO content or blocks
   }))
   ```

### Medium Priority

4. **Add Cache TTL or Manual Refresh**
   ```typescript
   async loadAll(orgId, force = false) {
     const cached = this.loadedOrgId === orgId
     if (cached && !force) return
     // ... load data
   }
   ```

5. **Don't Clear expandedFolders on Org Switch**
   - Only clear if actually switching to different org

6. **Optimistic Updates for Drag-and-Drop**
   - Update local state immediately
   - Revert on API error

### Low Priority

7. **Paginate Notes API** - For large wikis
8. **Cascade Delete Folders** - Or move children to parent
9. **Virtual Scrolling** - For very long lists

---

## File Reference

| File | Purpose |
|------|---------|
| `server/models/Folder.ts` | Folder schema |
| `server/models/Note.ts` | Note schema |
| `server/api/folders/index.get.ts` | List folders |
| `server/api/folders/index.post.ts` | Create folder |
| `server/api/folders/[id].get.ts` | Get folder |
| `server/api/folders/[id].put.ts` | Update folder |
| `server/api/folders/[id].delete.ts` | Delete folder |
| `server/api/notes/index.get.ts` | List notes |
| `server/api/notes/index.post.ts` | Create note |
| `server/api/notes/[id].get.ts` | Get note |
| `server/api/notes/[id].put.ts` | Update note |
| `server/api/notes/[id].delete.ts` | Delete note |
| `stores/wiki.ts` | Pinia store |
| `components/wiki/WikiSidebar.vue` | Main sidebar |
| `components/wiki/FolderTreeItem.vue` | Folder tree node |
| `components/wiki/NoteTreeItem.vue` | Note list item |
| `pages/wiki/index.vue` | Landing page |
| `pages/wiki/[id].vue` | Note editor |

---

## Conclusion

The wiki feature is architecturally sound but suffered a performance regression during the store refactoring from simple arrays to per-organization data structures. The original design was simpler and faster.

**Key insight from user:** "when there are just pages it load fast, and before the store reworks too" - This confirms the store refactoring is the root cause.

**Recommended immediate action:** Revert to simple state structure while keeping the org-filtering logic at the API level, not in the store structure itself.
