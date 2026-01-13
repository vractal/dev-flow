# Wiki HyperFolder Migration Plan

## Overview

Migrate DevFlow's wiki from a **child-points-to-parent** model to a **parent-holds-children** model inspired by Fractopia's HyperFolders. This enables:

- Items belonging to multiple folders (graph structure)
- Generic backlinks for "what links here" functionality
- Future compatibility with Fractopia/Solid ecosystem
- Support for different item types (notes, links, embeds, cards, etc.)

---

## Current vs. Target Architecture

### Current Model (Child → Parent)

```
Note {
  folder: ObjectId | null    // Points to parent folder
}

Folder {
  parent: ObjectId | null    // Points to parent folder
}
```

**To find notes in folder X:** `notes.filter(n => n.folder === X)`

### Target Model (Parent → Children + Backlinks)

```
Folder {
  parent: ObjectId | null              // Still needed for folder hierarchy
  children: [FolderChild]              // NEW: ordered list of child items
}

FolderChild {
  item: ObjectId                       // Reference to Note/Folder/etc
  itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
  order: number
  addedAt: Date
  // Cached metadata (denormalized for performance)
  title?: string
  icon?: string
}

Note {
  // folder field REMOVED (or deprecated)
  backlinks: [Backlink]                // NEW: all incoming references
}

Backlink {
  source: ObjectId                     // What references this item
  sourceType: 'folder' | 'note' | 'card' | 'external'
  context?: string                     // "child item" | "mentioned in content" | etc
  createdAt: Date
}
```

**To find notes in folder X:** `folder.children.filter(c => c.itemType === 'note')`

---

## Data Model Details

### FolderChild Schema

```typescript
interface FolderChild {
  item: string              // ObjectId as string
  itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
  order: number             // For drag-and-drop reordering
  addedAt: string           // ISO date

  // Cached metadata (updated when source changes)
  title?: string
  icon?: string
  color?: string            // For folders
}
```

**Why cache metadata?**
- Avoid N+1 queries when rendering folder tree
- Display items without loading full documents
- Trade-off: need to keep in sync when source changes

### Backlink Schema

```typescript
interface Backlink {
  source: string            // ID of the thing linking here
  sourceType: 'folder' | 'note' | 'card' | 'external'
  sourceUrl?: string        // For external backlinks
  context?: string          // How it's linked: "child", "mention", "reference"
  createdAt: string
}
```

**Use cases:**
- Folder contains note → backlink with context "child"
- Note A mentions Note B → backlink with context "mention"
- External page links here → backlink with context "external"

### Updated Folder Schema

```typescript
interface IFolder {
  _id: ObjectId
  organization: ObjectId
  creator?: ObjectId

  // Hierarchy (folders can still have parent folders)
  parent?: ObjectId | null

  // NEW: Children of any type
  children: FolderChild[]

  // Metadata
  name: string
  icon?: string
  color?: string
  order: number             // Order within parent folder
  archived: boolean

  createdAt: Date
  updatedAt: Date
}
```

### Updated Note Schema

```typescript
interface INote {
  _id: ObjectId
  organization: ObjectId
  creator?: ObjectId

  // DEPRECATED: folder field (keep for migration, remove later)
  folder?: ObjectId | null

  // NEW: Backlinks
  backlinks: Backlink[]

  // Content
  title: string
  type: 'markdown' | 'page'
  content?: string          // For markdown
  blocks?: IBlock[]         // For page type

  // Metadata
  icon?: string
  cover?: string
  tags: string[]
  archived: boolean

  createdAt: Date
  updatedAt: Date
}
```

---

## Phase 1: Backend Schema Changes

### 1.1 Update Folder Model

**File:** `server/models/Folder.ts`

```typescript
import mongoose, { Schema, Document } from 'mongoose'

const FolderChildSchema = new Schema({
  item: { type: Schema.Types.ObjectId, required: true, refPath: 'children.itemType' },
  itemType: {
    type: String,
    required: true,
    enum: ['note', 'folder', 'link', 'embed', 'card']
  },
  order: { type: Number, default: 0 },
  addedAt: { type: Date, default: Date.now },
  // Cached metadata
  title: String,
  icon: String,
  color: String,
}, { _id: false })

const FolderSchema = new Schema({
  organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  creator: { type: Schema.Types.ObjectId, ref: 'Profile' },
  parent: { type: Schema.Types.ObjectId, ref: 'Folder', default: null },

  // NEW
  children: { type: [FolderChildSchema], default: [] },

  name: { type: String, required: true },
  icon: { type: String, default: 'pi-folder' },
  color: String,
  order: { type: Number, default: 0 },
  archived: { type: Boolean, default: false },
}, { timestamps: true })

// Index for finding folders by child item
FolderSchema.index({ 'children.item': 1 })
```

