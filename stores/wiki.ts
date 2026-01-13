import { defineStore } from 'pinia'
import { useDatabase, type DBNote, type DBFolder } from '~/composables/useDatabase'

// Child item in a folder (HyperFolder style)
export interface IFolderChild {
  item: string
  itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
  order: number
  addedAt?: string
  title?: string
  icon?: string
  color?: string
}

// Backlink - tracks what references an item
export interface IBacklink {
  source: string
  sourceType: 'folder' | 'note' | 'card' | 'external'
  sourceUrl?: string
  context?: string
  createdAt?: string
}

export interface IFolder {
  id: string
  _id: string
  name: string
  parent: string | null
  children: IFolderChild[]  // NEW: HyperFolder children array
  icon?: string
  color?: string
  order: number
  organization: string
  uri?: string
  typeUri?: string
  createdAt: string
  updatedAt: string
}

export interface IBlock {
  id: string
  type: 'paragraph' | 'heading' | 'list' | 'todo' | 'code' | 'quote' | 'divider' | 'image'
  content: string
  properties?: Record<string, any>
  children?: IBlock[]
}

export interface INote {
  id: string
  _id: string
  title: string
  type: 'markdown' | 'page'
  content?: string
  blocks?: IBlock[]
  folder: string | null  // DEPRECATED: Keep for backward compatibility
  backlinks: IBacklink[]  // NEW: All incoming references
  icon?: string
  cover?: string
  tags?: string[]
  organization: string
  archived?: boolean
  uri?: string
  typeUri?: string
  createdAt: string
  updatedAt: string
}

interface OrgWikiData {
  folders: IFolder[]
  notes: INote[]
  loadedAt: number | null
}

export interface WikiState {
  byOrg: Record<string, OrgWikiData>
  currentOrgId: string | null
  expandedFolders: Set<string>
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loadingByOrg: Record<string, boolean>
  homeNoteId: string | null
  dashboardNoteIds: string[]
  visitedThisSession: boolean
}

// Convert API/DB note to store format
function toINote(note: any): INote {
  return {
    id: note._id || note.id,
    _id: note._id || note.id,
    title: note.title || 'Sem titulo',
    type: note.type || 'markdown',
    content: note.content,
    blocks: note.blocks,
    folder: note.folder || null,
    backlinks: (note.backlinks || []).map((b: any) => ({
      source: b.source?.toString?.() || b.source,
      sourceType: b.sourceType,
      sourceUrl: b.sourceUrl,
      context: b.context,
      createdAt: b.createdAt,
    })),
    icon: note.icon,
    cover: note.cover,
    tags: note.tags || [],
    organization: note.organization,
    archived: note.archived || false,
    uri: note.uri,
    typeUri: note.typeUri,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  }
}

// Convert API/DB folder to store format
function toIFolder(folder: any): IFolder {
  return {
    id: folder._id || folder.id,
    _id: folder._id || folder.id,
    name: folder.name,
    parent: folder.parent || null,
    children: (folder.children || []).map((c: any) => ({
      item: c.item?.toString?.() || c.item,
      itemType: c.itemType,
      order: c.order || 0,
      addedAt: c.addedAt,
      title: c.title,
      icon: c.icon,
      color: c.color,
    })),
    icon: folder.icon,
    color: folder.color,
    order: folder.order || 0,
    organization: folder.organization,
    uri: folder.uri,
    typeUri: folder.typeUri,
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
  }
}

// Convert store format to DB format
function toDBNote(note: INote): DBNote {
  return {
    _id: note._id,
    organization: note.organization,
    title: note.title,
    content: note.content,
    blocks: note.blocks,
    type: note.type,
    folder: note.folder,
    backlinks: note.backlinks,
    icon: note.icon,
    cover: note.cover,
    tags: note.tags,
    archived: note.archived,
    uri: note.uri,
    typeUri: note.typeUri,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
    _version: 1,
    _cachedAt: Date.now(),
  }
}

function toDBFolder(folder: IFolder): DBFolder {
  return {
    _id: folder._id,
    organization: folder.organization,
    name: folder.name,
    parent: folder.parent,
    children: folder.children,
    icon: folder.icon,
    color: folder.color,
    order: folder.order,
    uri: folder.uri,
    typeUri: folder.typeUri,
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
    _version: 1,
    _cachedAt: Date.now(),
  }
}

