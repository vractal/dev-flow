export const state = () => ({
  entries: [],
  activeEntry: null,
  projects: [],
  cards: [],
  loadingProjects: false,
  loadingCards: false,
  elapsedSeconds: 0,
})

export const mutations = {
  SET_ENTRIES(state, entries) {
    state.entries = entries
  },
  ADD_ENTRY(state, entry) {
    state.entries.push(entry)
  },
  SET_ACTIVE_ENTRY(state, entry) {
    state.activeEntry = entry
  },
  CLEAR_ACTIVE_ENTRY(state) {
    state.activeEntry = null
  },
  UPDATE_ENTRY(state, updatedEntry) {
    state.entries = state.entries.map((e) =>
      e._id === updatedEntry._id ? updatedEntry : e
    )
    if (!updatedEntry.endTime) {
      state.activeEntry = updatedEntry
    }
  },
  SET_PROJECTS(state, projects) {
    state.projects = projects
  },
  SET_CARDS(state, cards) {
    state.cards = cards
  },
  SET_LOADING_PROJECTS(state, loading) {
    state.loadingProjects = loading
  },
  SET_LOADING_CARDS(state, loading) {
    state.loadingCards = loading
  },
  REMOVE_ENTRY(state, id) {
    state.entries = state.entries.filter((e) => e._id !== id)
    if (state.activeEntry && state.activeEntry._id === id) {
      state.activeEntry = null
    }
  },
  SET_ELAPSED_SECONDS(state, seconds) {
    state.elapsedSeconds = seconds
  },
}

