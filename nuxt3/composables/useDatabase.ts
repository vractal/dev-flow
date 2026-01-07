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
  members: Array<string | { _id: string; name?: string; avatarUrl?: string }>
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

export interface DBBacklink {
  source: string
  sourceType: 'folder' | 'note' | 'card' | 'external'
  sourceUrl?: string
  context?: string
  createdAt?: string
}

export interface DBFolderChild {
  item: string
  itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
  order: number
  addedAt?: string
  title?: string
  icon?: string
  color?: string
}

export interface DBNote {
  _id: string
  organization: string
  title: string
  content?: string
  blocks?: Array<{
    id: string
    type: string
    content: string
    properties?: Record<string, any>
    children?: any[]
  }>
  type: 'markdown' | 'page'
  folder?: string | null  // DEPRECATED: Keep for backward compatibility
  backlinks?: DBBacklink[]  // NEW: HyperFolder backlinks
  icon?: string
  cover?: string
  tags?: string[]
  archived?: boolean
  uri?: string
  typeUri?: string
  createdAt?: string
  updatedAt?: string
  _version: number
  _cachedAt: number
}

export interface DBFolder {
  _id: string
  organization: string
  name: string
  parent?: string | null
  children?: DBFolderChild[]  // NEW: HyperFolder children
  icon?: string
  color?: string
  order: number
  archived?: boolean
  uri?: string
  typeUri?: string
  createdAt?: string
  updatedAt?: string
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

    this.version(2).stores({
      cards: '_id, organization, project, status, [organization+archived], [organization+project+archived]',
      projects: '_id, organization, slug',
      timeEntries: '_id, organization, project, card, user, startTime, [organization+user]',
      notes: '_id, organization, folder, [organization+folder]',
      folders: '_id, organization, parent, [organization+parent]'
    })
  }
}

const db = new DevFlowDB()

// Composable
export function useDatabase() {
  // Cards
  async function getCards(orgId: string): Promise<DBCard[]> {
    try {
      const totalCount = await db.cards.count()
      console.log(`[DB] getCards: Total cards in IndexedDB: ${totalCount}`)

      // Auto-cleanup: if we have cards with undefined organization, clear them
      if (totalCount > 0) {
        const sample = await db.cards.limit(1).toArray()
        console.log(`[DB] Sample card org field:`, sample[0]?.organization, `looking for:`, orgId)

        if (sample[0]?.organization === undefined) {
          console.log(`[DB] Found corrupted cards with undefined org - clearing all cards`)
          await db.cards.clear()
          return []
        }
      }

      const cards = await db.cards
        .where('organization')
        .equals(orgId)
        .and(card => !card.archived)
        .toArray()
      console.log(`[DB] getCards: Found ${cards.length} cards for org ${orgId}`)
      return cards
    } catch (e) {
      console.error('[DB] getCards error:', e)
      return []
    }
  }

  async function getCard(cardId: string): Promise<DBCard | undefined> {
    return db.cards.get(cardId)
  }

  async function saveCard(card: DBCard): Promise<void> {
    await db.cards.put({ ...card, _cachedAt: Date.now() })
  }

  async function saveCards(cards: DBCard[]): Promise<void> {
    const now = Date.now()
    console.log(`[DB] saveCards: Saving ${cards.length} cards...`)
    try {
      await db.cards.bulkPut(cards.map(c => ({ ...c, _cachedAt: now })))
      const count = await db.cards.count()
      console.log(`[DB] saveCards: Done. Total cards now: ${count}`)
    } catch (e) {
      console.error('[DB] saveCards error:', e)
      throw e
    }
  }

  async function deleteCard(cardId: string): Promise<void> {
    await db.cards.delete(cardId)
  }

  async function clearOrgCards(orgId: string): Promise<void> {
    console.log(`[DB] clearOrgCards: Clearing cards for org ${orgId}`)
    const deleted = await db.cards.where('organization').equals(orgId).delete()
    console.log(`[DB] clearOrgCards: Deleted ${deleted} cards`)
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

  async function getFolder(folderId: string): Promise<DBFolder | undefined> {
    return db.folders.get(folderId)
  }

  async function saveFolder(folder: DBFolder): Promise<void> {
    await db.folders.put({ ...folder, _cachedAt: Date.now() })
  }

  async function saveFolders(folders: DBFolder[]): Promise<void> {
    const now = Date.now()
    await db.folders.bulkPut(folders.map(f => ({ ...f, _cachedAt: now })))
  }

  async function deleteFolder(folderId: string): Promise<void> {
    await db.folders.delete(folderId)
  }

  async function clearOrgNotes(orgId: string): Promise<void> {
    await db.notes.where('organization').equals(orgId).delete()
  }

  async function clearOrgFolders(orgId: string): Promise<void> {
    await db.folders.where('organization').equals(orgId).delete()
  }

  async function deleteNote(noteId: string): Promise<void> {
    await db.notes.delete(noteId)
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
    deleteNote,
    clearOrgNotes,
    // Folders
    getFolders,
    getFolder,
    saveFolder,
    saveFolders,
    deleteFolder,
    clearOrgFolders,
    // Cache
    isCacheStale,
    clearAllData
  }
}