### 1.2 Update Note Model

**File:** `server/models/Note.ts`

```typescript
const BacklinkSchema = new Schema({
  source: { type: Schema.Types.ObjectId, required: true },
  sourceType: {
    type: String,
    required: true,
    enum: ['folder', 'note', 'card', 'external']
  },
  sourceUrl: String,
  context: String,
  createdAt: { type: Date, default: Date.now },
}, { _id: false })

const NoteSchema = new Schema({
  organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  creator: { type: Schema.Types.ObjectId, ref: 'Profile' },

  // DEPRECATED - keep for migration
  folder: { type: Schema.Types.ObjectId, ref: 'Folder', default: null },

  // NEW
  backlinks: { type: [BacklinkSchema], default: [] },

  title: { type: String, default: 'Sem titulo' },
  type: { type: String, enum: ['markdown', 'page'], default: 'markdown' },
  content: String,
  blocks: [BlockSchema],
  icon: String,
  cover: String,
  tags: { type: [String], default: [] },
  archived: { type: Boolean, default: false },
}, { timestamps: true })

// Index for finding notes by backlink source
NoteSchema.index({ 'backlinks.source': 1 })
```

---

## Phase 2: Migration Script

### 2.1 Migration Strategy

1. Add new fields (`children`, `backlinks`) with defaults
2. Run migration to populate from existing `folder` references
3. Update API to use new fields
4. Eventually deprecate `folder` field

### 2.2 Migration Script

**File:** `server/scripts/migrate-to-hyperfolders.ts`

```typescript
import mongoose from 'mongoose'
import Folder from '../models/Folder'
import Note from '../models/Note'

async function migrateToHyperfolders() {
  console.log('Starting HyperFolder migration...')

  // 1. Migrate notes to folder.children
  const notes = await Note.find({ folder: { $ne: null } })
  console.log(`Found ${notes.length} notes with folder references`)

  for (const note of notes) {
    const folder = await Folder.findById(note.folder)
    if (!folder) {
      console.warn(`Folder ${note.folder} not found for note ${note._id}`)
      continue
    }

    // Add note to folder's children if not already there
    const exists = folder.children.some(c =>
      c.item.toString() === note._id.toString()
    )

    if (!exists) {
      folder.children.push({
        item: note._id,
        itemType: 'note',
        order: folder.children.length,
        addedAt: note.createdAt,
        title: note.title,
        icon: note.icon,
      })
      await folder.save()

      // Add backlink to note
      note.backlinks.push({
        source: folder._id,
        sourceType: 'folder',
        context: 'child',
        createdAt: new Date(),
      })
      await note.save()
    }
  }

  // 2. Migrate subfolders to parent folder.children
  const subfolders = await Folder.find({ parent: { $ne: null } })
  console.log(`Found ${subfolders.length} subfolders`)

  for (const subfolder of subfolders) {
    const parent = await Folder.findById(subfolder.parent)
    if (!parent) continue

    const exists = parent.children.some(c =>
      c.item.toString() === subfolder._id.toString()
    )

    if (!exists) {
      parent.children.push({
        item: subfolder._id,
        itemType: 'folder',
        order: parent.children.length,
        addedAt: subfolder.createdAt,
        title: subfolder.name,
        icon: subfolder.icon,
        color: subfolder.color,
      })
      await parent.save()
    }
  }

  console.log('Migration complete!')
}
```

---

## Phase 3: API Changes

### 3.1 GET /api/folders - Include children

```typescript
// server/api/folders/index.get.ts
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { organization } = query

  const folders = await Folder.find({
    organization,
    archived: { $ne: true }
  })
    .sort({ order: 1, name: 1 })
    .lean()

  return folders.map(folder => ({
    id: folder._id.toString(),
    _id: folder._id.toString(),
    name: folder.name,
    parent: folder.parent?.toString() || null,
    children: folder.children.map(child => ({
      item: child.item.toString(),
      itemType: child.itemType,
      order: child.order,
      title: child.title,
      icon: child.icon,
      color: child.color,
    })),
    icon: folder.icon,
    color: folder.color,
    order: folder.order,
    organization: folder.organization.toString(),
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
  }))
})
```