export const actions = {
  async fetchEntries({ commit }, { start, end, userId } = {}) {
    const params = {}
    if (start && end) {
      params.start = start
      params.end = end
    }
    if (userId) {
      params.userId = userId
    }
    const res = await this.$axios.$get('/api/time-entries', {
      params,
    })
    // Preserve full cardId/projectId objects if populated, fallback to ID or null
    commit(
      'SET_ENTRIES',
      res.map((e) => ({
        ...e,
        cardId: e.cardId && e.cardId._id ? e.cardId : e.cardId || null,
        projectId:
          e.projectId && e.projectId._id ? e.projectId : e.projectId || null,
        userId: e.userId && e.userId._id ? e.userId : e.userId || null,
      }))
    )
    const active = res.find((e) => !e.endTime)
    if (active) commit('SET_ACTIVE_ENTRY', active)
  },

  async fetchProjects({ commit, rootState }) {
    commit('SET_LOADING_PROJECTS', true)
    try {
      const res = await this.$axios.$get('/api/projects')
      const orgId = rootState.organization?.id
      const filtered = orgId ? res.filter((p) => p.organization === orgId) : res
      commit('SET_PROJECTS', filtered)
    } finally {
      commit('SET_LOADING_PROJECTS', false)
    }
  },
  async fetchCards({ commit, rootState }) {
    commit('SET_LOADING_CARDS', true)
    try {
      const orgId = rootState.organization?.id
      const res = await this.$axios.$get('/api/cards', {
        params: orgId ? { organization: orgId } : {},
      })
      commit('SET_CARDS', res)
    } finally {
      commit('SET_LOADING_CARDS', false)
    }
  },
  async createEntry({ dispatch, rootState }, entry) {
    const payload = {
      ...entry,
      cardId: entry.cardId || null,
      projectId: entry.projectId || null,
      userId: entry.userId || rootState.auth?.user?._id || null,
    }
    await this.$axios.$post('/api/time-entries', payload)
    // Refetch entries via Vuex to ensure populated project/card objects
    await dispatch('fetchEntries')
  },
  async startTracking({ dispatch, rootState }, entry) {
    const payload = {
      startTime: new Date(),
      endTime: null,
      description: entry.description || '',
      cardId: entry.cardId || null,
      projectId: entry.projectId || null,
      tags: entry.tags || [],
      userId: rootState.auth?.user?._id || null,
    }
    await this.$axios.$post('/api/time-entries', payload)
    await dispatch('fetchEntries')
  },
  async stopTracking({ commit, state }) {
    if (!state.activeEntry) return
    const updated = { ...state.activeEntry, endTime: new Date() }
    const res = await this.$axios.$put(
      `/api/time-entries/${state.activeEntry._id}`,
      updated
    )
    commit(
      'SET_ENTRIES',
      state.entries.map((e) =>
        e._id === res._id
          ? {
              ...res,
              cardId: res.cardId?._id || res.cardId || null,
              projectId: res.projectId?._id || res.projectId || null,
              userId: res.userId?._id || res.userId || null,
            }
          : e
      )
    )
    commit('CLEAR_ACTIVE_ENTRY')
  },
  async stopEntry({ commit, state }) {
    if (!state.activeEntry) return
    const updated = { ...state.activeEntry, endTime: new Date() }
    const res = await this.$axios.$put(
      `/api/time-entries/${state.activeEntry._id}`,
      updated
    )
    commit(
      'SET_ENTRIES',
      state.entries.map((e) =>
        e._id === res._id
          ? {
              ...res,
              cardId: res.cardId?._id || res.cardId || null,
              projectId: res.projectId?._id || res.projectId || null,
              userId: res.userId?._id || res.userId || null,
            }
          : e
      )
    )
    commit('CLEAR_ACTIVE_ENTRY')
  },
  async updateEntry({ commit, state }, entry) {
    const payload = {
      ...entry,
      cardId: entry.cardId || null,
      projectId: entry.projectId || null,
      userId: entry.userId || null,
    }
    const res = await this.$axios.$put(
      `/api/time-entries/${entry._id}`,
      payload
    )
    commit('UPDATE_ENTRY', {
      ...res,
      cardId: res.cardId && res.cardId._id ? res.cardId : res.cardId || null,
      projectId:
        res.projectId && res.projectId._id
          ? res.projectId
          : res.projectId || null,
      userId: res.userId && res.userId._id ? res.userId : res.userId || null,
    })
    return res
  },
  async deleteEntry({ commit }, id) {
    await this.$axios.$delete(`/api/time-entries/${id}`)
    commit('REMOVE_ENTRY', id)
  },

  async fetchTimeEntriesByCard(_, cardId) {
    const res = await this.$axios.$get('/api/time-entries', {
      params: { cardId },
    })
    return res.map((e) => ({
      ...e,
      cardId: e.cardId && e.cardId._id ? e.cardId : e.cardId || null,
      projectId:
        e.projectId && e.projectId._id ? e.projectId : e.projectId || null,
      userId: e.userId && e.userId._id ? e.userId : e.userId || null,
    }))
  },
  async fetchTimeEntriesByUser({ commit }, userId) {
    const res = await this.$axios.$get('/api/time-entries', {
      params: { userId },
    })
    const entries = res.map((e) => ({
      ...e,
      cardId: e.cardId && e.cardId._id ? e.cardId : e.cardId || null,
      projectId:
        e.projectId && e.projectId._id ? e.projectId : e.projectId || null,
      userId: e.userId && e.userId._id ? e.userId : e.userId || null,
    }))
    commit('SET_ENTRIES', entries)
    return entries
  },
}

export const getters = {
  allEntries: (state) => state.entries,
  activeEntry: (state) => state.activeEntry,
  isTracking: (state) => !!(state.activeEntry && !state.activeEntry.endTime),
  projectsList: (state) => state.projects,
  cardsList: (state) => state.cards,
  elapsedTime: (state) => {
    if (!state.activeEntry?.startTime) return 0
    const start = new Date(state.activeEntry.startTime).getTime()
    const end = state.activeEntry.endTime
      ? new Date(state.activeEntry.endTime).getTime()
      : Date.now()
    return Math.max(0, Math.floor((end - start) / 1000))
  },
  getTimeEntriesByCardId: (state) => (cardId) => {
    if (!cardId) return []
    return state.entries.filter(
      (e) => e.cardId === cardId || e.cardId?._id === cardId
    )
  },
}
