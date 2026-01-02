import { defineStore } from 'pinia'

export interface IFolder {
  id: string
  _id: string
  name: string
  parent: string | null
  icon?: string
  color?: string
  order: number
  organization: string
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
  folder: string | null
  icon?: string
  cover?: string
  tags?: string[]
  organization: string
  archived?: boolean
  createdAt: string
  updatedAt: string
}

export interface WikiState {
  folders: IFolder[]
  notes: INote[]
  expandedFolders: Set<string>
  selectedItem: { type: 'folder' | 'note'; id: string } | null
  loading: boolean
  homeNoteId: string | null
  dashboardNoteIds: string[]
  visitedThisSession: boolean
}

export const useWikiStore = defineStore('wiki', {
  state: (): WikiState => ({
    folders: [],
    notes: [],
    expandedFolders: new Set(),
    selectedItem: null,
    loading: false,
    homeNoteId: null,
    dashboardNoteIds: [],
    visitedThisSession: false,
  }),

  getters: {
    rootFolders: (state): IFolder[] => {
      return state.folders
        .filter(f => !f.parent)
        .sort((a, b) => a.order - b.order)
    },

    rootNotes: (state): INote[] => {
      return state.notes.filter(n => !n.folder)
    },

    getFolderChildren: (state) => {
      return (folderId: string): IFolder[] => {
        return state.folders
          .filter(f => f.parent === folderId)
          .sort((a, b) => a.order - b.order)
      }
    },

    getFolderNotes: (state) => {
      return (folderId: string): INote[] => {
        return state.notes.filter(n => n.folder === folderId)
      }
    },

    getFolder: (state) => {
      return (id: string): IFolder | undefined => {
        return state.folders.find(f => f.id === id)
      }
    },

    getNote: (state) => {
      return (id: string): INote | undefined => {
        return state.notes.find(n => n.id === id)
      }
    },

    folderPath: (state) => {
      return (folderId: string | null): IFolder[] => {
        const path: IFolder[] = []
        let currentId = folderId
        while (currentId) {
          const folder = state.folders.find(f => f.id === currentId)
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
    async loadFolders(organizationId: string) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<IFolder[]>('/api/folders', {
          headers: getAuthHeader(),
          params: { organization: organizationId },
        })
        this.folders = response
      } catch (error) {
        console.error('Error loading folders:', error)
      }
    },

    async loadNotes(organizationId: string) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<INote[]>('/api/notes', {
          headers: getAuthHeader(),
          params: { organization: organizationId },
        })
        this.notes = response
      } catch (error) {
        console.error('Error loading notes:', error)
      }
    },

    async loadAll(organizationId: string) {
      this.loading = true
      await Promise.all([
        this.loadFolders(organizationId),
        this.loadNotes(organizationId),
      ])
      this.loading = false
    },

    async createFolder(data: Partial<IFolder>) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<IFolder>('/api/folders', {
          method: 'POST',
          headers: getAuthHeader(),
          body: data,
        })
        this.folders.push(response)
        return response
      } catch (error) {
        console.error('Error creating folder:', error)
        throw error
      }
    },

    async updateFolder(id: string, data: Partial<IFolder>) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<IFolder>(`/api/folders/${id}`, {
          method: 'PUT',
          headers: getAuthHeader(),
          body: data,
        })
        const index = this.folders.findIndex(f => f.id === id)
        if (index !== -1) {
          this.folders[index] = response
        }
        return response
      } catch (error) {
        console.error('Error updating folder:', error)
        throw error
      }
    },

    async deleteFolder(id: string) {
      const { getAuthHeader } = useAuth()
      try {
        await $fetch(`/api/folders/${id}`, {
          method: 'DELETE',
          headers: getAuthHeader(),
        })
        this.folders = this.folders.filter(f => f.id !== id)
        // Reload notes since they might have been moved
        const orgId = this.folders[0]?.organization || this.notes[0]?.organization
        if (orgId) {
          await this.loadNotes(orgId)
        }
      } catch (error) {
        console.error('Error deleting folder:', error)
        throw error
      }
    },

    async createNote(data: Partial<INote>) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<INote>('/api/notes', {
          method: 'POST',
          headers: getAuthHeader(),
          body: data,
        })
        this.notes.push(response)
        return response
      } catch (error) {
        console.error('Error creating note:', error)
        throw error
      }
    },

    async updateNote(id: string, data: Partial<INote>) {
      const { getAuthHeader } = useAuth()
      try {
        const response = await $fetch<INote>(`/api/notes/${id}`, {
          method: 'PUT',
          headers: getAuthHeader(),
          body: data,
        })
        const index = this.notes.findIndex(n => n.id === id)
        if (index !== -1) {
          this.notes[index] = response
        }
        return response
      } catch (error) {
        console.error('Error updating note:', error)
        throw error
      }
    },

    async deleteNote(id: string) {
      const { getAuthHeader } = useAuth()
      try {
        await $fetch(`/api/notes/${id}`, {
          method: 'DELETE',
          headers: getAuthHeader(),
        })
        this.notes = this.notes.filter(n => n.id !== id)
      } catch (error) {
        console.error('Error deleting note:', error)
        throw error
      }
    },

    toggleFolder(id: string) {
      if (this.expandedFolders.has(id)) {
        this.expandedFolders.delete(id)
      } else {
        this.expandedFolders.add(id)
      }
    },

    expandToNote(noteId: string) {
      const note = this.notes.find(n => n.id === noteId)
      if (note?.folder) {
        // Collect all folders to expand first, then batch update
        const foldersToExpand: string[] = []
        let currentId: string | null = note.folder
        while (currentId) {
          if (!this.expandedFolders.has(currentId)) {
            foldersToExpand.push(currentId)
          }
          const folder = this.folders.find(f => f.id === currentId)
          currentId = folder?.parent || null
        }
        // Only update if there are new folders to expand (single reactive update)
        if (foldersToExpand.length > 0) {
          foldersToExpand.forEach(id => this.expandedFolders.add(id))
        }
      }
    },

    selectItem(type: 'folder' | 'note', id: string) {
      // Only update if actually changed (avoid unnecessary reactivity)
      if (this.selectedItem?.type !== type || this.selectedItem?.id !== id) {
        this.selectedItem = { type, id }
      }
    },

    clearSelection() {
      this.selectedItem = null
    },

    setHomeNote(noteId: string) {
      this.homeNoteId = noteId
      // Persist to localStorage per organization
      const orgId = this.notes.find(n => n.id === noteId)?.organization
      if (orgId && import.meta.client) {
        localStorage.setItem(`wiki_home_${orgId}`, noteId)
      }
    },

    clearHomeNote() {
      if (this.homeNoteId && import.meta.client) {
        const orgId = this.notes.find(n => n.id === this.homeNoteId)?.organization
        if (orgId) {
          localStorage.removeItem(`wiki_home_${orgId}`)
        }
      }
      this.homeNoteId = null
    },

    loadHomeNote(organizationId: string) {
      if (import.meta.client) {
        const savedHomeId = localStorage.getItem(`wiki_home_${organizationId}`)
        if (savedHomeId) {
          this.homeNoteId = savedHomeId
        }
        // Also load dashboard notes (array)
        const savedDashboardIds = localStorage.getItem(`wiki_dashboard_${organizationId}`)
        if (savedDashboardIds) {
          try {
            this.dashboardNoteIds = JSON.parse(savedDashboardIds)
          } catch {
            this.dashboardNoteIds = []
          }
        }
      }
    },

    addDashboardNote(noteId: string) {
      if (!this.dashboardNoteIds.includes(noteId)) {
        this.dashboardNoteIds.push(noteId)
        this.saveDashboardNotes()
      }
    },

    removeDashboardNote(noteId: string) {
      const index = this.dashboardNoteIds.indexOf(noteId)
      if (index !== -1) {
        this.dashboardNoteIds.splice(index, 1)
        this.saveDashboardNotes()
      }
    },

    saveDashboardNotes() {
      const note = this.notes.find(n => this.dashboardNoteIds.includes(n.id))
      const orgId = note?.organization
      if (orgId && import.meta.client) {
        localStorage.setItem(`wiki_dashboard_${orgId}`, JSON.stringify(this.dashboardNoteIds))
      }
    },

    isDashboardNote(noteId: string): boolean {
      return this.dashboardNoteIds.includes(noteId)
    },

    markVisited() {
      this.visitedThisSession = true
    },

    getHomeNoteId(organizationId: string): string | null {
      if (import.meta.client) {
        return localStorage.getItem(`wiki_home_${organizationId}`)
      }
      return null
    },

    // Check if targetFolderId is a descendant of parentFolderId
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
  },
})
