// Client-only plugin that hydrates stores from IndexedDB cache on app start
// This runs before components mount, so cached data is available immediately

import { useDatabase } from '~/composables/useDatabase'
import { useCardsStore } from '~/stores/entities/cards'
import { useProjectsStore } from '~/stores/entities/projects'

export default defineNuxtPlugin({
  name: 'cache-hydrate',
  async setup(nuxtApp) {
    // Wait for Pinia to be ready
    const pinia = nuxtApp.$pinia
    if (!pinia) {
      console.warn('[CACHE] Pinia not available, skipping cache hydration')
      return
    }
    // Only run on client
    if (!import.meta.client) return

    const startTime = Date.now()
    console.log('[CACHE] Plugin starting at', startTime)

    const database = useDatabase()
    const cardsStore = useCardsStore()
    const projectsStore = useProjectsStore()

    // Log current localStorage org
    const lastOrgId = localStorage.getItem('lastActiveOrgId')
    console.log('[CACHE] localStorage lastActiveOrgId:', lastOrgId)

    try {
      console.time('[CACHE] IndexedDB hydration')

      // Get ALL cards from IndexedDB and group by org
      const allCards = await database.db.cards.toArray()
      console.log(`[CACHE] Total cards in IndexedDB: ${allCards.length}`)

      if (allCards.length > 0) {
        // Group cards by organization
        const cardsByOrg: Record<string, typeof allCards> = {}
        for (const card of allCards) {
          if (card.organization && !card.archived) {
            if (!cardsByOrg[card.organization]) {
              cardsByOrg[card.organization] = []
            }
            cardsByOrg[card.organization].push(card)
          }
        }

        console.log('[CACHE] Cards grouped by org:', Object.keys(cardsByOrg).map(id => `${id}: ${cardsByOrg[id].length} cards`))

        // Hydrate ALL orgs into the store using $patch for proper reactivity
        cardsStore.$patch((state) => {
          for (const [orgId, cards] of Object.entries(cardsByOrg)) {
            state.byOrg[orgId] = {
              cards: cards,
              loadedAt: null // null = cache-only, needs refresh
            }
            console.log(`[CACHE] Hydrated ${cards.length} cards for org ${orgId}`)
          }
        })

        // Verify hydration worked
        for (const orgId of Object.keys(cardsByOrg)) {
          const storeCards = cardsStore.byOrg[orgId]?.cards?.length || 0
          console.log(`[CACHE] Verify: cardsStore.byOrg[${orgId}] has ${storeCards} cards`)
        }

        // Check if localStorage org has cached data
        if (lastOrgId) {
          const hasCachedData = !!cardsByOrg[lastOrgId]
          console.log(`[CACHE] localStorage org ${lastOrgId} has cached data: ${hasCachedData}`)
        }
      }

      // Get ALL projects from IndexedDB and group by org
      const allProjects = await database.db.projects.toArray()
      console.log(`[CACHE] Total projects in IndexedDB: ${allProjects.length}`)

      if (allProjects.length > 0) {
        const projectsByOrg: Record<string, typeof allProjects> = {}
        for (const project of allProjects) {
          if (project.organization) {
            if (!projectsByOrg[project.organization]) {
              projectsByOrg[project.organization] = []
            }
            projectsByOrg[project.organization].push(project)
          }
        }

        // Hydrate ALL orgs using $patch
        projectsStore.$patch((state) => {
          for (const [orgId, projects] of Object.entries(projectsByOrg)) {
            state.byOrg[orgId] = {
              projects: projects,
              loadedAt: null
            }
            console.log(`[CACHE] Hydrated ${projects.length} projects for org ${orgId}`)
          }
        })
      }

      console.timeEnd('[CACHE] IndexedDB hydration')
    } catch (e) {
      console.error('[CACHE] Failed to hydrate from cache:', e)
    }

    console.log(`[CACHE] Plugin complete in ${Date.now() - startTime}ms`)
  }
})
