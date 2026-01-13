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
    },

    // Get user's cards grouped by status (for dashboard)
    getMyCards: (state) => (orgId: string, userId: string): { backlog: DBCard[]; active: DBCard[] } => {
      const cards = state.byOrg[orgId]?.cards || []
      const myCards = cards.filter(c => {
        // Check if user is a member of this card
        return c.members?.some(m => {
          const memberId = typeof m === 'string' ? m : (m as { _id: string })?._id
          return memberId === userId
        })
      })

      return {
        backlog: myCards.filter(c => c.status === 'backlog' || c.status === 'todo'),
        active: myCards.filter(c => c.status === 'active' || c.status === 'developing')
      }
    }
  },

  actions: {
    // Load cards - shows cached first, refreshes in background
    async loadCards(orgId: string, force = false) {
      if (!orgId) return

      console.time('[PERF] loadCards total')

      // Detailed state logging
      const orgData = this.byOrg[orgId]
      const hasData = !!orgData?.cards?.length
      const cardCount = orgData?.cards?.length || 0
      const loadedAt = orgData?.loadedAt
      const stale = this.isStale(orgId)

      console.log(`[PERF] loadCards called for org ${orgId}`)
      console.log(`[PERF] loadCards state: hasData=${hasData}, cardCount=${cardCount}, loadedAt=${loadedAt}, isStale=${stale}, force=${force}`)
      console.log(`[PERF] loadCards byOrg keys:`, Object.keys(this.byOrg))

      // 1. If no data in store, try IndexedDB first
      if (!hasData) {
        console.log('[PERF] loadCards - NO data in store, checking IndexedDB...')
        console.time('[PERF] loadCards IndexedDB read')
        const database = useDatabase()
        const cached = await database.getCards(orgId)
        console.timeEnd('[PERF] loadCards IndexedDB read')
        console.log(`[PERF] loadCards got ${cached.length} cached cards from IndexedDB`)
        if (cached.length > 0) {
          this.byOrg[orgId] = {
            cards: cached,
            loadedAt: null // null = cache-only, needs refresh
          }
        }
      } else {
        console.log(`[PERF] loadCards - FOUND ${cardCount} cards already in store, skipping IndexedDB`)
      }

      // 2. Fetch from server if needed (background, don't await if we have data)
      if (force || stale) {
        const currentCardCount = this.byOrg[orgId]?.cards?.length || 0
        if (currentCardCount > 0) {
          // Have cached data - refresh in background, don't block
          console.log(`[PERF] loadCards - have ${currentCardCount} cached cards, fetching in background (NOT blocking)`)
          this.fetchCards(orgId) // NOT awaited - fire and forget
        } else {
          // No data at all - must wait for server
          console.log('[PERF] loadCards - NO cache at all, AWAITING server fetch')
          await this.fetchCards(orgId)
        }
      } else {
        console.log('[PERF] loadCards - cache is fresh, skipping fetch')
      }
      console.timeEnd('[PERF] loadCards total')
    },

    // Fetch fresh from server
    async fetchCards(orgId: string) {
      if (this.loadingByOrg[orgId]) {
        console.log('[PERF] fetchCards SKIPPED - already loading')
        return
      }

      console.log('[PERF] fetchCards STARTING')
      console.time('[PERF] fetchCards total')
      console.time('[PERF] fetchCards API request')
      this.loadingByOrg[orgId] = true
      const database = useDatabase()

      try {
        const cards = await $fetch<DBCard[]>('/api/cards', {
          params: { organizationId: orgId }
        })
        console.timeEnd('[PERF] fetchCards API request')
        console.log(`[PERF] fetchCards received ${cards.length} cards`)

        console.time('[PERF] fetchCards enrich data')
        // Add default version/sync fields AND ensure organization is set
        const enrichedCards = cards.map(c => ({
          ...c,
          organization: orgId, // Explicitly set - we know which org we fetched
          _version: c._version || 1,
          _syncStatus: 'synced' as const,
          _updatedAt: c._updatedAt || new Date().toISOString()
        }))
        console.timeEnd('[PERF] fetchCards enrich data')
        console.log(`[PERF] First card org check:`, enrichedCards[0]?.organization)

        console.time('[PERF] fetchCards update reactive state')
        // UPDATE UI FIRST - don't wait for IndexedDB
        this.byOrg[orgId] = {
          cards: enrichedCards,
          loadedAt: Date.now()
        }
        console.timeEnd('[PERF] fetchCards update reactive state')
        console.timeEnd('[PERF] fetchCards total')

        // Save to IndexedDB in background (fire-and-forget)
        database.clearOrgCards(orgId)
          .then(() => database.saveCards(enrichedCards))
          .then(() => console.log(`[PERF] IndexedDB save complete - saved ${enrichedCards.length} cards`))
          .catch(e => console.error('IndexedDB save error:', e))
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
