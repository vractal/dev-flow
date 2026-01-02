# DevFlow Complete Implementation Plan

## Executive Summary

This document outlines the complete plan for building a robust, offline-first, real-time collaborative system for DevFlow. The implementation includes:

- **Offline-First Architecture** - Full functionality without internet, sync when back online
- **Real-Time Collaboration** - See other users' changes instantly via WebSocket
- **Full Version History** - Track every change, restore any previous version
- **Optimistic Updates** - Instant UI feedback with automatic rollback on failure
- **Smart Conflict Resolution** - Field-level merge with manual override option

**Total Estimated Effort:** 16-22 days

---

## Table of Contents

1. [Phase 0: Foundation](#phase-0-foundation) **(START HERE)**
2. [Current State Analysis](#part-1-current-state-analysis)
3. [Version Control System](#part-2-version-control-system)
4. [Local-First Storage](#part-3-local-first-storage)
5. [Sync Engine](#part-4-sync-engine)
6. [Conflict Resolution](#part-5-conflict-resolution)
7. [Real-Time Collaboration](#part-6-real-time-collaboration)
8. [Version History UI](#part-7-version-history-ui)
9. [Testing Strategy](#part-8-testing-strategy)
10. [Implementation Phases](#part-9-implementation-phases)
11. [Migration Strategy](#part-10-migration-strategy)
12. [Success Metrics](#part-11-success-metrics)
13. [Appendices](#appendices)
14. [Page-by-Page Changes](#appendix-d-page-by-page-changes)

---

# Phase 0: Foundation

**Goal:** Establish Pinia as the single source of truth for ALL data. Components NEVER call $fetch directly - they always go through stores.

**Timeline:** 5-7 days

## What We're Building Now

1. **IndexedDB persistence** using Dexie.js (not full offline-first yet, just caching)
2. **Entity-specific stores** (cards.ts, projects.ts) with backend-agnostic patterns
3. **Basic `_version` field** on server models (not full history yet)
4. **Page migration** - Update all pages to use stores instead of direct $fetch

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Phase 0 Architecture                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Component (Kanban.vue)                                                 │
│       │                                                                 │
│       │ uses                                                            │
│       ▼                                                                 │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Entity Store (stores/entities/cards.ts)                           │  │
│  │   • Reactive state (cardsByOrg)                                   │  │
│  │   • Loading states (loadingByOrg)                                 │  │
│  │   • Getters (cards, cardById, cardsByProject)                     │  │
│  │   • Actions (loadCards, updateCard, createCard, deleteCard)       │  │
│  └────────────────────────────┬─────────────────────────────────────┘  │
│                               │                                         │
│              ┌────────────────┴────────────────┐                        │
│              │                                 │                        │
│              ▼                                 ▼                        │
│  ┌───────────────────────┐       ┌───────────────────────┐             │
│  │ IndexedDB (Dexie)     │       │ Server API            │             │
│  │ (composables/         │       │ (/api/cards)          │             │
│  │  useDatabase.ts)      │       │                       │             │
│  └───────────────────────┘       └───────────────────────┘             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Part 1: IndexedDB Setup with Dexie

### 1.1 Install Dexie

```bash
cd nuxt3
yarn add dexie
```

### 1.2 Create Database Composable

```typescript
// composables/useDatabase.ts

import Dexie, { type Table } from 'dexie'

// Entity interfaces
export interface DBCard {
  _id: string
  organization: string
  project: string | { _id: string; name?: string; color?: string }
  title: string
  status: string
  note?: string
  test_instructions?: string
  members: string[]
  order: number
  archived: boolean
  timeline: boolean
  documents: any[]
  images: any[]
  reviewed: boolean
  due_date?: string
  start_date?: string
  end_date?: string
  time_estimate?: number
  time_spent?: number
  tags: string[]
  _version: number
  _syncStatus: 'synced' | 'pending' | 'conflict'
  _updatedAt: string
  _cachedAt: number
}

export interface DBProject {
  _id: string
  organization: string
  name: string
  slug: string
  color?: string
  description?: string
  _version: number
  _cachedAt: number
}

export interface DBTimeEntry {
  _id: string
  organization: string
  project?: string
  card?: string
  user: string
  description: string
  startTime: string
  endTime?: string
  duration?: number
  tags: string[]
  billable: boolean
  _version: number
  _syncStatus: 'synced' | 'pending' | 'conflict'
  _cachedAt: number
}

export interface DBNote {
  _id: string
  organization: string
  title: string
  content?: string
  type: 'note' | 'page'
  parent?: string
  order: number
  _version: number
  _cachedAt: number
}

export interface DBFolder {
  _id: string
  organization: string
  name: string
  parent?: string
  order: number
  _version: number
  _cachedAt: number
}

// Database class
class DevFlowDB extends Dexie {
  cards!: Table<DBCard>
  projects!: Table<DBProject>
  timeEntries!: Table<DBTimeEntry>
  notes!: Table<DBNote>
  folders!: Table<DBFolder>

  constructor() {
    super('devflow')

    this.version(1).stores({
      cards: '_id, organization, project, status, [organization+archived], [organization+project+archived]',
      projects: '_id, organization, slug',
      timeEntries: '_id, organization, project, card, user, startTime, [organization+user]',
      notes: '_id, organization, parent, [organization+parent]',
      folders: '_id, organization, parent, [organization+parent]'
    })
  }
}

const db = new DevFlowDB()

// Composable
export function useDatabase() {
  // Cards
  async function getCards(orgId: string): Promise<DBCard[]> {
    return db.cards
      .where('organization')
      .equals(orgId)
      .and(card => !card.archived)
      .toArray()
  }

  async function getCard(cardId: string): Promise<DBCard | undefined> {
    return db.cards.get(cardId)
  }

  async function saveCard(card: DBCard): Promise<void> {
    await db.cards.put({ ...card, _cachedAt: Date.now() })
  }

  async function saveCards(cards: DBCard[]): Promise<void> {
    const now = Date.now()
    await db.cards.bulkPut(cards.map(c => ({ ...c, _cachedAt: now })))
  }

  async function deleteCard(cardId: string): Promise<void> {
    await db.cards.delete(cardId)
  }

  async function clearOrgCards(orgId: string): Promise<void> {
    await db.cards.where('organization').equals(orgId).delete()
  }

  // Projects
  async function getProjects(orgId: string): Promise<DBProject[]> {
    return db.projects.where('organization').equals(orgId).toArray()
  }

  async function saveProjects(projects: DBProject[]): Promise<void> {
    const now = Date.now()
    await db.projects.bulkPut(projects.map(p => ({ ...p, _cachedAt: now })))
  }

  async function clearOrgProjects(orgId: string): Promise<void> {
    await db.projects.where('organization').equals(orgId).delete()
  }

  // Time Entries
  async function getTimeEntries(orgId: string, userId?: string): Promise<DBTimeEntry[]> {
    let query = db.timeEntries.where('organization').equals(orgId)
    if (userId) {
      query = db.timeEntries.where('[organization+user]').equals([orgId, userId])
    }
    return query.toArray()
  }

  async function saveTimeEntry(entry: DBTimeEntry): Promise<void> {
    await db.timeEntries.put({ ...entry, _cachedAt: Date.now() })
  }

  async function saveTimeEntries(entries: DBTimeEntry[]): Promise<void> {
    const now = Date.now()
    await db.timeEntries.bulkPut(entries.map(e => ({ ...e, _cachedAt: now })))
  }

  async function deleteTimeEntry(entryId: string): Promise<void> {
    await db.timeEntries.delete(entryId)
  }

  // Notes
  async function getNotes(orgId: string): Promise<DBNote[]> {
    return db.notes.where('organization').equals(orgId).toArray()
  }

  async function getNote(noteId: string): Promise<DBNote | undefined> {
    return db.notes.get(noteId)
  }

  async function saveNote(note: DBNote): Promise<void> {
    await db.notes.put({ ...note, _cachedAt: Date.now() })
  }

  async function saveNotes(notes: DBNote[]): Promise<void> {
    const now = Date.now()
    await db.notes.bulkPut(notes.map(n => ({ ...n, _cachedAt: now })))
  }

  // Folders
  async function getFolders(orgId: string): Promise<DBFolder[]> {
    return db.folders.where('organization').equals(orgId).toArray()
  }

  async function saveFolders(folders: DBFolder[]): Promise<void> {
    const now = Date.now()
    await db.folders.bulkPut(folders.map(f => ({ ...f, _cachedAt: now })))
  }

  // Cache management
  async function isCacheStale(orgId: string, table: 'cards' | 'projects' | 'timeEntries', maxAge = 5 * 60 * 1000): Promise<boolean> {
    const firstItem = await db[table].where('organization').equals(orgId).first()
    if (!firstItem) return true
    return Date.now() - (firstItem._cachedAt || 0) > maxAge
  }

  async function clearAllData(): Promise<void> {
    await Promise.all([
      db.cards.clear(),
      db.projects.clear(),
      db.timeEntries.clear(),
      db.notes.clear(),
      db.folders.clear()
    ])
  }

  return {
    db,
    // Cards
    getCards,
    getCard,
    saveCard,
    saveCards,
    deleteCard,
    clearOrgCards,
    // Projects
    getProjects,
    saveProjects,
    clearOrgProjects,
    // Time Entries
    getTimeEntries,
    saveTimeEntry,
    saveTimeEntries,
    deleteTimeEntry,
    // Notes
    getNotes,
    getNote,
    saveNote,
    saveNotes,
    // Folders
    getFolders,
    saveFolders,
    // Cache
    isCacheStale,
    clearAllData
  }
}
```

---

## Part 2: Refactored Store Architecture

### 2.1 Cards Store

```typescript
// stores/entities/cards.ts

import { defineStore } from 'pinia'
import { useDatabase, type DBCard } from '~/composables/useDatabase'

interface CardState {
  byOrg: Record<string, {
    cards: DBCard[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
}

export const useCardsStore = defineStore('cards', {
  state: (): CardState => ({
    byOrg: {},
    loadingByOrg: {}
  }),

  getters: {
    // Get cards for specific org
    getCards: (state) => (orgId: string): DBCard[] => {
      return state.byOrg[orgId]?.cards || []
    },

    // Get single card
    getCard: (state) => (orgId: string, cardId: string): DBCard | undefined => {
      return state.byOrg[orgId]?.cards.find(c => c._id === cardId)
    },

    // Get cards by project
    getCardsByProject: (state) => (orgId: string, projectId: string): DBCard[] => {
      const cards = state.byOrg[orgId]?.cards || []
      return cards.filter(c => {
        const cardProjectId = typeof c.project === 'string' ? c.project : c.project?._id
        return cardProjectId === projectId
      })
    },

    // Get cards by status
    getCardsByStatus: (state) => (orgId: string, status: string): DBCard[] => {
      const cards = state.byOrg[orgId]?.cards || []
      return cards.filter(c => c.status === status)
    },

    // Loading state
    isLoading: (state) => (orgId: string): boolean => {
      return state.loadingByOrg[orgId] || false
    },

    // Check if cache is stale
    isStale: (state) => (orgId: string, maxAge = 5 * 60 * 1000): boolean => {
      const orgData = state.byOrg[orgId]
      if (!orgData?.loadedAt) return true
      return Date.now() - orgData.loadedAt > maxAge
    }
  },

  actions: {
    // Load cards - shows cached first, then refreshes
    async loadCards(orgId: string, force = false) {
      if (!orgId) return

      const database = useDatabase()

      // 1. Show cached data immediately
      if (!this.byOrg[orgId]) {
        const cached = await database.getCards(orgId)
        if (cached.length > 0) {
          this.byOrg[orgId] = {
            cards: cached,
            loadedAt: null // null indicates cache-only, not fresh
          }
        }
      }

      // 2. Fetch from server if needed
      if (force || this.isStale(orgId)) {
        await this.fetchCards(orgId)
      }
    },

    // Fetch fresh from server
    async fetchCards(orgId: string) {
      if (this.loadingByOrg[orgId]) return

      this.loadingByOrg[orgId] = true
      const database = useDatabase()

      try {
        const cards = await $fetch<DBCard[]>('/api/cards', {
          params: { organizationId: orgId }
        })

        // Add default version/sync fields
        const enrichedCards = cards.map(c => ({
          ...c,
          _version: c._version || 1,
          _syncStatus: 'synced' as const,
          _updatedAt: c._updatedAt || new Date().toISOString()
        }))

        // Save to IndexedDB
        await database.clearOrgCards(orgId)
        await database.saveCards(enrichedCards)

        // Update reactive state
        this.byOrg[orgId] = {
          cards: enrichedCards,
          loadedAt: Date.now()
        }
      } catch (error) {
        console.error('Error fetching cards:', error)
        throw error
      } finally {
        this.loadingByOrg[orgId] = false
      }
    },

    // Create card with optimistic update
    async createCard(orgId: string, cardData: Partial<DBCard>): Promise<DBCard> {
      const database = useDatabase()

      // Create optimistic card with temp ID
      const tempId = `temp-${Date.now()}`
      const optimisticCard: DBCard = {
        _id: tempId,
        organization: orgId,
        project: cardData.project || '',
        title: cardData.title || '',
        status: cardData.status || 'backlog',
        members: cardData.members || [],
        order: cardData.order || 0,
        archived: false,
        timeline: cardData.timeline || false,
        documents: [],
        images: [],
        reviewed: false,
        tags: cardData.tags || [],
        _version: 1,
        _syncStatus: 'pending',
        _updatedAt: new Date().toISOString(),
        _cachedAt: Date.now(),
        ...cardData
      } as DBCard

      // 1. Add to reactive state immediately
      this.addCard(orgId, optimisticCard)

      try {
        // 2. Send to server
        const serverCard = await $fetch<DBCard>('/api/cards', {
          method: 'POST',
          body: cardData
        })

        // 3. Replace temp card with server card
        this.removeCard(orgId, tempId)
        const finalCard = { ...serverCard, _version: 1, _syncStatus: 'synced' as const }
        this.addCard(orgId, finalCard)
        await database.saveCard(finalCard)

        return finalCard
      } catch (error) {
        // Rollback on error
        this.removeCard(orgId, tempId)
        throw error
      }
    },

    // Update card with optimistic update
    async updateCard(orgId: string, cardId: string, updates: Partial<DBCard>): Promise<DBCard> {
      const database = useDatabase()

      const currentCard = this.getCard(orgId, cardId)
      if (!currentCard) throw new Error('Card not found')

      // Store original for rollback
      const original = { ...currentCard }

      // 1. Apply optimistic update
      const optimisticCard: DBCard = {
        ...currentCard,
        ...updates,
        _version: (currentCard._version || 1) + 1,
        _syncStatus: 'pending',
        _updatedAt: new Date().toISOString()
      }

      this.applyCardUpdate(orgId, cardId, optimisticCard)
      await database.saveCard(optimisticCard)

      try {
        // 2. Send to server
        const serverCard = await $fetch<DBCard>(`/api/cards/${cardId}`, {
          method: 'PUT',
          body: updates
        })

        // 3. Update with server response
        const finalCard = { ...serverCard, _syncStatus: 'synced' as const }
        this.applyCardUpdate(orgId, cardId, finalCard)
        await database.saveCard(finalCard)

        return finalCard
      } catch (error) {
        // Rollback on error
        this.applyCardUpdate(orgId, cardId, original)
        await database.saveCard(original)
        throw error
      }
    },

    // Delete card with optimistic update
    async deleteCard(orgId: string, cardId: string): Promise<void> {
      const database = useDatabase()

      const currentCard = this.getCard(orgId, cardId)
      if (!currentCard) return

      // 1. Remove optimistically
      this.removeCard(orgId, cardId)
      await database.deleteCard(cardId)

      try {
        // 2. Send to server
        await $fetch(`/api/cards/${cardId}`, { method: 'DELETE' })
      } catch (error) {
        // Rollback on error
        this.addCard(orgId, currentCard)
        await database.saveCard(currentCard)
        throw error
      }
    },

    // Reorder cards (for drag-drop)
    async reorderCards(orgId: string, updates: Array<{ _id: string; order: number; status?: string }>): Promise<void> {
      const database = useDatabase()

      // Store originals for rollback
      const originals: DBCard[] = []

      // 1. Apply optimistic updates
      for (const update of updates) {
        const card = this.getCard(orgId, update._id)
        if (card) {
          originals.push({ ...card })
          this.applyCardUpdate(orgId, update._id, {
            ...card,
            order: update.order,
            status: update.status || card.status
          })
        }
      }

      try {
        // 2. Send to server
        await $fetch('/api/cards/reorder', {
          method: 'POST',
          body: { updates }
        })

        // 3. Persist to IndexedDB
        for (const update of updates) {
          const card = this.getCard(orgId, update._id)
          if (card) await database.saveCard(card)
        }
      } catch (error) {
        // Rollback
        for (const original of originals) {
          this.applyCardUpdate(orgId, original._id, original)
          await database.saveCard(original)
        }
        throw error
      }
    },

    // Internal: add card to state
    addCard(orgId: string, card: DBCard) {
      if (!this.byOrg[orgId]) {
        this.byOrg[orgId] = { cards: [], loadedAt: null }
      }
      this.byOrg[orgId].cards.push(card)
    },

    // Internal: remove card from state
    removeCard(orgId: string, cardId: string) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return
      const index = orgData.cards.findIndex(c => c._id === cardId)
      if (index >= 0) orgData.cards.splice(index, 1)
    },

    // Internal: apply update to card
    applyCardUpdate(orgId: string, cardId: string, updates: Partial<DBCard>) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return
      const index = orgData.cards.findIndex(c => c._id === cardId)
      if (index >= 0) {
        orgData.cards[index] = { ...orgData.cards[index], ...updates }
      }
    },

    // Clear org data
    clearOrg(orgId: string) {
      delete this.byOrg[orgId]
      delete this.loadingByOrg[orgId]
    }
  }
})
```

### 2.2 Projects Store

```typescript
// stores/entities/projects.ts

import { defineStore } from 'pinia'
import { useDatabase, type DBProject } from '~/composables/useDatabase'

interface ProjectState {
  byOrg: Record<string, {
    projects: DBProject[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
}

export const useProjectsStore = defineStore('projects', {
  state: (): ProjectState => ({
    byOrg: {},
    loadingByOrg: {}
  }),

  getters: {
    getProjects: (state) => (orgId: string): DBProject[] => {
      return state.byOrg[orgId]?.projects || []
    },

    getProject: (state) => (orgId: string, projectId: string): DBProject | undefined => {
      return state.byOrg[orgId]?.projects.find(p => p._id === projectId)
    },

    isLoading: (state) => (orgId: string): boolean => {
      return state.loadingByOrg[orgId] || false
    }
  },

  actions: {
    async loadProjects(orgId: string, force = false) {
      if (!orgId) return

      const database = useDatabase()

      // 1. Show cached first
      if (!this.byOrg[orgId]) {
        const cached = await database.getProjects(orgId)
        if (cached.length > 0) {
          this.byOrg[orgId] = { projects: cached, loadedAt: null }
        }
      }

      // 2. Fetch if stale
      const isStale = !this.byOrg[orgId]?.loadedAt ||
        Date.now() - this.byOrg[orgId].loadedAt! > 5 * 60 * 1000

      if (force || isStale) {
        await this.fetchProjects(orgId)
      }
    },

    async fetchProjects(orgId: string) {
      if (this.loadingByOrg[orgId]) return

      this.loadingByOrg[orgId] = true
      const database = useDatabase()

      try {
        const projects = await $fetch<DBProject[]>('/api/projects', {
          params: { organizationId: orgId }
        })

        const enriched = projects.map(p => ({
          ...p,
          _version: p._version || 1
        }))

        await database.clearOrgProjects(orgId)
        await database.saveProjects(enriched)

        this.byOrg[orgId] = { projects: enriched, loadedAt: Date.now() }
      } catch (error) {
        console.error('Error fetching projects:', error)
        throw error
      } finally {
        this.loadingByOrg[orgId] = false
      }
    },

    async createProject(orgId: string, data: Partial<DBProject>): Promise<DBProject> {
      const database = useDatabase()

      const project = await $fetch<DBProject>('/api/projects', {
        method: 'POST',
        body: { ...data, organization: orgId }
      })

      const enriched = { ...project, _version: 1, _cachedAt: Date.now() }
      this.addProject(orgId, enriched)
      await database.saveProjects([enriched])

      return enriched
    },

    addProject(orgId: string, project: DBProject) {
      if (!this.byOrg[orgId]) {
        this.byOrg[orgId] = { projects: [], loadedAt: null }
      }
      this.byOrg[orgId].projects.push(project)
    },

    clearOrg(orgId: string) {
      delete this.byOrg[orgId]
      delete this.loadingByOrg[orgId]
    }
  }
})
```

### 2.3 Updated Main Store (Backwards Compatible)

```typescript
// stores/main.ts - Updated to delegate to entity stores

import { defineStore } from 'pinia'
import { useCardsStore } from './entities/cards'
import { useProjectsStore } from './entities/projects'

interface Organization {
  _id: string
  name?: string
  description?: string
  avatarUrl?: string
  members: any[]
  matrixRooms: string[]
}

interface MainState {
  organization: Organization | null
  members: any[]
  clientPrepared: boolean
  activeRoom: string | null
  showVideoCall: boolean
  organizationInvite: string | null
}

export const useMainStore = defineStore('main', {
  state: (): MainState => ({
    organization: null,
    members: [],
    clientPrepared: false,
    activeRoom: null,
    showVideoCall: false,
    organizationInvite: null,
  }),

  getters: {
    currentOrganization: (state) => state.organization,
    organizationMembers: (state) => state.members,

    // BACKWARDS COMPATIBLE: Delegate to cards store
    cards(): any[] {
      if (!this.organization) return []
      const cardsStore = useCardsStore()
      return cardsStore.getCards(this.organization._id)
    },

    allCards(): any[] {
      return this.cards
    },

    cardsLoading(): boolean {
      if (!this.organization) return false
      const cardsStore = useCardsStore()
      return cardsStore.isLoading(this.organization._id)
    },

    cardsByProject() {
      return (projectId: string) => {
        if (!this.organization) return []
        const cardsStore = useCardsStore()
        return cardsStore.getCardsByProject(this.organization._id, projectId)
      }
    },

    cardsByStatus() {
      return (status: string) => {
        if (!this.organization) return []
        const cardsStore = useCardsStore()
        return cardsStore.getCardsByStatus(this.organization._id, status)
      }
    },

    // BACKWARDS COMPATIBLE: Delegate to projects store
    projects(): any[] {
      if (!this.organization) return []
      const projectsStore = useProjectsStore()
      return projectsStore.getProjects(this.organization._id)
    },

    allProjects(): any[] {
      return this.projects
    },

    projectsLoading(): boolean {
      if (!this.organization) return false
      const projectsStore = useProjectsStore()
      return projectsStore.isLoading(this.organization._id)
    }
  },

  actions: {
    setOrganization(organization: Organization | null) {
      this.organization = organization
      this.members = organization?.members || []
    },

    async loadOrganization(id: string) {
      try {
        const organization = await $fetch<Organization>(`/api/organizations/${id}`)
        this.setOrganization(organization)
        await this.loadProjects()
      } catch (error) {
        console.error('Error loading organization:', error)
        throw error
      }
    },

    // BACKWARDS COMPATIBLE: Delegate to projects store
    async loadProjects() {
      if (!this.organization) return
      const projectsStore = useProjectsStore()
      await projectsStore.loadProjects(this.organization._id)
    },

    // BACKWARDS COMPATIBLE: Delegate to cards store
    async loadCards() {
      if (!this.organization) return
      const cardsStore = useCardsStore()
      await cardsStore.loadCards(this.organization._id)
    },

    async refreshCards() {
      if (!this.organization) return
      const cardsStore = useCardsStore()
      await cardsStore.fetchCards(this.organization._id)
    },

    // Switch organization - instant UI, background data load
    switchOrganization(organization: Organization) {
      this.setOrganization(organization)
      // Load in background
      this.loadProjects()
      this.loadCards()
    },

    setActiveRoom(roomId: string | null) {
      this.activeRoom = roomId
    },

    setOrganizationInvite(invite: string | null) {
      this.organizationInvite = invite
    },

    startVideoCall() {
      this.showVideoCall = true
    },

    stopVideoCall() {
      this.showVideoCall = false
    },

    clearState() {
      this.organization = null
      this.members = []
      this.activeRoom = null
      this.showVideoCall = false

      // Clear entity stores
      const cardsStore = useCardsStore()
      const projectsStore = useProjectsStore()
      cardsStore.$reset()
      projectsStore.$reset()
    },

    async activateDefaultOrganization() {
      const { user } = useAuth()
      if (!user.value?.organizations?.length) return

      const firstOrgId = user.value.organizations[0]
      if (typeof firstOrgId === 'string') {
        await this.loadOrganization(firstOrgId)
      } else if (firstOrgId?._id) {
        await this.loadOrganization(firstOrgId._id)
      }
    },

    // Backwards compatibility
    setActiveOrganization(organization: Organization) {
      this.switchOrganization(organization)
    }
  }
})
```

---

## Part 3: Page-by-Page Analysis

### Summary Table

| Page | Current Data Access | Required Changes |
|------|---------------------|------------------|
| `pages/index.vue` | None (redirect) | None |
| `pages/login.vue` | `useAuth()` | None |
| `pages/register.vue` | `useAuth()` | None |
| `pages/projects/index.vue` | `mainStore.cards`, `mainStore.projects` | Watch org, use cardsStore |
| `pages/projects/[id].vue` | `mainStore.cardsByProject()` | Watch org, use cardsStore |
| `pages/admin/index.vue` | Direct `$fetch('/api/cards/my')` | **Must fix** - use cardsStore |
| `pages/time/index.vue` | `timeStore` | Update timeStore for IndexedDB |
| `pages/wiki/index.vue` | `wikiStore` | Add loadNotes method |
| `pages/wiki/[id].vue` | Direct `$fetch` for note | **Must fix** - use wikiStore |
| `pages/profile/index.vue` | `useAuth()` | None |
| `pages/settings/index.vue` | `useAuth()`, `useFeatures()` | None |
| `pages/pessoas/index.vue` | `mainStore.organization.members` | None (uses mainStore) |
| `pages/pessoas/[id].vue` | `mainStore.organization.members` | None |
| `pages/organizations/index.vue` | Direct `$fetch` for orgs | Optional - could add orgsStore |
| `pages/organizations/[id]/invite.vue` | Direct `$fetch` | Low priority |
| `pages/chat/[id].vue` | Chat system | Separate (Matrix) |

---

### Detailed Changes

#### `pages/projects/index.vue`

**Current:**
```vue
<script setup>
const cards = computed(() => mainStore.cards)
onMounted(() => {
  if (mainStore.organization) {
    mainStore.loadCards()
  }
})
</script>
```

**Change to:**
```vue
<script setup>
import { useCardsStore } from '~/stores/entities/cards'
import { useProjectsStore } from '~/stores/entities/projects'

const mainStore = useMainStore()
const cardsStore = useCardsStore()
const projectsStore = useProjectsStore()

const orgId = computed(() => mainStore.organization?._id)
const cards = computed(() => orgId.value ? cardsStore.getCards(orgId.value) : [])
const projects = computed(() => orgId.value ? projectsStore.getProjects(orgId.value) : [])
const cardsLoading = computed(() => orgId.value ? cardsStore.isLoading(orgId.value) : false)

// Load when org changes
watch(orgId, async (newOrgId) => {
  if (newOrgId) {
    await Promise.all([
      cardsStore.loadCards(newOrgId),
      projectsStore.loadProjects(newOrgId)
    ])
  }
}, { immediate: true })
</script>
```

---

#### `pages/projects/[id].vue`

**Current:**
```vue
<script setup>
const cards = computed(() => mainStore.cardsByProject(projectId.value))
</script>
```

**Change to:**
```vue
<script setup>
import { useCardsStore } from '~/stores/entities/cards'

const cardsStore = useCardsStore()
const orgId = computed(() => mainStore.organization?._id)
const cards = computed(() => {
  if (!orgId.value) return []
  return cardsStore.getCardsByProject(orgId.value, projectId.value)
})

watch(orgId, async (newOrgId) => {
  if (newOrgId) {
    await cardsStore.loadCards(newOrgId)
  }
}, { immediate: true })
</script>
```

---

#### `pages/admin/index.vue` (Dashboard) - **CRITICAL**

**Current (WRONG - direct $fetch):**
```vue
<script setup>
async function loadCards() {
  const activeOrganizationId = mainStore.organization?._id
  if (!activeOrganizationId) return

  try {
    cards.value = await $fetch('/api/cards/my', {
      headers: getAuthHeader(),
      params: { organization: activeOrganizationId },
    })
  } catch (error) {
    console.error('Error loading cards:', error)
  }
}
</script>
```

**Change to:**
```vue
<script setup>
import { useCardsStore } from '~/stores/entities/cards'

const cardsStore = useCardsStore()
const { user } = useAuth()

const orgId = computed(() => mainStore.organization?._id)
const userId = computed(() => user.value?._id)

// Filter cards to get user's cards
const myCards = computed(() => {
  if (!orgId.value || !userId.value) return { active: [], backlog: [] }

  const allCards = cardsStore.getCards(orgId.value)
  const myCards = allCards.filter(c => c.members?.includes(userId.value))

  return {
    active: myCards.filter(c => c.status === 'developing' || c.status === 'review'),
    backlog: myCards.filter(c => c.status === 'backlog' || c.status === 'todo')
  }
})

// Load cards when org changes
watch(orgId, async (newOrgId) => {
  if (newOrgId) {
    await cardsStore.loadCards(newOrgId)
  }
}, { immediate: true })
</script>

<template>
  <!-- Use myCards.active and myCards.backlog instead of cards.active/cards.backlog -->
</template>
```

**Alternative:** Add `getMyCards` method to cardsStore if filtering in template is complex.

---

#### `pages/wiki/[id].vue` - **CRITICAL**

**Current (WRONG - direct $fetch):**
```vue
<script setup>
async function loadNote() {
  try {
    const noteData = await $fetch(`/api/wiki/${noteId.value}`, {
      headers: getAuthHeader(),
    })
    note.value = noteData
  } catch (error) {
    console.error('Error loading note:', error)
  }
}
</script>
```

**Change to:**
```vue
<script setup>
const wikiStore = useWikiStore()

const note = computed(() => wikiStore.notes.find(n => n.id === noteId.value))

watch([() => wikiStore.notes, noteId], async () => {
  // If note not in store, load it
  if (!note.value && noteId.value) {
    await wikiStore.loadNote(noteId.value)
  }
}, { immediate: true })
</script>
```

**Required:** Add `loadNote(noteId)` method to `stores/wiki.ts`:
```typescript
async loadNote(noteId: string) {
  const { getAuthHeader } = useAuth()
  try {
    const noteData = await $fetch(`/api/wiki/${noteId}`, {
      headers: getAuthHeader()
    })
    // Update or add to notes array
    const index = this.notes.findIndex(n => n.id === noteId)
    if (index >= 0) {
      this.notes[index] = noteData
    } else {
      this.notes.push(noteData)
    }
    return noteData
  } catch (error) {
    console.error('Error loading note:', error)
    throw error
  }
}
```

---

#### `stores/time.ts` Updates

Add IndexedDB persistence:

```typescript
// At the top of fetchEntries action:
async fetchEntries(params: any = {}) {
  const database = useDatabase()
  const orgId = this.organization

  // Show cached immediately
  if (orgId) {
    const cached = await database.getTimeEntries(orgId)
    if (cached.length > 0) {
      this.entries = cached
    }
  }

  // Then fetch fresh
  // ... existing fetch code ...

  // After successful fetch:
  if (orgId) {
    await database.saveTimeEntries(this.entries)
  }
}
```

---

## Part 4: Server-Side Version Tracking

### 4.1 Add `_version` Field to Models

Update each model to include basic version tracking:

```typescript
// server/models/Card.ts - Add to schema

const CardSchema = new mongoose.Schema({
  // ... existing fields ...

  // Version tracking
  _version: { type: Number, default: 1 },
}, {
  timestamps: true // Adds createdAt, updatedAt automatically
})

// Add pre-save hook to increment version
CardSchema.pre('save', function(next) {
  if (!this.isNew) {
    this._version = (this._version || 0) + 1
  }
  next()
})
```

Repeat for:
- `server/models/TimeEntry.ts`
- `server/models/Project.ts`
- `server/models/Note.ts` (if exists)

### 4.2 Add Reorder Endpoint

```typescript
// server/api/cards/reorder.post.ts

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { updates } = body // Array of { _id, order, status? }

  const bulkOps = updates.map((update: any) => ({
    updateOne: {
      filter: { _id: update._id },
      update: {
        $set: {
          order: update.order,
          ...(update.status && { status: update.status })
        },
        $inc: { _version: 1 }
      }
    }
  }))

  await Card.bulkWrite(bulkOps)

  return { success: true, updated: updates.length }
})
```

---

## Part 5: Implementation Checklist

### Day 1-2: Setup & Database
- [ ] Install Dexie: `yarn add dexie`
- [ ] Create `composables/useDatabase.ts`
- [ ] Create `stores/entities/` directory
- [ ] Create `stores/entities/cards.ts`
- [ ] Create `stores/entities/projects.ts`
- [ ] Update `stores/main.ts` to delegate

### Day 3-4: Pages Migration
- [ ] Update `pages/projects/index.vue`
- [ ] Update `pages/projects/[id].vue`
- [ ] Update `pages/admin/index.vue` (**critical**)
- [ ] Update `pages/wiki/[id].vue` (**critical**)
- [ ] Add `loadNote()` to `stores/wiki.ts`

### Day 5: Time Store & Server
- [ ] Update `stores/time.ts` with IndexedDB
- [ ] Add `_version` field to server models
- [ ] Create `/api/cards/reorder.post.ts`

### Day 6-7: Testing & Polish
- [ ] Test org switching
- [ ] Test page refresh (should load from IndexedDB first)
- [ ] Test optimistic updates
- [ ] Test error rollback
- [ ] Fix any edge cases

---

## What's Deferred to Full Implementation

1. **Full version history** - Just basic `_version` increment for now
2. **Conflict resolution** - Server-wins for now
3. **WebSocket real-time** - Not yet
4. **Offline mode** - Cache helps but no true offline
5. **Sync queue** - Direct API calls for now

These will be added in later phases per the original plan.

---

# Original Implementation Plan (Parts 1-11)

The following sections contain the complete offline-first, real-time implementation plan for future phases...

---

## Part 1: Current State Analysis

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                           Current Flow                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  User selects org → switchOrganization() → setOrganization() [sync] │
│                                        ↓                            │
│                         loadProjects() + loadCards() [background]   │
│                                        ↓                            │
│                         API fetch → cardsByOrg[orgId] = { cards }   │
│                                        ↓                            │
│                         Getter returns current org cards            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### What's Working

| Feature | Status | Notes |
|---------|--------|-------|
| Org-scoped cards | ✅ | `cardsByOrg[orgId]` prevents wrong org data |
| Non-blocking switch | ✅ | Instant UI update, data loads in background |
| Loading states | ✅ | `cardsLoading`, `projectsLoading` flags |
| API endpoints | ✅ | Full CRUD for cards, projects |
| Kanban display | ✅ | Receives cards via computed getter |

### What Needs Work

| Issue | Impact | Priority |
|-------|--------|----------|
| No persistence | Full reload on page refresh | High |
| No optimistic updates | Lag after mutations | High |
| No offline support | App unusable without internet | High |
| No real-time sync | Users don't see others' changes | Medium |
| No version history | Can't undo/audit changes | Medium |
| No request cancellation | Race conditions on rapid switches | Medium |
| No test infrastructure | Risk during refactoring | Critical |

### Key Files

```
stores/
├── main.ts          # Main store - org, projects, cards
├── time.ts          # Time tracking store
└── wiki.ts          # Wiki/notes store

composables/
├── useAuth.ts       # Auth state & token
├── useApi.ts        # Fetch wrapper
├── useFeatures.ts   # Feature flags
└── useUserPreferences.ts  # Theme/UI preferences

server/api/cards/
├── index.get.ts     # GET /api/cards
├── index.post.ts    # POST /api/cards
├── [id].get.ts      # GET /api/cards/:id
├── [id].put.ts      # PUT /api/cards/:id
├── [id].delete.ts   # DELETE /api/cards/:id (soft delete)
└── my.get.ts        # GET /api/cards/my

components/
├── Kanban.vue       # Board display
├── KanbanCard.vue   # Card component
└── form/CardForm.vue  # Card create/edit form
```

---

## Part 2: Version Control System

### 2.1 Core Principles

Every entity (Card, TimeEntry, Project, Note, etc.) will have:

1. **Version Number** - Increments on every change
2. **Version History** - Full snapshot of every previous state
3. **Vector Clock** - For distributed conflict detection
4. **Field-Level Timestamps** - Track when each field was last modified

### 2.2 Versioned Entity Schema

```typescript
// Base interface for all versioned entities
interface VersionedEntity {
  _id: string

  // Version control
  _version: number                    // Increments on each change
  _createdAt: Date
  _updatedAt: Date
  _deletedAt: Date | null             // Soft delete timestamp

  // Conflict detection
  _vectorClock: Record<string, number> // { odId: deviceId, version: number }
  _lastModifiedBy: string              // User ID
  _lastModifiedDevice: string          // Device/session ID

  // Field-level tracking
  _fieldVersions: Record<string, {
    version: number
    modifiedAt: Date
    modifiedBy: string
  }>

  // Sync metadata
  _syncStatus: 'synced' | 'pending' | 'conflict'
  _localOnly: boolean                  // True if never synced to server
  _serverVersion?: number              // Last known server version
}

// Card with version control
interface Card extends VersionedEntity {
  organization: string
  project: string
  title: string
  status: string
  note?: string
  test_instructions?: string
  members: string[]
  order: number
  archived: boolean
  timeline: boolean
  documents: Document[]
  images: Image[]
  reviewed: boolean
  due_date?: Date
  start_date?: Date
  end_date?: Date
  time_estimate?: number
  time_spent?: number
  tags: string[]
}

// Time Entry with version control
interface TimeEntry extends VersionedEntity {
  organization: string
  project?: string
  card?: string
  user: string
  description: string
  startTime: Date
  endTime?: Date
  duration?: number  // In seconds
  tags: string[]
  billable: boolean
}
```

### 2.3 Version History Schema

```typescript
// Stored in separate collection/table
interface EntityVersion {
  _id: string                    // Unique version ID
  entityType: 'card' | 'timeEntry' | 'project' | 'note' | 'folder'
  entityId: string               // ID of the entity
  version: number                // Version number

  // Full snapshot of entity at this version
  snapshot: Record<string, any>

  // What changed in this version
  changes: {
    field: string
    oldValue: any
    newValue: any
  }[]

  // Metadata
  createdAt: Date
  createdBy: string              // User ID
  createdByDevice: string        // Device ID
  changeType: 'create' | 'update' | 'delete' | 'restore'
  changeSource: 'local' | 'remote' | 'merge'

  // For merge commits
  mergedFrom?: {
    localVersion: number
    remoteVersion: number
  }
}
```

### 2.4 MongoDB Collections

```javascript
// cards collection - current state only
{
  _id: ObjectId,
  organization: ObjectId,
  project: ObjectId,
  title: "Card title",
  status: "developing",
  // ... other fields

  // Version control fields
  _version: 42,
  _createdAt: ISODate(),
  _updatedAt: ISODate(),
  _deletedAt: null,
  _vectorClock: { "user1-device1": 42, "user2-device2": 38 },
  _lastModifiedBy: ObjectId("user1"),
  _lastModifiedDevice: "device-uuid-123",
  _fieldVersions: {
    "title": { version: 40, modifiedAt: ISODate(), modifiedBy: "user1" },
    "status": { version: 42, modifiedAt: ISODate(), modifiedBy: "user2" },
    "note": { version: 35, modifiedAt: ISODate(), modifiedBy: "user1" }
  }
}

// card_versions collection - full history
{
  _id: ObjectId,
  entityType: "card",
  entityId: ObjectId("card-id"),
  version: 42,
  snapshot: { /* full card state at version 42 */ },
  changes: [
    { field: "status", oldValue: "todo", newValue: "developing" }
  ],
  createdAt: ISODate(),
  createdBy: ObjectId("user2"),
  createdByDevice: "device-uuid-456",
  changeType: "update",
  changeSource: "local"
}

// Indexes
db.cards.createIndex({ organization: 1, archived: 1, order: 1 })
db.cards.createIndex({ organization: 1, project: 1, archived: 1 })
db.card_versions.createIndex({ entityId: 1, version: -1 })
db.card_versions.createIndex({ entityId: 1, createdAt: -1 })
db.card_versions.createIndex({ createdBy: 1, createdAt: -1 })
```

---

## Part 3: Local-First Storage

### 3.1 IndexedDB Schema (Using Dexie.js)

```typescript
import Dexie, { Table } from 'dexie'

interface DevFlowDB extends Dexie {
  cards: Table<Card>
  cardVersions: Table<EntityVersion>
  timeEntries: Table<TimeEntry>
  timeEntryVersions: Table<EntityVersion>
  projects: Table<Project>
  projectVersions: Table<EntityVersion>
  syncQueue: Table<SyncOperation>
  syncMetadata: Table<SyncMetadata>
}

const db = new Dexie('devflow') as DevFlowDB

db.version(1).stores({
  // Current state tables
  cards: '_id, organization, project, status, [organization+archived], [organization+project+archived]',
  timeEntries: '_id, organization, project, card, user, startTime, [organization+user+startTime]',
  projects: '_id, organization, slug',

  // Version history tables
  cardVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',
  timeEntryVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',
  projectVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',

  // Sync infrastructure
  syncQueue: '_id, entityType, entityId, status, createdAt, [status+createdAt]',
  syncMetadata: 'key'
})
```

### 3.2 Offline Storage Composable

```typescript
// composables/useOfflineStorage.ts

export function useOfflineStorage() {
  const isHydrated = ref(false)

  async function getCards(orgId: string): Promise<Card[]> {
    return await db.cards
      .where('organization')
      .equals(orgId)
      .and(card => !card.archived && !card._deletedAt)
      .toArray()
  }

  async function saveCard(card: Card): Promise<void> {
    await db.cards.put(card)
  }

  async function saveCardVersion(version: EntityVersion): Promise<void> {
    await db.cardVersions.add(version)
  }

  async function getCardHistory(cardId: string, limit = 50): Promise<EntityVersion[]> {
    return await db.cardVersions
      .where('entityId')
      .equals(cardId)
      .reverse()
      .limit(limit)
      .toArray()
  }

  async function clearOrgData(orgId: string): Promise<void> {
    await db.cards.where('organization').equals(orgId).delete()
  }

  async function hydrate(): Promise<void> {
    // Called on app start to load IndexedDB data into Pinia
    isHydrated.value = true
  }

  return {
    db,
    isHydrated,
    getCards,
    saveCard,
    saveCardVersion,
    getCardHistory,
    clearOrgData,
    hydrate
  }
}
```

### 3.3 Store Architecture

```typescript
// stores/cards.ts

interface CardState {
  // Data per organization (reactive, from IndexedDB)
  byOrg: Record<string, {
    cards: Card[]
    loadedAt: number | null
    version: number
  }>

  // Loading state per organization
  loadingByOrg: Record<string, boolean>

  // Sync state
  syncStatus: 'idle' | 'syncing' | 'offline' | 'error'
  pendingCount: number

  // Request abort controllers
  abortControllers: Map<string, AbortController>
}

export const useCardsStore = defineStore('cards', {
  state: (): CardState => ({
    byOrg: {},
    loadingByOrg: {},
    syncStatus: 'idle',
    pendingCount: 0,
    abortControllers: new Map()
  }),

  getters: {
    cards: (state) => (orgId: string): Card[] => {
      return state.byOrg[orgId]?.cards || []
    },

    cardById: (state) => (cardId: string, orgId: string): Card | undefined => {
      return state.byOrg[orgId]?.cards.find(c => c._id === cardId)
    },

    cardsByProject: (state) => (projectId: string, orgId: string): Card[] => {
      return state.byOrg[orgId]?.cards.filter(c => c.project === projectId) || []
    },

    isLoading: (state) => (orgId: string): boolean => {
      return state.loadingByOrg[orgId] || false
    },

    isStale: (state) => (orgId: string, maxAge = 5 * 60 * 1000): boolean => {
      const orgData = state.byOrg[orgId]
      if (!orgData?.loadedAt) return true
      return Date.now() - orgData.loadedAt > maxAge
    },

    hasPendingChanges: (state): boolean => {
      return state.pendingCount > 0
    }
  },

  actions: {
    // Load cards - shows cached immediately, refreshes if stale
    async loadCards(orgId: string, force = false) {
      const storage = useOfflineStorage()

      // 1. Show cached data immediately
      const cached = await storage.getCards(orgId)
      if (cached.length > 0) {
        this.byOrg[orgId] = {
          cards: cached,
          loadedAt: this.byOrg[orgId]?.loadedAt || null,
          version: this.byOrg[orgId]?.version || 0
        }
      }

      // 2. Refresh from server if online and stale
      const { isOnline } = useNetwork()
      if (isOnline.value && (force || this.isStale(orgId))) {
        await this.fetchCards(orgId)
      }
    },

    // Fetch from server
    async fetchCards(orgId: string) {
      // Cancel pending request
      this.abortControllers.get(orgId)?.abort()

      const controller = new AbortController()
      this.abortControllers.set(orgId, controller)
      this.loadingByOrg[orgId] = true

      try {
        const cards = await $fetch<Card[]>('/api/cards', {
          params: { organizationId: orgId },
          signal: controller.signal
        })

        // Save to IndexedDB
        const storage = useOfflineStorage()
        await db.transaction('rw', db.cards, async () => {
          // Clear old cards for this org
          await db.cards.where('organization').equals(orgId).delete()
          // Add new cards
          await db.cards.bulkAdd(cards)
        })

        // Update reactive state
        this.byOrg[orgId] = {
          cards,
          loadedAt: Date.now(),
          version: (this.byOrg[orgId]?.version || 0) + 1
        }
      } catch (error: any) {
        if (error.name === 'AbortError') return
        throw error
      } finally {
        this.loadingByOrg[orgId] = false
        this.abortControllers.delete(orgId)
      }
    },

    // Update card with optimistic update
    async updateCard(cardId: string, updates: Partial<Card>, orgId: string) {
      const storage = useOfflineStorage()
      const syncEngine = useSyncEngine()

      // Get current card
      const card = this.cardById(cardId, orgId)
      if (!card) throw new Error('Card not found')

      // Store original for rollback
      const original = { ...card }
      const newVersion = card._version + 1

      // Calculate field versions
      const fieldVersions = { ...card._fieldVersions }
      const changes: Array<{ field: string; oldValue: any; newValue: any }> = []

      for (const [field, value] of Object.entries(updates)) {
        if (field.startsWith('_')) continue
        if (card[field] !== value) {
          fieldVersions[field] = {
            version: newVersion,
            modifiedAt: new Date(),
            modifiedBy: useAuth().user.value?._id || ''
          }
          changes.push({ field, oldValue: card[field], newValue: value })
        }
      }

      // 1. Apply optimistic update
      const optimisticCard: Card = {
        ...card,
        ...updates,
        _version: newVersion,
        _updatedAt: new Date(),
        _fieldVersions: fieldVersions,
        _syncStatus: 'pending'
      }

      this.applyLocalUpdate(orgId, cardId, optimisticCard)

      // 2. Save to IndexedDB
      await storage.saveCard(optimisticCard)

      // 3. Save version history locally
      await storage.saveCardVersion({
        _id: `${cardId}-v${newVersion}`,
        entityType: 'card',
        entityId: cardId,
        version: newVersion,
        snapshot: optimisticCard,
        changes,
        createdAt: new Date(),
        createdBy: useAuth().user.value?._id || '',
        createdByDevice: useDeviceId().value,
        changeType: 'update',
        changeSource: 'local'
      })

      // 4. Queue sync operation
      await syncEngine.queueOperation({
        entityType: 'card',
        entityId: cardId,
        organizationId: orgId,
        operationType: 'update',
        payload: updates,
        baseVersion: card._version,
        localVersion: newVersion
      })

      // 5. Attempt immediate sync if online
      const { isOnline } = useNetwork()
      if (isOnline.value) {
        try {
          await syncEngine.processQueue()
        } catch (error) {
          // Sync failed - will retry later
          console.warn('Sync failed, will retry:', error)
        }
      }
    },

    // Apply local update to reactive state
    applyLocalUpdate(orgId: string, cardId: string, card: Card) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return

      const index = orgData.cards.findIndex(c => c._id === cardId)
      if (index >= 0) {
        orgData.cards[index] = card
      }
    },

    // Apply remote update (from WebSocket)
    applyRemoteUpdate(orgId: string, cardId: string, updates: Partial<Card>) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return

      const index = orgData.cards.findIndex(c => c._id === cardId)
      if (index >= 0) {
        orgData.cards[index] = { ...orgData.cards[index], ...updates }
      }
    },

    // Rollback to original state
    rollbackUpdate(orgId: string, cardId: string, original: Card) {
      this.applyLocalUpdate(orgId, cardId, original)
    },

    // Add new card
    addCard(orgId: string, card: Card) {
      if (!this.byOrg[orgId]) {
        this.byOrg[orgId] = { cards: [], loadedAt: null, version: 0 }
      }
      this.byOrg[orgId].cards.push(card)
    },

    // Remove card
    removeCard(orgId: string, cardId: string) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return

      const index = orgData.cards.findIndex(c => c._id === cardId)
      if (index >= 0) {
        orgData.cards.splice(index, 1)
      }
    }
  }
})
```

---

## Part 4: Sync Engine

### 4.1 Sync Queue Entry

```typescript
interface SyncOperation {
  _id: string
  entityType: 'card' | 'timeEntry' | 'project' | 'note'
  entityId: string
  organizationId: string
  operationType: 'create' | 'update' | 'delete'
  payload: Record<string, any>
  baseVersion: number
  localVersion: number
  status: 'pending' | 'syncing' | 'synced' | 'conflict' | 'failed'
  createdAt: Date
  createdBy: string
  deviceId: string
  attempts: number
  lastAttempt?: Date
  lastError?: string
  conflictResolution?: {
    strategy: 'local-wins' | 'server-wins' | 'merge' | 'manual'
    resolvedAt: Date
    resolvedBy: string
  }
}
```

### 4.2 Sync Engine Implementation

```typescript
// composables/useSyncEngine.ts

export function useSyncEngine() {
  const isProcessing = ref(false)
  const pendingCount = ref(0)

  async function queueOperation(op: Omit<SyncOperation, '_id' | 'status' | 'createdAt' | 'createdBy' | 'deviceId' | 'attempts'>): Promise<void> {
    const operation: SyncOperation = {
      ...op,
      _id: generateUUID(),
      status: 'pending',
      createdAt: new Date(),
      createdBy: useAuth().user.value?._id || '',
      deviceId: useDeviceId().value,
      attempts: 0
    }

    await db.syncQueue.add(operation)
    pendingCount.value++
  }

  async function processQueue(): Promise<void> {
    if (isProcessing.value) return

    const { isOnline } = useNetwork()
    if (!isOnline.value) return

    isProcessing.value = true

    try {
      const pending = await db.syncQueue
        .where('status')
        .anyOf(['pending', 'failed'])
        .and(op => op.attempts < 5)
        .sortBy('createdAt')

      for (const operation of pending) {
        await processOperation(operation)
      }
    } finally {
      isProcessing.value = false
      pendingCount.value = await db.syncQueue.where('status').equals('pending').count()
    }
  }

  async function processOperation(operation: SyncOperation): Promise<void> {
    await db.syncQueue.update(operation._id, {
      status: 'syncing',
      attempts: operation.attempts + 1,
      lastAttempt: new Date()
    })

    try {
      const result = await sendToServer(operation)

      // Update local entity with server response
      await reconcileWithServer(operation, result)

      // Mark as synced
      await db.syncQueue.update(operation._id, { status: 'synced' })

    } catch (error: any) {
      if (error.status === 409) {
        // Conflict detected
        await handleConflict(operation, error.data)
      } else {
        // Other error
        await db.syncQueue.update(operation._id, {
          status: 'failed',
          lastError: error.message
        })
      }
    }
  }

  async function sendToServer(operation: SyncOperation): Promise<any> {
    const endpoint = `/api/${operation.entityType}s`

    switch (operation.operationType) {
      case 'create':
        return await $fetch(endpoint, {
          method: 'POST',
          body: {
            ...operation.payload,
            _clientId: operation._id,
            _baseVersion: operation.baseVersion
          }
        })

      case 'update':
        return await $fetch(`${endpoint}/${operation.entityId}`, {
          method: 'PUT',
          body: {
            ...operation.payload,
            _baseVersion: operation.baseVersion,
            _expectedVersion: operation.localVersion
          }
        })

      case 'delete':
        return await $fetch(`${endpoint}/${operation.entityId}`, {
          method: 'DELETE',
          body: { _baseVersion: operation.baseVersion }
        })
    }
  }

  async function reconcileWithServer(operation: SyncOperation, serverData: any): Promise<void> {
    const storage = useOfflineStorage()

    // Update local entity with server's canonical version
    await storage.saveCard({
      ...serverData,
      _syncStatus: 'synced',
      _serverVersion: serverData._version
    })

    // Update reactive state
    const cardsStore = useCardsStore()
    cardsStore.applyLocalUpdate(operation.organizationId, operation.entityId, serverData)
  }

  // Watch for online status
  const { isOnline } = useNetwork()
  watch(isOnline, async (online, wasOnline) => {
    if (online && !wasOnline) {
      // Just came back online - process queue
      await processQueue()
    }
  })

  return {
    isProcessing,
    pendingCount,
    queueOperation,
    processQueue
  }
}
```

---

## Part 5: Conflict Resolution

### 5.1 Conflict Types

```typescript
enum ConflictType {
  CONCURRENT_EDIT = 'concurrent_edit',   // Same entity modified by multiple users
  EDIT_DELETE = 'edit_delete',           // Entity deleted while we edited it
  DELETE_EDIT = 'delete_edit',           // We deleted entity another user edited
  ORPHANED = 'orphaned',                 // Parent entity was deleted
  ORDER_CONFLICT = 'order_conflict'      // Order conflict in drag-drop
}

interface Conflict {
  _id: string
  type: ConflictType
  entityType: EntityType
  entityId: string
  localVersion: EntityVersion
  serverVersion: EntityVersion
  conflictingFields: {
    field: string
    localValue: any
    serverValue: any
    localModifiedAt: Date
    serverModifiedAt: Date
    localModifiedBy: string
    serverModifiedBy: string
  }[]
  autoMergeableFields: {
    field: string
    value: any
    source: 'local' | 'server'
  }[]
  status: 'pending' | 'resolved'
  resolution?: ConflictResolution
  createdAt: Date
  resolvedAt?: Date
}
```

### 5.2 Conflict Detection

```typescript
// server/utils/conflictDetection.ts

function detectConflict(
  incomingChange: SyncOperation,
  serverEntity: VersionedEntity
): Conflict | null {
  // No conflict if versions match
  if (incomingChange.baseVersion === serverEntity._version) {
    return null
  }

  // Entity was deleted on server
  if (serverEntity._deletedAt !== null) {
    return createConflict(ConflictType.EDIT_DELETE, ...)
  }

  // Check field-level conflicts
  const conflictingFields: ConflictField[] = []
  const autoMergeableFields: AutoMergeField[] = []

  for (const [field, newValue] of Object.entries(incomingChange.payload)) {
    if (field.startsWith('_')) continue

    const serverFieldVersion = serverEntity._fieldVersions[field]
    const incomingFieldVersion = incomingChange.baseVersion

    // Field was modified on server after our base version
    if (serverFieldVersion && serverFieldVersion.version > incomingFieldVersion) {
      if (!deepEqual(serverEntity[field], newValue)) {
        conflictingFields.push({
          field,
          localValue: newValue,
          serverValue: serverEntity[field],
          localModifiedAt: incomingChange.createdAt,
          serverModifiedAt: serverFieldVersion.modifiedAt,
          localModifiedBy: incomingChange.createdBy,
          serverModifiedBy: serverFieldVersion.modifiedBy
        })
      }
    } else {
      autoMergeableFields.push({ field, value: newValue, source: 'local' })
    }
  }

  // If no field conflicts, auto-merge is possible
  if (conflictingFields.length === 0) {
    return null
  }

  return createConflict(ConflictType.CONCURRENT_EDIT, conflictingFields, autoMergeableFields)
}
```

### 5.3 Resolution Strategies

```typescript
// composables/useConflictResolver.ts

class ConflictResolver {

  // Strategy 1: Last-Write-Wins (by timestamp)
  async resolveLastWriteWins(conflict: Conflict): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    for (const field of conflict.conflictingFields) {
      if (field.localModifiedAt > field.serverModifiedAt) {
        merged[field.field] = field.localValue
      } else {
        merged[field.field] = field.serverValue
      }
    }

    for (const field of conflict.autoMergeableFields) {
      merged[field.field] = field.value
    }

    return merged
  }

  // Strategy 2: Server-Wins (safest)
  async resolveServerWins(conflict: Conflict): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    for (const field of conflict.conflictingFields) {
      merged[field.field] = field.serverValue
    }

    for (const field of conflict.autoMergeableFields) {
      if (field.source === 'local') {
        merged[field.field] = field.value
      }
    }

    return merged
  }

  // Strategy 3: Field-Level Smart Merge
  async resolveSmartMerge(conflict: Conflict): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    for (const field of conflict.conflictingFields) {
      switch (getFieldType(conflict.entityType, field.field)) {
        case 'text':
          // Take longer/more detailed version
          if (field.localValue.length > field.serverValue.length * 1.5) {
            merged[field.field] = field.localValue
          } else if (field.serverValue.length > field.localValue.length * 1.5) {
            merged[field.field] = field.serverValue
          } else {
            throw new NeedsManualResolutionError(field)
          }
          break

        case 'status':
          // Take the one representing more progress
          merged[field.field] = resolveStatusConflict(field.localValue, field.serverValue)
          break

        case 'array':
          // Union merge (combine both)
          merged[field.field] = [...new Set([
            ...(field.localValue || []),
            ...(field.serverValue || [])
          ])]
          break

        default:
          // Last-write-wins
          if (field.localModifiedAt > field.serverModifiedAt) {
            merged[field.field] = field.localValue
          } else {
            merged[field.field] = field.serverValue
          }
      }
    }

    for (const field of conflict.autoMergeableFields) {
      merged[field.field] = field.value
    }

    return merged
  }

  // Strategy 4: Manual Resolution (UI)
  async resolveManually(conflict: Conflict, userChoices: Record<string, 'local' | 'server'>): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    for (const field of conflict.conflictingFields) {
      const choice = userChoices[field.field]
      merged[field.field] = choice === 'local' ? field.localValue : field.serverValue
    }

    for (const field of conflict.autoMergeableFields) {
      merged[field.field] = field.value
    }

    return merged
  }
}

// Status progression for smart merge
const STATUS_PROGRESSION = ['backlog', 'todo', 'developing', 'review', 'published']

function resolveStatusConflict(local: string, server: string): string {
  const localIndex = STATUS_PROGRESSION.indexOf(local)
  const serverIndex = STATUS_PROGRESSION.indexOf(server)
  return localIndex > serverIndex ? local : server
}
```

### 5.4 Conflict Resolution Summary

| Strategy | When Used | Pros | Cons |
|----------|-----------|------|------|
| **Auto-merge** | Different fields changed | Seamless, no user action | N/A |
| **Last-write-wins** | Same field, clear timestamp winner | Simple, predictable | Potential data loss |
| **Smart merge** | Field-type aware | Best results | Complex |
| **Server-wins** | Default fallback | Safe, consistent | User changes lost |
| **Manual** | Ambiguous conflicts | Full user control | Interrupts workflow |

---

## Part 6: Real-Time Collaboration

### 6.1 WebSocket Server Setup

```typescript
// server/plugins/websocket.ts
import { Server as SocketServer } from 'socket.io'

export default defineNitroPlugin((nitroApp) => {
  const io = new SocketServer(nitroApp.h3App.nodeHandler, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true
    }
  })

  // Authentication middleware
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token
    try {
      const user = await verifyToken(token)
      socket.data.user = user
      socket.data.deviceId = socket.handshake.auth.deviceId
      next()
    } catch (error) {
      next(new Error('Authentication failed'))
    }
  })

  io.on('connection', (socket) => {
    // Join organization room
    socket.on('join:organization', async (orgId: string) => {
      const hasAccess = await userBelongsToOrg(socket.data.user._id, orgId)
      if (hasAccess) {
        socket.join(`org:${orgId}`)
        socket.data.currentOrg = orgId
        socket.to(`org:${orgId}`).emit('user:joined', {
          userId: socket.data.user._id,
          userName: socket.data.user.name
        })
      }
    })

    // Leave organization room
    socket.on('leave:organization', (orgId: string) => {
      socket.leave(`org:${orgId}`)
      socket.to(`org:${orgId}`).emit('user:left', {
        userId: socket.data.user._id
      })
    })

    socket.on('disconnect', () => {
      if (socket.data.currentOrg) {
        socket.to(`org:${socket.data.currentOrg}`).emit('user:left', {
          userId: socket.data.user._id
        })
      }
    })
  })

  // Store io instance for API routes
  nitroApp.hooks.hook('request', (event) => {
    event.context.io = io
  })
})
```

### 6.2 Broadcasting from API

```typescript
// server/api/cards/[id].put.ts

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const user = event.context.user
  const io = event.context.io

  // ... conflict detection and save logic ...

  // Broadcast to organization room
  io.to(`org:${card.organization}`).emit('card:updated', {
    cardId: id,
    changes: body,
    version: newVersion,
    updatedBy: user._id,
    updatedByName: user.name,
    deviceId: body._deviceId,
    timestamp: new Date()
  })

  return updated
})
```

### 6.3 Client WebSocket Handler

```typescript
// composables/useRealtimeSync.ts

export function useRealtimeSync() {
  const socket = ref<Socket | null>(null)
  const isConnected = ref(false)
  const mainStore = useMainStore()
  const cardsStore = useCardsStore()
  const { user, token } = useAuth()
  const deviceId = useDeviceId()

  function connect() {
    if (socket.value?.connected) return

    socket.value = io(useRuntimeConfig().public.baseUrl, {
      auth: { token: token.value, deviceId: deviceId.value },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity
    })

    socket.value.on('connect', () => {
      isConnected.value = true
      if (mainStore.organization) {
        socket.value?.emit('join:organization', mainStore.organization._id)
      }
    })

    socket.value.on('disconnect', () => {
      isConnected.value = false
    })

    // Event handlers
    socket.value.on('card:created', handleCardCreated)
    socket.value.on('card:updated', handleCardUpdated)
    socket.value.on('card:deleted', handleCardDeleted)
    socket.value.on('user:joined', handleUserJoined)
    socket.value.on('user:left', handleUserLeft)
  }

  async function handleCardUpdated(event: CardUpdatedEvent) {
    // Ignore our own changes
    if (event.deviceId === deviceId.value) return

    const orgId = mainStore.organization?._id
    if (!orgId) return

    // Check for pending local changes
    const pendingOps = await db.syncQueue
      .where('entityId')
      .equals(event.cardId)
      .and(op => op.status === 'pending')
      .toArray()

    if (pendingOps.length > 0) {
      // Conflict will be resolved during sync
      return
    }

    // Safe to apply remote update
    await db.cards.update(event.cardId, {
      ...event.changes,
      _version: event.version,
      _updatedAt: event.timestamp
    })

    cardsStore.applyRemoteUpdate(orgId, event.cardId, event.changes)

    // Show notification
    if (event.updatedBy !== user.value?._id) {
      useToast().add({
        severity: 'info',
        summary: 'Card updated',
        detail: `${event.updatedByName} updated a card`,
        life: 3000
      })
    }
  }

  // Watch for organization changes
  watch(() => mainStore.organization, (newOrg, oldOrg) => {
    if (oldOrg) socket.value?.emit('leave:organization', oldOrg._id)
    if (newOrg) socket.value?.emit('join:organization', newOrg._id)
  })

  return { socket, isConnected, connect, disconnect: () => socket.value?.disconnect() }
}
```

---

## Part 7: Version History UI

### 7.1 History API Endpoints

```typescript
// server/api/cards/[id]/history.get.ts
export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const { limit = 50, offset = 0 } = getQuery(event)

  const versions = await CardVersion.find({ entityId: cardId })
    .sort({ version: -1 })
    .skip(offset)
    .limit(limit)
    .populate('createdBy', 'name avatarUrl')
    .lean()

  const total = await CardVersion.countDocuments({ entityId: cardId })

  return { versions, total, hasMore: offset + versions.length < total }
})

// server/api/cards/[id]/restore.post.ts
export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const { version: targetVersion } = await readBody(event)
  const user = event.context.user

  const versionRecord = await CardVersion.findOne({ entityId: cardId, version: targetVersion })
  if (!versionRecord) throw createError({ statusCode: 404 })

  const currentCard = await Card.findById(cardId)
  const newVersion = currentCard._version + 1

  // Restore snapshot
  const updated = await Card.findByIdAndUpdate(cardId, {
    ...versionRecord.snapshot,
    _version: newVersion,
    _updatedAt: new Date(),
    _lastModifiedBy: user._id
  }, { new: true })

  // Create restore version record
  await CardVersion.create({
    entityType: 'card',
    entityId: cardId,
    version: newVersion,
    snapshot: updated.toObject(),
    changes: [{ field: '_restored', oldValue: currentCard._version, newValue: targetVersion }],
    changeType: 'restore',
    createdBy: user._id
  })

  // Broadcast
  event.context.io.to(`org:${currentCard.organization}`).emit('card:updated', {
    cardId, changes: updated, version: newVersion, isRestore: true
  })

  return updated
})
```

### 7.2 History Panel Component

```vue
<!-- components/VersionHistoryPanel.vue -->
<template>
  <div class="version-history">
    <div class="history-header">
      <h3>Version History</h3>
      <span class="version-count">{{ total }} versions</span>
    </div>

    <div class="history-list">
      <div
        v-for="version in versions"
        :key="version._id"
        class="version-item"
        :class="{ current: version.version === currentVersion }"
        @click="selectVersion(version)"
      >
        <div class="version-header">
          <span class="version-number">v{{ version.version }}</span>
          <span class="version-date">{{ formatDate(version.createdAt) }}</span>
        </div>

        <div class="version-meta">
          <AppAvatar :name="version.createdBy.name" size="20px" />
          <span>{{ version.createdBy.name }}</span>
        </div>

        <div class="version-changes">
          <span v-if="version.changeType === 'create'" class="badge create">Created</span>
          <span v-else-if="version.changeType === 'restore'" class="badge restore">Restored</span>
          <span v-else class="badge update">{{ version.changes.length }} changes</span>
        </div>
      </div>
    </div>

    <Button v-if="hasMore" label="Load more" @click="loadMore" :loading="loading" />

    <Dialog v-model:visible="showDialog" header="Version Details">
      <template v-if="selectedVersion">
        <h4>Version {{ selectedVersion.version }}</h4>
        <pre>{{ JSON.stringify(selectedVersion.snapshot, null, 2) }}</pre>
        <template #footer>
          <Button label="Restore" severity="warning" @click="restore" />
          <Button label="Compare" severity="secondary" @click="compare" />
        </template>
      </template>
    </Dialog>
  </div>
</template>
```

---

## Part 8: Testing Strategy

### 8.1 Test Framework Setup

```json
{
  "devDependencies": {
    "@nuxt/test-utils": "^3.14.0",
    "@vue/test-utils": "^2.4.6",
    "vitest": "^2.1.0",
    "@vitest/coverage-v8": "^2.1.0",
    "@vitest/ui": "^2.1.0",
    "happy-dom": "^15.7.0",
    "playwright-core": "^1.48.0",
    "@playwright/test": "^1.48.0",
    "msw": "^2.4.0",
    "fake-indexeddb": "^5.0.0"
  }
}
```

### 8.2 Test Directory Structure

```
tests/
├── unit/
│   ├── stores/
│   │   ├── cards.test.ts
│   │   └── main.test.ts
│   ├── composables/
│   │   ├── useSyncEngine.test.ts
│   │   ├── useConflictResolver.test.ts
│   │   └── useOfflineStorage.test.ts
│   └── utils/
│       └── conflictDetection.test.ts
├── integration/
│   ├── api/
│   │   ├── cards.test.ts
│   │   └── cardVersions.test.ts
│   ├── sync/
│   │   ├── offlineSync.test.ts
│   │   └── conflictResolution.test.ts
│   └── components/
│       ├── Kanban.test.ts
│       └── VersionHistoryPanel.test.ts
├── e2e/
│   ├── auth.spec.ts
│   ├── cards.spec.ts
│   ├── offline.spec.ts
│   ├── realtime.spec.ts
│   └── visual.spec.ts
├── fixtures/
├── mocks/
└── setup/
```

### 8.3 Key Test Scenarios

```typescript
// tests/unit/composables/useSyncEngine.test.ts
describe('SyncEngine', () => {
  describe('queue processing', () => {
    it('should process pending operations when online', async () => { ... })
    it('should not process when offline', async () => { ... })
    it('should retry failed operations', async () => { ... })
    it('should handle conflicts with 409 response', async () => { ... })
  })

  describe('reconnection', () => {
    it('should process queue on reconnect', async () => { ... })
    it('should fetch remote changes on reconnect', async () => { ... })
  })
})

// tests/e2e/offline.spec.ts
test.describe('Offline Functionality', () => {
  test('should work offline after initial load', async ({ page, context }) => {
    await page.goto('/projects')
    await page.waitForSelector('.kanban-card')

    // Go offline
    await context.setOffline(true)

    // Should still be able to create/edit cards
    await page.click('.add-card-btn')
    await page.fill('.title-input', 'Offline Card')
    await page.click('.btn-save')

    // Card should appear (locally)
    await expect(page.locator('.kanban-card:has-text("Offline Card")')).toBeVisible()

    // Go online
    await context.setOffline(false)

    // Wait for sync
    await page.waitForFunction(() => !document.querySelector('.sync-pending'))

    // Refresh and verify card persisted
    await page.reload()
    await expect(page.locator('.kanban-card:has-text("Offline Card")')).toBeVisible()
  })
})

// tests/e2e/realtime.spec.ts
test.describe('Real-Time Collaboration', () => {
  test('should see other users changes instantly', async ({ browser }) => {
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()

    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // Both users on same project page
    await page1.goto('/projects')
    await page2.goto('/projects')

    // User 1 creates a card
    await page1.click('.add-card-btn')
    await page1.fill('.title-input', 'Shared Card')
    await page1.click('.btn-save')

    // User 2 should see it appear
    await expect(page2.locator('.kanban-card:has-text("Shared Card")')).toBeVisible({ timeout: 5000 })
  })
})
```

---

## Part 9: Implementation Phases

### Phase 1: Testing Infrastructure (1-2 days)

```
[ ] Install test dependencies
[ ] Create vitest.config.ts, playwright.config.ts
[ ] Set up test directory structure
[ ] Create fixtures and MSW handlers
[ ] Write smoke tests
```

### Phase 2: Version Control Schema (2 days)

```
[ ] Update MongoDB models with version fields
[ ] Create version history collections
[ ] Add indexes
[ ] Create IndexedDB schema with Dexie
[ ] Migration script for existing data
```

### Phase 3: Local-First Storage (2-3 days)

```
[ ] Create useOfflineStorage composable
[ ] Implement IndexedDB CRUD operations
[ ] Create sync queue table
[ ] Implement optimistic updates
[ ] Add version tracking to all mutations
```

### Phase 4: Sync Engine (3-4 days)

```
[ ] Create SyncEngine class
[ ] Implement queue processing
[ ] Add online/offline detection
[ ] Implement reconnection flow
[ ] Add conflict detection
[ ] Create conflict resolution strategies
[ ] Build conflict resolution UI
```

### Phase 5: Real-Time Layer (2-3 days)

```
[ ] Set up Socket.io server
[ ] Create useRealtimeSync composable
[ ] Implement event handlers
[ ] Add broadcasting to API routes
[ ] Handle WebSocket reconnection
```

### Phase 6: Version History UI (2 days)

```
[ ] Create VersionHistoryPanel component
[ ] Add history API endpoints
[ ] Implement version comparison
[ ] Add restore functionality
[ ] Integrate into Card/TimeEntry forms
```

### Phase 7: Component Integration (2-3 days)

```
[ ] Update stores to use new sync engine
[ ] Update Kanban with real-time updates
[ ] Add conflict indicators to UI
[ ] Add sync status indicators
[ ] Add offline mode indicators
```

### Phase 8: Testing & Polish (2-3 days)

```
[ ] Unit tests for sync engine
[ ] Integration tests for conflict resolution
[ ] E2E tests for offline scenarios
[ ] E2E tests for real-time collaboration
[ ] Performance testing
[ ] Bug fixes and edge cases
```

**Total: 16-22 days**

---

## Part 10: Migration Strategy

### 10.1 Backwards Compatibility

```typescript
// stores/main.ts - Delegate to new cards store
export const useMainStore = defineStore('main', {
  getters: {
    cards(): Card[] {
      const cardsStore = useCardsStore()
      return cardsStore.cards(this.organization?._id || '')
    }
  },
  actions: {
    async loadCards() {
      const cardsStore = useCardsStore()
      await cardsStore.loadCards(this.organization?._id || '')
    }
  }
})
```

### 10.2 Feature Flags

```typescript
const features = {
  offlineFirst: process.env.OFFLINE_FIRST === 'true',
  realtimeSync: process.env.REALTIME_SYNC === 'true',
  versionHistory: process.env.VERSION_HISTORY === 'true'
}
```

### 10.3 Data Migration

```typescript
// server/scripts/migrate-versions.ts
async function migrateExistingCards() {
  const cards = await Card.find({})

  for (const card of cards) {
    // Add version fields
    await Card.updateOne({ _id: card._id }, {
      $set: {
        _version: 1,
        _fieldVersions: generateInitialFieldVersions(card),
        _vectorClock: {}
      }
    })

    // Create initial version record
    await CardVersion.create({
      entityType: 'card',
      entityId: card._id,
      version: 1,
      snapshot: card.toObject(),
      changes: [],
      changeType: 'create',
      changeSource: 'migration'
    })
  }
}
```

---

## Part 11: Success Metrics

### Performance Metrics

| Metric | Target |
|--------|--------|
| Initial load (cached) | < 200ms |
| Card update feedback | < 50ms (optimistic) |
| Org switch (cached) | < 100ms |
| Offline card creation | < 100ms |
| Sync after reconnect | < 5s for 100 pending |

### Quality Metrics

| Metric | Target |
|--------|--------|
| Unit test coverage | > 80% |
| Integration test coverage | > 60% |
| E2E critical paths | 100% |
| Offline scenarios covered | 100% |

### UX Metrics

| Scenario | Target |
|----------|--------|
| Perceived load time | Instant |
| Mutation feedback | Immediate |
| Conflict resolution | < 30s average |
| Offline indication | Clear visual |

---

## Appendices

### Appendix A: Complete Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            COMPLETE DATA FLOW                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  USER ACTION (e.g., drag card)                                              │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 1. OPTIMISTIC UPDATE                                                 │   │
│  │    • Increment local version                                         │   │
│  │    • Update Pinia state (instant UI)                                 │   │
│  │    • Save to IndexedDB                                               │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 2. QUEUE SYNC OPERATION                                              │   │
│  │    • Create SyncOperation                                            │   │
│  │    • Save to IndexedDB queue                                         │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 3. IF ONLINE: SYNC NOW                                               │   │
│  │    • Send to server                                                  │   │
│  │    • Handle success/conflict                                         │   │
│  │    IF OFFLINE: WAIT                                                  │   │
│  │    • Queue persists                                                  │   │
│  │    • Process on reconnect                                            │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 4. SERVER PROCESSING                                                 │   │
│  │    • Conflict detection                                              │   │
│  │    • Save to MongoDB                                                 │   │
│  │    • Create version history                                          │   │
│  │    • Broadcast via WebSocket                                         │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 5. OTHER CLIENTS                                                     │   │
│  │    • Receive WebSocket event                                         │   │
│  │    • Apply to local state                                            │   │
│  │    • Update UI instantly                                             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Appendix B: Dependencies

```json
{
  "dependencies": {
    "dexie": "^4.0.0",
    "socket.io-client": "^4.7.0",
    "@vueuse/core": "^14.1.0"
  },
  "server": {
    "socket.io": "^4.7.0"
  },
  "devDependencies": {
    "@nuxt/test-utils": "^3.14.0",
    "@vue/test-utils": "^2.4.6",
    "vitest": "^2.1.0",
    "@vitest/coverage-v8": "^2.1.0",
    "@playwright/test": "^1.48.0",
    "msw": "^2.4.0",
    "fake-indexeddb": "^5.0.0"
  }
}
```

### Appendix C: Test Commands

```bash
# Unit tests
npm run test              # Run all
npm run test:ui           # Vitest UI
npm run test:coverage     # Coverage report

# E2E tests
npm run test:e2e          # Run all
npm run test:e2e:ui       # Playwright UI

# Specific scenarios
npm run test -- sync      # Sync tests only
npm run test:e2e offline  # Offline E2E only
```

---

## Appendix D: Page-by-Page Changes

This appendix provides a complete reference of all pages and their data access patterns.

### Pages That Need Changes

#### 1. `pages/projects/index.vue`
- **Current**: Uses `mainStore.cards`, `mainStore.projects`, `onMounted` pattern
- **Change**: Import entity stores, use `watch(orgId, ...)` pattern
- **Priority**: High

#### 2. `pages/projects/[id].vue`
- **Current**: Uses `mainStore.cardsByProject(projectId)`
- **Change**: Use `cardsStore.getCardsByProject(orgId, projectId)`
- **Priority**: High

#### 3. `pages/admin/index.vue` (Dashboard)
- **Current**: Direct `$fetch('/api/cards/my')` - **WRONG**
- **Change**: Filter from `cardsStore.getCards()` by member
- **Priority**: **Critical**

#### 4. `pages/wiki/[id].vue`
- **Current**: Direct `$fetch(`/api/wiki/${noteId}`)` - **WRONG**
- **Change**: Use `wikiStore.loadNote(noteId)` method
- **Priority**: **Critical**

#### 5. `stores/wiki.ts`
- **Current**: No `loadNote(noteId)` method
- **Change**: Add method to load individual notes
- **Priority**: **Critical** (required for wiki/[id].vue)

#### 6. `stores/time.ts`
- **Current**: Direct API calls, no IndexedDB
- **Change**: Add IndexedDB caching to `fetchEntries`
- **Priority**: Medium

### Pages That Work As-Is

These pages either use no data, use auth only, or already use stores correctly:

| Page | Data Access | Notes |
|------|-------------|-------|
| `pages/index.vue` | None | Redirect only |
| `pages/login.vue` | `useAuth()` | Auth stays separate |
| `pages/register.vue` | `useAuth()` | Auth stays separate |
| `pages/profile/index.vue` | `useAuth()` | User profile, not entity data |
| `pages/settings/index.vue` | `useAuth()`, `useFeatures()` | User settings |
| `pages/pessoas/index.vue` | `mainStore.organization.members` | Uses mainStore correctly |
| `pages/pessoas/[id].vue` | `mainStore.organization.members` | Uses mainStore correctly |
| `pages/time/index.vue` | `timeStore` | Uses store (needs IndexedDB) |
| `pages/wiki/index.vue` | `wikiStore` | Uses store correctly |
| `pages/chat/[id].vue` | Matrix chat | Separate system |
| `pages/organizations/index.vue` | Direct `$fetch` | Low priority |
| `pages/organizations/[id]/invite.vue` | Direct `$fetch` | Low priority |

---

*Document created: January 2025*
*Last updated: January 2025*
*Status: Phase 0 Ready for Implementation*
