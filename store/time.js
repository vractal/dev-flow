export const state = () => ({
  entries: [],
  activeEntry: null,
  projects: [],
  cards: [],
  loadingProjects: false,
  loadingCards: false,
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
}

export const actions = {
  async fetchEntries({ commit }, { start, end } = {}) {
    const res = await this.$axios.$get('/api/time-entries', {
      params: start && end ? { start, end } : {},
    })
    // Preserve full cardId/projectId objects if populated, fallback to ID or null
    commit(
      'SET_ENTRIES',
      res.map((e) => ({
        ...e,
        cardId: e.cardId && e.cardId._id ? e.cardId : e.cardId || null,
        projectId:
          e.projectId && e.projectId._id ? e.projectId : e.projectId || null,
      }))
    )
    const active = res.find((e) => !e.endTime)
    if (active) commit('SET_ACTIVE_ENTRY', active)
  },

  async fetchProjects({ commit, rootState }) {
    commit('SET_LOADING_PROJECTS', true)
    try {
      const res = await this.$axios.$get('/api/projects')
      console.log('[store/time] fetchProjects raw response:', res)
      const orgId = rootState.organization?.id
      console.log('[store/time] organization id:', orgId)
      const filtered = orgId
        ? res.filter((p) => p.organizationId === orgId)
        : res
      console.log('[store/time] committing projects:', filtered)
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
  async createEntry({ dispatch }, entry) {
    const payload = {
      ...entry,
      cardId: entry.cardId || null,
      projectId: entry.projectId || null,
    }
    await this.$axios.$post('/api/time-entries', payload)
    // Refetch entries via Vuex to ensure populated project/card objects
    await dispatch('fetchEntries')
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
    })
    return res
  },
  async deleteEntry({ commit }, id) {
    await this.$axios.$delete(`/api/time-entries/${id}`)
    commit('REMOVE_ENTRY', id)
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
    return Math.floor((end - start) / 1000)
  },
}