export const useWikiStore = defineStore('wiki', {
  state: (): WikiState => ({
    byOrg: {},
    currentOrgId: null,
    expandedFolders: new Set(),
    selectedItem: null,
    loadingByOrg: {},
    homeNoteId: null,
    dashboardNoteIds: [],
    visitedThisSession: false,
  }),

  getters: {
    // Get current org's folders
    folders: (state): IFolder[] => {
      if (!state.currentOrgId) return []
      return state.byOrg[state.currentOrgId]?.folders || []
    },

    // Get current org's notes
    notes: (state): INote[] => {
      if (!state.currentOrgId) return []
      return state.byOrg[state.currentOrgId]?.notes || []
    },

    // Loading state for current org
    loading: (state): boolean => {
      if (!state.currentOrgId) return false
      return state.loadingByOrg[state.currentOrgId] || false
    },

    // Check if cache is stale (5 minutes default)
    isStale: (state) => (orgId: string, maxAge = 5 * 60 * 1000): boolean => {
      const orgData = state.byOrg[orgId]
      if (!orgData?.loadedAt) return true
      return Date.now() - orgData.loadedAt > maxAge
    },

    rootFolders(): IFolder[] {
      return this.folders
        .filter((f: IFolder) => !f.parent)
        .sort((a: IFolder, b: IFolder) => a.order - b.order)
    },

    // Get root notes (not in any folder)
    // Uses folder.children to determine if note is in a folder
    rootNotes(): INote[] {
      // Collect all note IDs that are in folders
      const notesInFolders = new Set<string>()
      for (const folder of this.folders) {
        for (const child of folder.children || []) {
          if (child.itemType === 'note') {
            notesInFolders.add(child.item)
          }
        }
      }
      // Return notes not in any folder
      // Also check legacy folder field for backward compatibility
      return this.notes.filter((n: INote) =>
        !notesInFolders.has(n.id) && !n.folder
      )
    },

    // Get all children of a folder (notes, subfolders, etc.) from folder.children
    getFolderAllChildren() {
      return (folderId: string): IFolderChild[] => {
        const folder = this.folders.find((f: IFolder) => f.id === folderId)
        return (folder?.children || []).sort((a, b) => a.order - b.order)
      }
    },

    // Get subfolder children (folders within a folder)
    getFolderChildren() {
      return (folderId: string): IFolder[] => {
        const folder = this.folders.find((f: IFolder) => f.id === folderId)
        const subfolderIds = (folder?.children || [])
          .filter(c => c.itemType === 'folder')
          .sort((a, b) => a.order - b.order)
          .map(c => c.item)

        return subfolderIds
          .map(id => this.folders.find((f: IFolder) => f.id === id))
          .filter((f): f is IFolder => !!f)
      }
    },

    // Get note children of a folder
    getFolderNotes() {
      return (folderId: string): INote[] => {
        const folder = this.folders.find((f: IFolder) => f.id === folderId)
        const noteIds = (folder?.children || [])
          .filter(c => c.itemType === 'note')
          .sort((a, b) => a.order - b.order)
          .map(c => c.item)

        return noteIds
          .map(id => this.notes.find((n: INote) => n.id === id))
          .filter((n): n is INote => !!n)
      }
    },

    // Get backlinks for a note
    getNoteBacklinks() {
      return (noteId: string): IBacklink[] => {
        const note = this.notes.find((n: INote) => n.id === noteId)
        return note?.backlinks || []
      }
    },

    // Get folders containing a note
    getNoteFolders() {
      return (noteId: string): IFolder[] => {
        return this.folders.filter((f: IFolder) =>
          f.children?.some(c => c.item === noteId && c.itemType === 'note')
        )
      }
    },

    getFolder() {
      return (id: string): IFolder | undefined => {
        return this.folders.find((f: IFolder) => f.id === id)
      }
    },

    getNote() {
      return (id: string): INote | undefined => {
        return this.notes.find((n: INote) => n.id === id)
      }
    },

    folderPath() {
      return (folderId: string | null): IFolder[] => {
        const path: IFolder[] = []
        let currentId = folderId
        while (currentId) {
          const folder = this.folders.find((f: IFolder) => f.id === currentId)
          if (folder) {
            path.unshift(folder)
            currentId = folder.parent
          } else {
            break
          }
        }
        return path
      }
    },
  },

  actions: {
    // Initialize org data structure if needed
    initOrg(orgId: string) {
      if (!this.byOrg[orgId]) {
        this.byOrg[orgId] = {
          folders: [],
          notes: [],
          loadedAt: null,
        }
      }
    },

    // Set current org
    setCurrentOrg(orgId: string) {
      if (this.currentOrgId !== orgId) {
        this.currentOrgId = orgId
        this.expandedFolders = new Set()
        this.selectedItem = null
      }
    },

    // Main load function - follows cards pattern
    async loadAll(orgId: string, force = false) {
      if (!orgId) return

      this.setCurrentOrg(orgId)
      this.initOrg(orgId)

      const orgData = this.byOrg[orgId]
      const hasData = orgData.folders.length > 0 || orgData.notes.length > 0
      const stale = this.isStale(orgId)

      // 1. If no data in store, try IndexedDB first
      if (!hasData) {
        const database = useDatabase()
        const [cachedFolders, cachedNotes] = await Promise.all([
          database.getFolders(orgId),
          database.getNotes(orgId),
        ])

        if (cachedFolders.length > 0 || cachedNotes.length > 0) {
          this.byOrg[orgId] = {
            folders: cachedFolders.map(toIFolder),
            notes: cachedNotes.map(toINote),
            loadedAt: null, // null = cache-only, needs refresh
          }
        }
      }

      // 2. Fetch from server if needed
      const currentHasData = this.byOrg[orgId].folders.length > 0 || this.byOrg[orgId].notes.length > 0

      if (force || stale) {
        if (currentHasData) {
          // Have cached data - refresh in background, don't block
          this.fetchFromApi(orgId)
        } else {
          // No data at all - must wait for server
          await this.fetchFromApi(orgId)
        }
      }
    },

    // Fetch fresh from server
    async fetchFromApi(orgId: string) {
      if (this.loadingByOrg[orgId]) return

      this.loadingByOrg[orgId] = true
      const { getAuthHeader } = useAuth()
      const database = useDatabase()

      try {
        const [apiFolders, apiNotes] = await Promise.all([
          $fetch<any[]>('/api/folders', {
            headers: getAuthHeader(),
            params: { organization: orgId },
          }),
          $fetch<any[]>('/api/notes', {
            headers: getAuthHeader(),
            params: { organization: orgId },
          }),
        ])

        const folders = apiFolders.map(toIFolder)
        const notes = apiNotes.map(toINote)

        // Update reactive state FIRST
        this.byOrg[orgId] = {
          folders,
          notes,
          loadedAt: Date.now(),
        }

        // Save to IndexedDB in background (fire-and-forget)
        Promise.all([
          database.clearOrgFolders(orgId),
          database.clearOrgNotes(orgId),
        ])
          .then(() => Promise.all([
            database.saveFolders(folders.map(toDBFolder)),
            database.saveNotes(notes.map(toDBNote)),
          ]))
          .catch(e => console.error('IndexedDB save error:', e))

      } catch (error) {
        console.error('Error fetching wiki data:', error)
        throw error
      } finally {
        this.loadingByOrg[orgId] = false
      }
    },

    // Fetch a single note by ID and update the store
    async fetchNote(noteId: string): Promise<INote | null> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()

      try {
        const note = await $fetch<any>(`/api/notes/${noteId}`, {
          headers: getAuthHeader(),
        })

        if (note && note.organization) {
          const iNote = toINote(note)
          this.initOrg(note.organization)
          const orgData = this.byOrg[note.organization]
          const existingIndex = orgData.notes.findIndex(n => n.id === noteId)

          if (existingIndex !== -1) {
            orgData.notes.splice(existingIndex, 1, iNote)
          } else {
            orgData.notes.push(iNote)
          }

          // Save to IndexedDB in background
          database.saveNote(toDBNote(iNote)).catch(e => console.error('IndexedDB save error:', e))

          return iNote
        }
        return null
      } catch (error) {
        console.error('Error fetching note:', error)
        return null
      }
    },

    // Create folder with optimistic update
    async createFolder(data: Partial<IFolder>): Promise<IFolder> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = data.organization || this.currentOrgId

      if (!orgId) throw new Error('No organization specified')
      this.initOrg(orgId)

      // Create optimistic folder with temp ID
      const tempId = `temp-${Date.now()}`
      const optimisticFolder: IFolder = {
        id: tempId,
        _id: tempId,
        name: data.name || 'Nova pasta',
        parent: data.parent || null,
        children: [],  // HyperFolder: initialize empty children array
        icon: data.icon,
        color: data.color,
        order: data.order || 0,
        organization: orgId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // 1. Add to reactive state immediately
      this.byOrg[orgId].folders.push(optimisticFolder)

      try {
        // 2. Send to server
        const serverFolder = await $fetch<any>('/api/folders', {
          method: 'POST',
          headers: getAuthHeader(),
          body: data,
        })

        // 3. Replace temp folder with server folder
        const folder = toIFolder(serverFolder)
        const index = this.byOrg[orgId].folders.findIndex(f => f.id === tempId)
        if (index >= 0) {
          this.byOrg[orgId].folders.splice(index, 1, folder)
        }

        // Save to IndexedDB
        database.saveFolder(toDBFolder(folder)).catch(e => console.error('IndexedDB save error:', e))

        return folder
      } catch (error) {
        // Rollback on error
        const index = this.byOrg[orgId].folders.findIndex(f => f.id === tempId)
        if (index >= 0) {
          this.byOrg[orgId].folders.splice(index, 1)
        }
        console.error('Error creating folder:', error)
        throw error
      }
    },

    // Update folder with optimistic update
    async updateFolder(id: string, data: Partial<IFolder>): Promise<IFolder> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = this.currentOrgId

      if (!orgId) throw new Error('No organization set')

      const orgData = this.byOrg[orgId]
      const folders = orgData.folders
      const index = folders.findIndex(f => f.id === id)
      if (index === -1) throw new Error('Folder not found')

      // Store original for rollback
      const original = { ...folders[index] }
      const updatedFolder = { ...original, ...data, updatedAt: new Date().toISOString() }

      // 1. Apply optimistic update - replace entire byOrg entry for GUARANTEED reactivity
      const newFolders = [
        ...folders.slice(0, index),
        updatedFolder,
        ...folders.slice(index + 1)
      ]
      this.byOrg[orgId] = {
        ...orgData,
        folders: newFolders
      }

      try {
        // 2. Send to server
        const serverFolder = await $fetch<any>(`/api/folders/${id}`, {
          method: 'PUT',
          headers: getAuthHeader(),
          body: data,
        })

        // 3. Update with server response - replace entire byOrg entry
        const folder = toIFolder(serverFolder)
        const currentOrgData = this.byOrg[orgId]
        const currentFolders = currentOrgData.folders
        const currentIndex = currentFolders.findIndex(f => f.id === id)
        if (currentIndex !== -1) {
          this.byOrg[orgId] = {
            ...currentOrgData,
            folders: [
              ...currentFolders.slice(0, currentIndex),
              folder,
              ...currentFolders.slice(currentIndex + 1)
            ]
          }
        }

        // Save to IndexedDB
        database.saveFolder(toDBFolder(folder)).catch(e => console.error('IndexedDB save error:', e))

        return folder
      } catch (error) {
        // Rollback on error - replace entire byOrg entry
        const currentOrgData = this.byOrg[orgId]
        const currentFolders = currentOrgData.folders
        const currentIndex = currentFolders.findIndex(f => f.id === id)
        if (currentIndex !== -1) {
          this.byOrg[orgId] = {
            ...currentOrgData,
            folders: [
              ...currentFolders.slice(0, currentIndex),
              original,
              ...currentFolders.slice(currentIndex + 1)
            ]
          }
        }
        console.error('Error updating folder:', error)
        throw error
      }
    },

    // Delete folder with optimistic update
    async deleteFolder(id: string): Promise<void> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = this.currentOrgId

      if (!orgId) throw new Error('No organization set')

      const orgData = this.byOrg[orgId]
      const index = orgData.folders.findIndex(f => f.id === id)
      if (index === -1) return

      const original = orgData.folders[index]

      // 1. Remove optimistically
      orgData.folders.splice(index, 1)

      try {
        // 2. Send to server
        await $fetch(`/api/folders/${id}`, {
          method: 'DELETE',
          headers: getAuthHeader(),
        })

        // Delete from IndexedDB
        database.deleteFolder(id).catch(e => console.error('IndexedDB delete error:', e))

        // Reload notes since they might have been moved
        await this.fetchFromApi(orgId)
      } catch (error) {
        // Rollback on error
        orgData.folders.splice(index, 0, original)
        console.error('Error deleting folder:', error)
        throw error
      }
    },

    // Create note with optimistic update
    async createNote(data: Partial<INote>): Promise<INote> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = data.organization || this.currentOrgId

      if (!orgId) throw new Error('No organization specified')
      this.initOrg(orgId)

      // Create optimistic note with temp ID
      const tempId = `temp-${Date.now()}`
      const optimisticNote: INote = {
        id: tempId,
        _id: tempId,
        title: data.title || 'Sem titulo',
        type: data.type || 'markdown',
        content: data.content,
        blocks: data.blocks,
        folder: data.folder || null,
        backlinks: [],  // HyperFolder: initialize empty backlinks array
        icon: data.icon,
        cover: data.cover,
        tags: data.tags || [],
        organization: orgId,
        archived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // 1. Add to reactive state immediately
      this.byOrg[orgId].notes.push(optimisticNote)

      try {
        // 2. Send to server
        const serverNote = await $fetch<any>('/api/notes', {
          method: 'POST',
          headers: getAuthHeader(),
          body: data,
        })

        // 3. Replace temp note with server note
        const note = toINote(serverNote)
        const index = this.byOrg[orgId].notes.findIndex(n => n.id === tempId)
        if (index >= 0) {
          this.byOrg[orgId].notes.splice(index, 1, note)
        }

        // Save to IndexedDB
        database.saveNote(toDBNote(note)).catch(e => console.error('IndexedDB save error:', e))

        return note
      } catch (error) {
        // Rollback on error
        const index = this.byOrg[orgId].notes.findIndex(n => n.id === tempId)
        if (index >= 0) {
          this.byOrg[orgId].notes.splice(index, 1)
        }
        console.error('Error creating note:', error)
        throw error
      }
    },

    // Update note with optimistic update
    async updateNote(id: string, data: Partial<INote>): Promise<INote> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = this.currentOrgId

      if (!orgId) {
        throw new Error('No organization set')
      }

      const orgData = this.byOrg[orgId]
      const notes = orgData.notes
      const index = notes.findIndex(n => n.id === id)

      if (index === -1) {
        throw new Error('Note not found')
      }

      // Store original for rollback
      const original = { ...notes[index] }
      const updatedNote = { ...original, ...data, updatedAt: new Date().toISOString() }

      // 1. Apply optimistic update - replace entire byOrg entry for GUARANTEED reactivity
      const newNotes = [
        ...notes.slice(0, index),
        updatedNote,
        ...notes.slice(index + 1)
      ]
      this.byOrg[orgId] = {
        ...orgData,
        notes: newNotes
      }

      try {
        // 2. Send to server
        const serverNote = await $fetch<any>(`/api/notes/${id}`, {
          method: 'PUT',
          headers: getAuthHeader(),
          body: data,
        })

        // 3. Update with server response - replace entire byOrg entry
        const note = toINote(serverNote)
        const currentOrgData = this.byOrg[orgId]
        const currentNotes = currentOrgData.notes
        const currentIndex = currentNotes.findIndex(n => n.id === id)
        if (currentIndex !== -1) {
          this.byOrg[orgId] = {
            ...currentOrgData,
            notes: [
              ...currentNotes.slice(0, currentIndex),
              note,
              ...currentNotes.slice(currentIndex + 1)
            ]
          }
        }

        // Save to IndexedDB
        database.saveNote(toDBNote(note)).catch(e => console.error('IndexedDB save error:', e))

        return note
      } catch (error) {
        // Rollback on error - replace entire byOrg entry
        const currentOrgData = this.byOrg[orgId]
        const currentNotes = currentOrgData.notes
        const currentIndex = currentNotes.findIndex(n => n.id === id)
        if (currentIndex !== -1) {
          this.byOrg[orgId] = {
            ...currentOrgData,
            notes: [
              ...currentNotes.slice(0, currentIndex),
              original,
              ...currentNotes.slice(currentIndex + 1)
            ]
          }
        }
        console.error('Error updating note:', error)
        throw error
      }
    },

    // Delete note with optimistic update
    async deleteNote(id: string): Promise<void> {
      const { getAuthHeader } = useAuth()
      const database = useDatabase()
      const orgId = this.currentOrgId

      if (!orgId) throw new Error('No organization set')

      const orgData = this.byOrg[orgId]
      const index = orgData.notes.findIndex(n => n.id === id)
      if (index === -1) return

      const original = orgData.notes[index]

      // 1. Remove optimistically
      orgData.notes.splice(index, 1)

      try {
        // 2. Send to server
        await $fetch(`/api/notes/${id}`, {
          method: 'DELETE',
          headers: getAuthHeader(),
        })

        // Delete from IndexedDB
        database.deleteNote(id).catch(e => console.error('IndexedDB delete error:', e))
      } catch (error) {
        // Rollback on error
        orgData.notes.splice(index, 0, original)
        console.error('Error deleting note:', error)
        throw error
      }
    },

    toggleFolder(id: string) {
      // Create new Set to ensure reactivity triggers
      const newSet = new Set(this.expandedFolders)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      this.expandedFolders = newSet
    },

    expandToNote(noteId: string) {
      const note = this.notes.find(n => n.id === noteId)
      if (note?.folder) {
        const newSet = new Set(this.expandedFolders)
        let currentId: string | null = note.folder
        while (currentId) {
          newSet.add(currentId)
          const folder = this.folders.find(f => f.id === currentId)
          currentId = folder?.parent || null
        }
        this.expandedFolders = newSet
      }
    },

    selectItem(type: 'folder' | 'note', id: string) {
      if (this.selectedItem?.type !== type || this.selectedItem?.id !== id) {
        this.selectedItem = { type, id }
      }
    },

    clearSelection() {
      this.selectedItem = null
    },

    async setHomeNote(noteId: string) {
      this.homeNoteId = noteId
      const orgId = this.currentOrgId
      if (!orgId) return

      // Save to database
      const { user, updateSettings } = useAuth()
      if (user.value) {
        const currentHomeNotes = user.value.settings?.wikiHomeNotes || {}
        await updateSettings({
          wikiHomeNotes: { ...currentHomeNotes, [orgId]: noteId },
        })
      }
    },

    async clearHomeNote() {
      const orgId = this.currentOrgId
      if (!orgId) return

      this.homeNoteId = null

      // Remove from database
      const { user, updateSettings } = useAuth()
      if (user.value) {
        const currentHomeNotes = { ...(user.value.settings?.wikiHomeNotes || {}) }
        delete currentHomeNotes[orgId]
        await updateSettings({
          wikiHomeNotes: currentHomeNotes,
        })
      }
    },

    loadHomeNote(organizationId: string) {
      // Load from user settings (database)
      const { user } = useAuth()
      if (user.value?.settings) {
        const homeNotes = user.value.settings.wikiHomeNotes
        if (homeNotes?.[organizationId]) {
          this.homeNoteId = homeNotes[organizationId]
        }
        const dashboardNotes = user.value.settings.wikiDashboardNotes
        if (dashboardNotes?.[organizationId]) {
          this.dashboardNoteIds = dashboardNotes[organizationId]
        } else {
          this.dashboardNoteIds = []
        }
      }
    },

    async addDashboardNote(noteId: string) {
      if (!this.dashboardNoteIds.includes(noteId)) {
        this.dashboardNoteIds.push(noteId)
        await this.saveDashboardNotes()
      }
    },

    async removeDashboardNote(noteId: string) {
      const index = this.dashboardNoteIds.indexOf(noteId)
      if (index !== -1) {
        this.dashboardNoteIds.splice(index, 1)
        await this.saveDashboardNotes()
      }
    },

    async saveDashboardNotes() {
      const orgId = this.currentOrgId
      if (!orgId) return

      // Save to database
      const { user, updateSettings } = useAuth()
      if (user.value) {
        const currentDashboardNotes = user.value.settings?.wikiDashboardNotes || {}
        await updateSettings({
          wikiDashboardNotes: { ...currentDashboardNotes, [orgId]: this.dashboardNoteIds },
        })
      }
    },

    isDashboardNote(noteId: string): boolean {
      return this.dashboardNoteIds.includes(noteId)
    },

    markVisited() {
      this.visitedThisSession = true
    },

    getHomeNoteId(organizationId: string): string | null {
      const { user } = useAuth()
      return user.value?.settings?.wikiHomeNotes?.[organizationId] || null
    },

    isFolderDescendant(targetFolderId: string, parentFolderId: string): boolean {
      let currentId: string | null = targetFolderId
      while (currentId) {
        const folder = this.folders.find(f => f.id === currentId)
        if (!folder) return false
        if (folder.parent === parentFolderId) return true
        currentId = folder.parent
      }
      return false
    },

    // Move item to a different folder (or root if toFolderId is null)
    async moveItem(
      itemId: string,
      itemType: 'note' | 'folder',
      toFolderId: string | null
    ): Promise<void> {
      const { getAuthHeader } = useAuth()
      const orgId = this.currentOrgId

      if (!orgId) throw new Error('No organization set')

      const orgData = this.byOrg[orgId]

      // Find current folder containing this item
      const fromFolder = orgData.folders.find(f =>
        f.children?.some(c => c.item === itemId)
      )
      const fromFolderId = fromFolder?.id || null

      // Don't move if already in target
      if (fromFolderId === toFolderId) return

      // Get metadata for the item
      let metadata: Partial<IFolderChild> = {}
      if (itemType === 'note') {
        const note = orgData.notes.find(n => n.id === itemId)
        metadata = { title: note?.title, icon: note?.icon }
      } else if (itemType === 'folder') {
        const folder = orgData.folders.find(f => f.id === itemId)
        metadata = { title: folder?.name, icon: folder?.icon, color: folder?.color }
      }

      // Optimistic update: remove from source
      if (fromFolder) {
        fromFolder.children = fromFolder.children?.filter(c => c.item !== itemId) || []
      }

      // Optimistic update: add to target
      if (toFolderId) {
        const toFolder = orgData.folders.find(f => f.id === toFolderId)
        if (toFolder) {
          toFolder.children = [
            ...(toFolder.children || []),
            {
              item: itemId,
              itemType,
              order: toFolder.children?.length || 0,
              addedAt: new Date().toISOString(),
              ...metadata,
            },
          ]
        }
      }

      // Update folder's parent reference for folder moves
      if (itemType === 'folder') {
        const movingFolder = orgData.folders.find(f => f.id === itemId)
        if (movingFolder) {
          movingFolder.parent = toFolderId
        }
      }

      // Update note's folder field (legacy, for backward compatibility)
      if (itemType === 'note') {
        const note = orgData.notes.find(n => n.id === itemId)
        if (note) {
          note.folder = toFolderId
        }
      }

      // Trigger reactivity
      this.byOrg[orgId] = { ...orgData }

      try {
        // Send to server
        await $fetch('/api/items/move', {
          method: 'POST',
          headers: getAuthHeader(),
          body: {
            itemId,
            itemType,
            fromFolderId,
            toFolderId,
          },
        })
      } catch (error) {
        // Rollback on error - refresh from server
        await this.fetchFromApi(orgId)
        throw error
      }
    },

    // Reorder children within a folder
    async reorderChildren(folderId: string, childIds: string[]): Promise<void> {
      const { getAuthHeader } = useAuth()
      const orgId = this.currentOrgId

      if (!orgId) throw new Error('No organization set')

      const folder = this.byOrg[orgId].folders.find(f => f.id === folderId)
      if (!folder) throw new Error('Folder not found')

      // Optimistic update: reorder children
      const reordered = childIds.map((id, index) => {
        const child = folder.children?.find(c => c.item === id)
        if (child) {
          return { ...child, order: index }
        }
        return null
      }).filter((c): c is IFolderChild => c !== null)

      folder.children = reordered
      this.byOrg[orgId] = { ...this.byOrg[orgId] }

      try {
        await $fetch(`/api/folders/${folderId}/children/reorder`, {
          method: 'PUT',
          headers: getAuthHeader(),
          body: { childIds },
        })
      } catch (error) {
        await this.fetchFromApi(orgId)
        throw error
      }
    },
  },
})