### 3.2 POST /api/folders/:id/children - Add child to folder

```typescript
// server/api/folders/[id]/children.post.ts
export default defineEventHandler(async (event) => {
  const folderId = event.context.params?.id
  const body = await readBody(event)
  const { item, itemType, order } = body

  const folder = await Folder.findById(folderId)
  if (!folder) throw createError({ statusCode: 404 })

  // Get item metadata for caching
  let metadata = {}
  if (itemType === 'note') {
    const note = await Note.findById(item)
    metadata = { title: note?.title, icon: note?.icon }

    // Add backlink to note
    await Note.findByIdAndUpdate(item, {
      $push: {
        backlinks: {
          source: folderId,
          sourceType: 'folder',
          context: 'child',
          createdAt: new Date(),
        }
      }
    })
  } else if (itemType === 'folder') {
    const subfolder = await Folder.findById(item)
    metadata = { title: subfolder?.name, icon: subfolder?.icon, color: subfolder?.color }
  }

  // Add to children
  folder.children.push({
    item,
    itemType,
    order: order ?? folder.children.length,
    addedAt: new Date(),
    ...metadata,
  })

  await folder.save()
  return folder
})
```

### 3.3 DELETE /api/folders/:id/children/:itemId - Remove child

```typescript
// server/api/folders/[id]/children/[itemId].delete.ts
export default defineEventHandler(async (event) => {
  const { id: folderId, itemId } = event.context.params

  const folder = await Folder.findById(folderId)
  if (!folder) throw createError({ statusCode: 404 })

  const childIndex = folder.children.findIndex(c =>
    c.item.toString() === itemId
  )

  if (childIndex === -1) {
    throw createError({ statusCode: 404, message: 'Child not found' })
  }

  const child = folder.children[childIndex]

  // Remove backlink from item
  if (child.itemType === 'note') {
    await Note.findByIdAndUpdate(itemId, {
      $pull: {
        backlinks: { source: folderId, sourceType: 'folder' }
      }
    })
  }

  // Remove from children
  folder.children.splice(childIndex, 1)
  await folder.save()

  return { success: true }
})
```

### 3.4 PUT /api/folders/:id/children/reorder - Reorder children

```typescript
// server/api/folders/[id]/children/reorder.put.ts
export default defineEventHandler(async (event) => {
  const folderId = event.context.params?.id
  const body = await readBody(event)
  const { childIds } = body  // Ordered array of item IDs

  const folder = await Folder.findById(folderId)
  if (!folder) throw createError({ statusCode: 404 })

  // Reorder children based on provided order
  const reordered = childIds.map((id, index) => {
    const child = folder.children.find(c => c.item.toString() === id)
    if (child) {
      child.order = index
    }
    return child
  }).filter(Boolean)

  folder.children = reordered
  await folder.save()

  return folder
})
```

### 3.5 Move Item Between Folders

```typescript
// server/api/items/move.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { itemId, itemType, fromFolderId, toFolderId, order } = body

  // Remove from source folder (if any)
  if (fromFolderId) {
    await Folder.findByIdAndUpdate(fromFolderId, {
      $pull: { children: { item: itemId } }
    })

    // Remove backlink
    if (itemType === 'note') {
      await Note.findByIdAndUpdate(itemId, {
        $pull: { backlinks: { source: fromFolderId, sourceType: 'folder' } }
      })
    }
  }

  // Add to target folder (if any - null means root)
  if (toFolderId) {
    const toFolder = await Folder.findById(toFolderId)

    // Get metadata
    let metadata = {}
    if (itemType === 'note') {
      const note = await Note.findById(itemId)
      metadata = { title: note?.title, icon: note?.icon }

      // Add backlink
      await Note.findByIdAndUpdate(itemId, {
        $push: {
          backlinks: {
            source: toFolderId,
            sourceType: 'folder',
            context: 'child',
            createdAt: new Date(),
          }
        }
      })
    } else if (itemType === 'folder') {
      const folder = await Folder.findById(itemId)
      metadata = { title: folder?.name, icon: folder?.icon, color: folder?.color }

      // Update folder's parent reference
      await Folder.findByIdAndUpdate(itemId, { parent: toFolderId })
    }

    toFolder.children.push({
      item: itemId,
      itemType,
      order: order ?? toFolder.children.length,
      addedAt: new Date(),
      ...metadata,
    })
    await toFolder.save()
  } else if (itemType === 'folder') {
    // Moving folder to root
    await Folder.findByIdAndUpdate(itemId, { parent: null })
  }

  return { success: true }
})
```

---

## Phase 4: Frontend Store Changes

### 4.1 Updated Interfaces

```typescript
// stores/wiki.ts

interface FolderChild {
  item: string
  itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
  order: number
  addedAt: string
  title?: string
  icon?: string
  color?: string
}

interface Backlink {
  source: string
  sourceType: 'folder' | 'note' | 'card' | 'external'
  sourceUrl?: string
  context?: string
  createdAt: string
}

interface IFolder {
  id: string
  _id: string
  name: string
  parent: string | null
  children: FolderChild[]  // NEW
  icon?: string
  color?: string
  order: number
  organization: string
  createdAt: string
  updatedAt: string
}

interface INote {
  id: string
  _id: string
  title: string
  type: 'markdown' | 'page'
  content?: string
  blocks?: IBlock[]
  // folder: string | null  // DEPRECATED
  backlinks: Backlink[]    // NEW
  icon?: string
  cover?: string
  tags?: string[]
  organization: string
  archived?: boolean
  createdAt: string
  updatedAt: string
}
```

### 4.2 Updated Getters

```typescript
getters: {
  // Get children of a folder (notes, subfolders, etc.)
  getFolderChildren: (state) => (folderId: string): FolderChild[] => {
    const folder = state.byOrg[state.currentOrgId]?.folders.find(f => f.id === folderId)
    return folder?.children?.sort((a, b) => a.order - b.order) || []
  },

  // Get only note children of a folder
  getFolderNotes: (state) => (folderId: string): FolderChild[] => {
    const folder = state.byOrg[state.currentOrgId]?.folders.find(f => f.id === folderId)
    return folder?.children
      ?.filter(c => c.itemType === 'note')
      ?.sort((a, b) => a.order - b.order) || []
  },

  // Get only subfolder children
  getFolderSubfolders: (state) => (folderId: string): FolderChild[] => {
    const folder = state.byOrg[state.currentOrgId]?.folders.find(f => f.id === folderId)
    return folder?.children
      ?.filter(c => c.itemType === 'folder')
      ?.sort((a, b) => a.order - b.order) || []
  },

  // Get root-level folders (no parent)
  rootFolders: (state): IFolder[] => {
    return state.byOrg[state.currentOrgId]?.folders
      ?.filter(f => !f.parent)
      ?.sort((a, b) => a.order - b.order) || []
  },

  // Get root-level notes (not in any folder)
  // This requires checking all folders' children to find notes NOT in any
  rootNotes: (state): INote[] => {
    const allFolders = state.byOrg[state.currentOrgId]?.folders || []
    const notesInFolders = new Set<string>()

    for (const folder of allFolders) {
      for (const child of folder.children || []) {
        if (child.itemType === 'note') {
          notesInFolders.add(child.item)
        }
      }
    }

    return state.byOrg[state.currentOrgId]?.notes
      ?.filter(n => !notesInFolders.has(n.id)) || []
  },

  // Get all backlinks for a note
  getNoteBacklinks: (state) => (noteId: string): Backlink[] => {
    const note = state.byOrg[state.currentOrgId]?.notes.find(n => n.id === noteId)
    return note?.backlinks || []
  },

  // Get folders containing a note
  getNoteFolders: (state) => (noteId: string): IFolder[] => {
    const allFolders = state.byOrg[state.currentOrgId]?.folders || []
    return allFolders.filter(f =>
      f.children?.some(c => c.item === noteId && c.itemType === 'note')
    )
  },
}
```

### 4.3 Updated Actions

```typescript
actions: {
  // Move item to folder (or root if folderId is null)
  async moveItem(itemId: string, itemType: string, toFolderId: string | null) {
    const orgId = this.currentOrgId
    if (!orgId) throw new Error('No organization set')

    // Find current folder containing this item
    const fromFolder = this.byOrg[orgId].folders.find(f =>
      f.children?.some(c => c.item === itemId)
    )

    // Optimistic update
    if (fromFolder) {
      fromFolder.children = fromFolder.children.filter(c => c.item !== itemId)
    }

    if (toFolderId) {
      const toFolder = this.byOrg[orgId].folders.find(f => f.id === toFolderId)
      if (toFolder) {
        // Get metadata from the item
        let metadata = {}
        if (itemType === 'note') {
          const note = this.byOrg[orgId].notes.find(n => n.id === itemId)
          metadata = { title: note?.title, icon: note?.icon }
        } else if (itemType === 'folder') {
          const folder = this.byOrg[orgId].folders.find(f => f.id === itemId)
          metadata = { title: folder?.name, icon: folder?.icon, color: folder?.color }
        }

        toFolder.children = [
          ...(toFolder.children || []),
          {
            item: itemId,
            itemType,
            order: toFolder.children?.length || 0,
            addedAt: new Date().toISOString(),
            ...metadata,
          }
        ]
      }
    }

    // Trigger reactivity
    this.byOrg[orgId] = { ...this.byOrg[orgId] }

    // API call
    try {
      await $fetch('/api/items/move', {
        method: 'POST',
        headers: getAuthHeader(),
        body: {
          itemId,
          itemType,
          fromFolderId: fromFolder?.id || null,
          toFolderId,
        }
      })
    } catch (error) {
      // Rollback on error
      await this.fetchFromApi(orgId)
      throw error
    }
  },

  // Reorder children within a folder
  async reorderChildren(folderId: string, childIds: string[]) {
    const orgId = this.currentOrgId
    if (!orgId) throw new Error('No organization set')

    const folder = this.byOrg[orgId].folders.find(f => f.id === folderId)
    if (!folder) throw new Error('Folder not found')

    // Optimistic update
    const reordered = childIds.map((id, index) => {
      const child = folder.children?.find(c => c.item === id)
      if (child) {
        return { ...child, order: index }
      }
      return null
    }).filter(Boolean)

    folder.children = reordered
    this.byOrg[orgId] = { ...this.byOrg[orgId] }

    // API call
    await $fetch(`/api/folders/${folderId}/children/reorder`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { childIds }
    })
  },

  // Add item to folder
  async addToFolder(folderId: string, itemId: string, itemType: string) {
    // Similar to moveItem but doesn't remove from anywhere
    // Useful when an item can be in multiple folders
  },

  // Remove item from folder (but don't delete it)
  async removeFromFolder(folderId: string, itemId: string) {
    const orgId = this.currentOrgId
    if (!orgId) throw new Error('No organization set')

    const folder = this.byOrg[orgId].folders.find(f => f.id === folderId)
    if (!folder) throw new Error('Folder not found')

    // Optimistic update
    folder.children = folder.children?.filter(c => c.item !== itemId) || []
    this.byOrg[orgId] = { ...this.byOrg[orgId] }

    // API call
    await $fetch(`/api/folders/${folderId}/children/${itemId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    })
  },
}
```

---

## Phase 5: Component Changes

### 5.1 FolderTreeItem.vue

```typescript
// Change from filtering notes by folder field
// OLD:
const folderNotes = computed(() =>
  wikiStore.notes.filter(n => n.folder === props.folder.id)
)

// NEW: Get children directly from folder
const folderChildren = computed(() =>
  props.folder.children?.sort((a, b) => a.order - b.order) || []
)

const noteChildren = computed(() =>
  folderChildren.value.filter(c => c.itemType === 'note')
)

const subfolderChildren = computed(() =>
  folderChildren.value.filter(c => c.itemType === 'folder')
)
```

### 5.2 Updated onDrop Handler

```typescript
function onDrop(event: DragEvent) {
  event.stopPropagation()

  const dataStr = event.dataTransfer?.getData('text/plain')
  if (!dataStr) return

  const data = JSON.parse(dataStr)

  // Expand folder to show dropped item
  if (!isExpanded.value) {
    wikiStore.toggleFolder(props.folder.id)
  }

  // Use new moveItem action
  wikiStore.moveItem(data.id, data.type, props.folder.id)
}
```

### 5.3 Render Children by Type

```vue
<template>
  <div v-if="isExpanded" class="tree-children">
    <!-- Render all children in order -->
    <template v-for="child in folderChildren" :key="child.item">
      <FolderTreeItem
        v-if="child.itemType === 'folder'"
        :folder="getFolderById(child.item)"
      />
      <NoteTreeItem
        v-else-if="child.itemType === 'note'"
        :note="getNoteById(child.item)"
        :cached-title="child.title"
      />
      <!-- Future: other item types -->
    </template>
  </div>
</template>
```

---

## Phase 6: Backlinks Feature

### 6.1 "What Links Here" Component

```vue
<!-- components/wiki/NoteBacklinks.vue -->
<template>
  <div class="backlinks-panel">
    <h4>Linked from</h4>
    <div v-if="backlinks.length === 0" class="empty">
      No backlinks yet
    </div>
    <div v-for="link in backlinks" :key="link.source" class="backlink-item">
      <i :class="getIcon(link.sourceType)" />
      <NuxtLink :to="getLink(link)">
        {{ getTitle(link) }}
      </NuxtLink>
      <span class="context">{{ link.context }}</span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps<{ noteId: string }>()
const wikiStore = useWikiStore()

const backlinks = computed(() => wikiStore.getNoteBacklinks(props.noteId))
</script>
```

### 6.2 Auto-detect Mentions in Content

When saving a note, parse content for `[[Note Title]]` or `@mentions` and automatically create backlinks:

```typescript
// In note save action
async function parseAndUpdateBacklinks(noteId: string, content: string) {
  // Find all [[wiki links]] in content
  const linkPattern = /\[\[([^\]]+)\]\]/g
  const matches = content.matchAll(linkPattern)

  for (const match of matches) {
    const linkedTitle = match[1]
    const linkedNote = notes.find(n => n.title === linkedTitle)

    if (linkedNote) {
      // Add backlink to the linked note
      await addBacklink(linkedNote.id, {
        source: noteId,
        sourceType: 'note',
        context: 'mention',
      })
    }
  }
}
```

---

## Migration Checklist

### Backend
- [ ] Update Folder schema with `children` field
- [ ] Update Note schema with `backlinks` field
- [ ] Add indexes for children.item and backlinks.source
- [ ] Create migration script
- [ ] Run migration on dev database
- [ ] Update GET /api/folders to include children
- [ ] Create POST /api/folders/:id/children
- [ ] Create DELETE /api/folders/:id/children/:itemId
- [ ] Create PUT /api/folders/:id/children/reorder
- [ ] Create POST /api/items/move
- [ ] Test all endpoints

### Frontend
- [ ] Update IFolder interface with children
- [ ] Update INote interface with backlinks
- [ ] Update store getters (getFolderChildren, rootNotes, etc.)
- [ ] Update store actions (moveItem, reorderChildren)
- [ ] Update FolderTreeItem to use folder.children
- [ ] Update NoteTreeItem for cached metadata
- [ ] Update WikiSidebar for root items
- [ ] Update drag-and-drop handlers
- [ ] Add NoteBacklinks component
- [ ] Test all functionality

### Cleanup
- [ ] Verify migration completed successfully
- [ ] Remove deprecated `folder` field usage from frontend
- [ ] Consider removing `folder` field from Note model (or keep for backward compat)
- [ ] Update wiki.md documentation
- [ ] Remove debug console.logs

---

## Future Enhancements (Fractopia Compatibility)

1. **Multiple folder membership** - Item can be in multiple folders
2. **External links** - Link to URLs outside the system
3. **Embeds** - Embed content from other sources
4. **Cards integration** - Kanban cards as folder items
5. **Cross-organization links** - Link to items in other orgs
6. **RDF export** - Export data in Linked Data format
7. **Solid Pod sync** - Sync with Solid Pods for decentralized storage

---

## Timeline Estimate

| Phase | Tasks | Complexity |
|-------|-------|------------|
| Phase 1 | Schema changes | Low |
| Phase 2 | Migration script | Medium |
| Phase 3 | API endpoints | Medium |
| Phase 4 | Store changes | Medium |
| Phase 5 | Component changes | Medium |
| Phase 6 | Backlinks feature | Low |
| Testing & Cleanup | All | Medium |

**Note:** This plan can be implemented incrementally. Phase 1-3 (backend) can be done first, then frontend can be updated gradually while maintaining backward compatibility with the `folder` field.
