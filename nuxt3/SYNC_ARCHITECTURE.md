# DevFlow Sync Architecture - Complete Technical Specification

## Overview

This document specifies a complete offline-first, real-time collaborative system with full version history for all entities.

---

## Part 1: Version Control System

### 1.1 Core Principles

Every entity (Card, TimeEntry, Project, Note, etc.) will have:

1. **Version Number** - Increments on every change
2. **Version History** - Full snapshot of every previous state
3. **Vector Clock** - For distributed conflict detection
4. **Field-Level Timestamps** - Track when each field was last modified

### 1.2 Entity Schema (Enhanced)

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

### 1.3 Version History Schema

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

### 1.4 MongoDB Collections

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

// Indexes for card_versions
db.card_versions.createIndex({ entityId: 1, version: -1 })
db.card_versions.createIndex({ entityId: 1, createdAt: -1 })
db.card_versions.createIndex({ createdBy: 1, createdAt: -1 })
```

### 1.5 IndexedDB Schema (Client)

```typescript
// Using Dexie.js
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
  // Current state tables (indexed for queries)
  cards: '_id, organization, project, status, [organization+archived], [organization+project+archived]',
  timeEntries: '_id, organization, project, card, user, startTime, [organization+user+startTime]',
  projects: '_id, organization, slug',

  // Version history tables
  cardVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',
  timeEntryVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',
  projectVersions: '_id, entityId, version, createdAt, createdBy, [entityId+version]',

  // Sync infrastructure
  syncQueue: '_id, entityType, entityId, status, createdAt, [status+createdAt]',
  syncMetadata: 'key'  // Single row for sync state
})
```

---

## Part 2: Sync Operations

### 2.1 Sync Queue Entry

```typescript
interface SyncOperation {
  _id: string

  // What entity this affects
  entityType: 'card' | 'timeEntry' | 'project' | 'note'
  entityId: string
  organizationId: string

  // Operation details
  operationType: 'create' | 'update' | 'delete'
  payload: Record<string, any>      // The changes to apply

  // Version info
  baseVersion: number               // Version we branched from
  localVersion: number              // Our new version number

  // State
  status: 'pending' | 'syncing' | 'synced' | 'conflict' | 'failed'

  // Metadata
  createdAt: Date
  createdBy: string
  deviceId: string

  // Retry handling
  attempts: number
  lastAttempt?: Date
  lastError?: string

  // Conflict resolution
  conflictResolution?: {
    strategy: 'local-wins' | 'server-wins' | 'merge' | 'manual'
    resolvedAt: Date
    resolvedBy: string
  }
}
```

### 2.2 Creating a Sync Operation

```typescript
// composables/useSyncEngine.ts

async function createSyncOperation(
  entityType: EntityType,
  entityId: string,
  operationType: OperationType,
  payload: Record<string, any>,
  baseVersion: number
): Promise<SyncOperation> {
  const auth = useAuth()
  const deviceId = useDeviceId()

  const operation: SyncOperation = {
    _id: generateUUID(),
    entityType,
    entityId,
    organizationId: payload.organization || getCurrentOrgId(),
    operationType,
    payload,
    baseVersion,
    localVersion: baseVersion + 1,
    status: 'pending',
    createdAt: new Date(),
    createdBy: auth.user.value._id,
    deviceId: deviceId.value,
    attempts: 0
  }

  await db.syncQueue.add(operation)

  return operation
}
```

### 2.3 Processing the Sync Queue

```typescript
// composables/useSyncEngine.ts

class SyncEngine {
  private isProcessing = false
  private socket: Socket | null = null

  async processQueue(): Promise<void> {
    if (this.isProcessing) return
    if (!navigator.onLine) return

    this.isProcessing = true

    try {
      const pending = await db.syncQueue
        .where('status')
        .anyOf(['pending', 'failed'])
        .and(op => op.attempts < 5)  // Max 5 retries
        .sortBy('createdAt')

      for (const operation of pending) {
        await this.processOperation(operation)
      }
    } finally {
      this.isProcessing = false
    }
  }

  private async processOperation(operation: SyncOperation): Promise<void> {
    // Mark as syncing
    await db.syncQueue.update(operation._id, {
      status: 'syncing',
      attempts: operation.attempts + 1,
      lastAttempt: new Date()
    })

    try {
      const result = await this.sendToServer(operation)

      if (result.success) {
        // Update local entity with server's version
        await this.applyServerResponse(operation, result.data)

        // Mark operation as synced
        await db.syncQueue.update(operation._id, { status: 'synced' })

        // Broadcast to other tabs
        this.broadcastToTabs('sync:completed', operation.entityId)
      }
    } catch (error) {
      if (error.status === 409) {
        // Conflict detected
        await this.handleConflict(operation, error.serverVersion)
      } else {
        // Other error - mark as failed for retry
        await db.syncQueue.update(operation._id, {
          status: 'failed',
          lastError: error.message
        })
      }
    }
  }

  private async sendToServer(operation: SyncOperation): Promise<SyncResponse> {
    const endpoint = `/api/${operation.entityType}s`

    switch (operation.operationType) {
      case 'create':
        return await $fetch(endpoint, {
          method: 'POST',
          body: {
            ...operation.payload,
            _clientId: operation._id,  // For deduplication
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
          body: {
            _baseVersion: operation.baseVersion
          }
        })
    }
  }
}
```

---

## Part 3: Conflict Detection & Resolution

### 3.1 Conflict Types

```typescript
enum ConflictType {
  // Same entity modified by multiple users
  CONCURRENT_EDIT = 'concurrent_edit',

  // Entity was deleted by another user while we edited it
  EDIT_DELETE = 'edit_delete',

  // We deleted entity that another user edited
  DELETE_EDIT = 'delete_edit',

  // Parent entity (project/org) was deleted
  ORPHANED = 'orphaned',

  // Order conflict in drag-drop operations
  ORDER_CONFLICT = 'order_conflict'
}

interface Conflict {
  _id: string
  type: ConflictType
  entityType: EntityType
  entityId: string

  localVersion: EntityVersion
  serverVersion: EntityVersion

  // Field-level conflict details
  conflictingFields: {
    field: string
    localValue: any
    serverValue: any
    localModifiedAt: Date
    serverModifiedAt: Date
    localModifiedBy: string
    serverModifiedBy: string
  }[]

  // Non-conflicting changes that can auto-merge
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

interface ConflictResolution {
  strategy: 'local-wins' | 'server-wins' | 'merge' | 'manual'
  resolvedBy: string
  mergedVersion?: Record<string, any>
}
```

### 3.2 Conflict Detection Algorithm

```typescript
// server/utils/conflictDetection.ts

function detectConflict(
  incomingChange: SyncOperation,
  serverEntity: VersionedEntity
): Conflict | null {
  // Case 1: No conflict if versions match
  if (incomingChange.baseVersion === serverEntity._version) {
    return null
  }

  // Case 2: Entity was deleted on server
  if (serverEntity._deletedAt !== null) {
    return {
      type: ConflictType.EDIT_DELETE,
      // ... build conflict object
    }
  }

  // Case 3: Concurrent edit - check field-level
  const conflictingFields: ConflictField[] = []
  const autoMergeableFields: AutoMergeField[] = []

  for (const [field, newValue] of Object.entries(incomingChange.payload)) {
    // Skip metadata fields
    if (field.startsWith('_')) continue

    const serverFieldVersion = serverEntity._fieldVersions[field]
    const incomingFieldVersion = incomingChange.baseVersion

    // Field was modified on server after our base version
    if (serverFieldVersion && serverFieldVersion.version > incomingFieldVersion) {
      // Check if values are actually different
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
      // No conflict for this field - can auto-merge
      autoMergeableFields.push({
        field,
        value: newValue,
        source: 'local'
      })
    }
  }

  // If no field conflicts, we can auto-merge
  if (conflictingFields.length === 0) {
    return null  // Will auto-merge
  }

  return {
    _id: generateUUID(),
    type: ConflictType.CONCURRENT_EDIT,
    entityType: incomingChange.entityType,
    entityId: incomingChange.entityId,
    conflictingFields,
    autoMergeableFields,
    status: 'pending',
    createdAt: new Date()
  }
}
```

### 3.3 Conflict Resolution Strategies

```typescript
// composables/useConflictResolver.ts

class ConflictResolver {

  // Strategy 1: Last-Write-Wins (by timestamp)
  async resolveLastWriteWins(conflict: Conflict): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    for (const field of conflict.conflictingFields) {
      // Take the most recent change
      if (field.localModifiedAt > field.serverModifiedAt) {
        merged[field.field] = field.localValue
      } else {
        merged[field.field] = field.serverValue
      }
    }

    // Include auto-mergeable fields
    for (const field of conflict.autoMergeableFields) {
      merged[field.field] = field.value
    }

    return merged
  }

  // Strategy 2: Server-Wins (safest for collaboration)
  async resolveServerWins(conflict: Conflict): Promise<Record<string, any>> {
    const merged: Record<string, any> = {}

    // Take all server values for conflicts
    for (const field of conflict.conflictingFields) {
      merged[field.field] = field.serverValue
    }

    // But still apply non-conflicting local changes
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
      // Different strategies per field type
      switch (getFieldType(conflict.entityType, field.field)) {
        case 'text':
          // For text fields, take longer/more detailed version
          // or flag for manual review if both changed significantly
          if (typeof field.localValue === 'string' && typeof field.serverValue === 'string') {
            if (field.localValue.length > field.serverValue.length * 1.5) {
              merged[field.field] = field.localValue
            } else if (field.serverValue.length > field.localValue.length * 1.5) {
              merged[field.field] = field.serverValue
            } else {
              // Similar lengths - needs manual review
              throw new NeedsManualResolutionError(field)
            }
          }
          break

        case 'status':
          // For status, take the one that represents "more progress"
          merged[field.field] = resolveStatusConflict(field.localValue, field.serverValue)
          break

        case 'array':
          // For arrays (like tags, members), merge them
          merged[field.field] = [...new Set([
            ...(field.localValue || []),
            ...(field.serverValue || [])
          ])]
          break

        case 'number':
          // For numbers, take the most recent
          if (field.localModifiedAt > field.serverModifiedAt) {
            merged[field.field] = field.localValue
          } else {
            merged[field.field] = field.serverValue
          }
          break

        case 'date':
          // For dates, take the most recent change
          if (field.localModifiedAt > field.serverModifiedAt) {
            merged[field.field] = field.localValue
          } else {
            merged[field.field] = field.serverValue
          }
          break

        default:
          // Default: last-write-wins
          if (field.localModifiedAt > field.serverModifiedAt) {
            merged[field.field] = field.localValue
          } else {
            merged[field.field] = field.serverValue
          }
      }
    }

    // Include auto-mergeable fields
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
      if (choice === 'local') {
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
}

// Status progression for smart merge
const STATUS_PROGRESSION = ['backlog', 'todo', 'developing', 'review', 'published']

function resolveStatusConflict(local: string, server: string): string {
  const localIndex = STATUS_PROGRESSION.indexOf(local)
  const serverIndex = STATUS_PROGRESSION.indexOf(server)

  // Take the status that represents more progress
  return localIndex > serverIndex ? local : server
}
```

### 3.4 Conflict UI Component

```vue
<!-- components/ConflictResolutionModal.vue -->
<template>
  <Dialog v-model:visible="visible" modal header="Resolve Conflict" :style="{ width: '700px' }">
    <div class="conflict-info">
      <p class="conflict-message">
        This {{ conflict.entityType }} was modified by
        <strong>{{ getUsername(conflict.serverVersion.createdBy) }}</strong>
        while you were editing it.
      </p>
    </div>

    <div class="conflict-fields">
      <div v-for="field in conflict.conflictingFields" :key="field.field" class="field-conflict">
        <h4>{{ formatFieldName(field.field) }}</h4>

        <div class="versions">
          <div
            class="version local"
            :class="{ selected: choices[field.field] === 'local' }"
            @click="choices[field.field] = 'local'"
          >
            <div class="version-header">
              <span class="label">Your version</span>
              <span class="meta">{{ formatDate(field.localModifiedAt) }}</span>
            </div>
            <div class="version-value">{{ formatValue(field.localValue) }}</div>
          </div>

          <div
            class="version server"
            :class="{ selected: choices[field.field] === 'server' }"
            @click="choices[field.field] = 'server'"
          >
            <div class="version-header">
              <span class="label">{{ getUsername(field.serverModifiedBy) }}'s version</span>
              <span class="meta">{{ formatDate(field.serverModifiedAt) }}</span>
            </div>
            <div class="version-value">{{ formatValue(field.serverValue) }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="auto-merged" v-if="conflict.autoMergeableFields.length">
      <h4>Automatically merged (no conflict)</h4>
      <ul>
        <li v-for="field in conflict.autoMergeableFields" :key="field.field">
          {{ formatFieldName(field.field) }}: {{ formatValue(field.value) }}
        </li>
      </ul>
    </div>

    <template #footer>
      <div class="quick-actions">
        <Button label="Keep all mine" severity="secondary" @click="keepAllLocal" />
        <Button label="Keep all theirs" severity="secondary" @click="keepAllServer" />
      </div>
      <Button label="Resolve" @click="resolve" :disabled="!allFieldsChosen" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  conflict: Conflict
}>()

const emit = defineEmits<{
  resolved: [mergedData: Record<string, any>]
}>()

const visible = ref(true)
const choices = ref<Record<string, 'local' | 'server'>>({})

const allFieldsChosen = computed(() =>
  props.conflict.conflictingFields.every(f => choices.value[f.field])
)

function keepAllLocal() {
  props.conflict.conflictingFields.forEach(f => {
    choices.value[f.field] = 'local'
  })
}

function keepAllServer() {
  props.conflict.conflictingFields.forEach(f => {
    choices.value[f.field] = 'server'
  })
}

async function resolve() {
  const resolver = useConflictResolver()
  const merged = await resolver.resolveManually(props.conflict, choices.value)
  emit('resolved', merged)
  visible.value = false
}
</script>
```

---

## Part 4: Real-Time Updates

### 4.1 WebSocket Server Setup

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
    console.log(`User connected: ${socket.data.user._id}`)

    // Join organization room
    socket.on('join:organization', async (orgId: string) => {
      // Verify user belongs to org
      const hasAccess = await userBelongsToOrg(socket.data.user._id, orgId)
      if (hasAccess) {
        socket.join(`org:${orgId}`)
        socket.data.currentOrg = orgId

        // Notify others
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

    // Handle disconnect
    socket.on('disconnect', () => {
      if (socket.data.currentOrg) {
        socket.to(`org:${socket.data.currentOrg}`).emit('user:left', {
          userId: socket.data.user._id
        })
      }
    })
  })

  // Store io instance for use in API routes
  nitroApp.hooks.hook('request', (event) => {
    event.context.io = io
  })
})
```

### 4.2 Broadcasting Changes from API

```typescript
// server/api/cards/[id].put.ts

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const user = event.context.user
  const io = event.context.io

  // Get current card for version check
  const currentCard = await Card.findById(id)

  if (!currentCard) {
    throw createError({ statusCode: 404, message: 'Card not found' })
  }

  // Check for conflicts
  if (body._baseVersion !== undefined && body._baseVersion !== currentCard._version) {
    // Conflict detected
    const conflict = detectConflict(body, currentCard)

    if (conflict && conflict.conflictingFields.length > 0) {
      throw createError({
        statusCode: 409,
        message: 'Conflict detected',
        data: {
          conflict,
          serverVersion: currentCard
        }
      })
    }
  }

  // Calculate field-level versions
  const fieldVersions = { ...currentCard._fieldVersions }
  const changes: Change[] = []

  for (const [field, value] of Object.entries(body)) {
    if (field.startsWith('_')) continue
    if (!deepEqual(currentCard[field], value)) {
      fieldVersions[field] = {
        version: currentCard._version + 1,
        modifiedAt: new Date(),
        modifiedBy: user._id
      }
      changes.push({
        field,
        oldValue: currentCard[field],
        newValue: value
      })
    }
  }

  // Update the card
  const newVersion = currentCard._version + 1

  const updated = await Card.findByIdAndUpdate(
    id,
    {
      ...body,
      _version: newVersion,
      _updatedAt: new Date(),
      _lastModifiedBy: user._id,
      _lastModifiedDevice: body._deviceId,
      _fieldVersions: fieldVersions,
      [`_vectorClock.${body._deviceId}`]: newVersion
    },
    { new: true }
  ).populate('project', 'name color slug')

  // Save version history
  await CardVersion.create({
    entityType: 'card',
    entityId: id,
    version: newVersion,
    snapshot: updated.toObject(),
    changes,
    createdAt: new Date(),
    createdBy: user._id,
    createdByDevice: body._deviceId,
    changeType: 'update',
    changeSource: 'local'
  })

  // Broadcast to other users in the organization
  io.to(`org:${currentCard.organization}`).emit('card:updated', {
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

### 4.3 Client WebSocket Handler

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
      auth: {
        token: token.value,
        deviceId: deviceId.value
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity
    })

    socket.value.on('connect', () => {
      isConnected.value = true

      // Rejoin current organization room
      if (mainStore.organization) {
        socket.value?.emit('join:organization', mainStore.organization._id)
      }
    })

    socket.value.on('disconnect', () => {
      isConnected.value = false
    })

    // Card events
    socket.value.on('card:created', handleCardCreated)
    socket.value.on('card:updated', handleCardUpdated)
    socket.value.on('card:deleted', handleCardDeleted)

    // Time entry events
    socket.value.on('timeEntry:created', handleTimeEntryCreated)
    socket.value.on('timeEntry:updated', handleTimeEntryUpdated)
    socket.value.on('timeEntry:deleted', handleTimeEntryDeleted)

    // Presence events
    socket.value.on('user:joined', handleUserJoined)
    socket.value.on('user:left', handleUserLeft)
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
    isConnected.value = false
  }

  async function handleCardUpdated(event: CardUpdatedEvent) {
    // Ignore our own changes (already applied optimistically)
    if (event.deviceId === deviceId.value) {
      return
    }

    const orgId = mainStore.organization?._id
    if (!orgId) return

    // Get local card
    const localCard = await db.cards.get(event.cardId)

    if (!localCard) {
      // Card doesn't exist locally - fetch it
      const card = await $fetch(`/api/cards/${event.cardId}`)
      await db.cards.add(card)
      cardsStore.addCard(orgId, card)
      return
    }

    // Check if we have pending local changes for this card
    const pendingOps = await db.syncQueue
      .where('entityId')
      .equals(event.cardId)
      .and(op => op.status === 'pending')
      .toArray()

    if (pendingOps.length > 0) {
      // We have pending changes - need to handle potential conflict
      // The conflict will be resolved when we try to sync
      console.log('Remote update received for card with pending local changes')
      return
    }

    // No local changes - safe to apply remote update
    await db.cards.update(event.cardId, {
      ...event.changes,
      _version: event.version,
      _updatedAt: event.timestamp
    })

    // Update Pinia store
    cardsStore.applyRemoteUpdate(orgId, event.cardId, event.changes)

    // Show notification
    if (event.updatedBy !== user.value?._id) {
      showToast({
        severity: 'info',
        summary: 'Card updated',
        detail: `${event.updatedByName} updated a card`,
        life: 3000
      })
    }
  }

  async function handleCardCreated(event: CardCreatedEvent) {
    if (event.deviceId === deviceId.value) return

    const orgId = mainStore.organization?._id
    if (!orgId) return

    // Add to local DB
    await db.cards.add(event.card)

    // Add to store
    cardsStore.addCard(orgId, event.card)

    showToast({
      severity: 'info',
      summary: 'New card',
      detail: `${event.createdByName} created "${event.card.title}"`,
      life: 3000
    })
  }

  async function handleCardDeleted(event: CardDeletedEvent) {
    if (event.deviceId === deviceId.value) return

    const orgId = mainStore.organization?._id
    if (!orgId) return

    // Soft delete in local DB
    await db.cards.update(event.cardId, {
      _deletedAt: event.timestamp,
      archived: true
    })

    // Remove from store
    cardsStore.removeCard(orgId, event.cardId)
  }

  // Watch for organization changes
  watch(() => mainStore.organization, (newOrg, oldOrg) => {
    if (oldOrg) {
      socket.value?.emit('leave:organization', oldOrg._id)
    }
    if (newOrg) {
      socket.value?.emit('join:organization', newOrg._id)
    }
  })

  return {
    socket,
    isConnected,
    connect,
    disconnect
  }
}
```

---

## Part 5: Version History API

### 5.1 Get Entity History

```typescript
// server/api/cards/[id]/history.get.ts

export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const query = getQuery(event)

  const limit = parseInt(query.limit as string) || 50
  const offset = parseInt(query.offset as string) || 0

  // Verify access to card
  const card = await Card.findById(cardId)
  if (!card) {
    throw createError({ statusCode: 404, message: 'Card not found' })
  }

  // Get version history
  const versions = await CardVersion.find({ entityId: cardId })
    .sort({ version: -1 })
    .skip(offset)
    .limit(limit)
    .populate('createdBy', 'name avatarUrl')
    .lean()

  const total = await CardVersion.countDocuments({ entityId: cardId })

  return {
    versions,
    total,
    hasMore: offset + versions.length < total
  }
})
```

### 5.2 Get Specific Version

```typescript
// server/api/cards/[id]/versions/[version].get.ts

export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const version = parseInt(getRouterParam(event, 'version') as string)

  const versionRecord = await CardVersion.findOne({
    entityId: cardId,
    version
  }).populate('createdBy', 'name avatarUrl')

  if (!versionRecord) {
    throw createError({ statusCode: 404, message: 'Version not found' })
  }

  return versionRecord
})
```

### 5.3 Restore to Version

```typescript
// server/api/cards/[id]/restore.post.ts

export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const body = await readBody(event)
  const targetVersion = body.version
  const user = event.context.user
  const io = event.context.io

  // Get the version to restore
  const versionRecord = await CardVersion.findOne({
    entityId: cardId,
    version: targetVersion
  })

  if (!versionRecord) {
    throw createError({ statusCode: 404, message: 'Version not found' })
  }

  // Get current card
  const currentCard = await Card.findById(cardId)
  if (!currentCard) {
    throw createError({ statusCode: 404, message: 'Card not found' })
  }

  const newVersion = currentCard._version + 1

  // Restore the snapshot
  const restoredData = {
    ...versionRecord.snapshot,
    _version: newVersion,
    _updatedAt: new Date(),
    _lastModifiedBy: user._id
  }

  // Remove fields that shouldn't be restored
  delete restoredData._id
  delete restoredData._version
  delete restoredData._createdAt

  const updated = await Card.findByIdAndUpdate(cardId, restoredData, { new: true })

  // Create version record for the restore
  await CardVersion.create({
    entityType: 'card',
    entityId: cardId,
    version: newVersion,
    snapshot: updated.toObject(),
    changes: [{ field: '_restored', oldValue: currentCard._version, newValue: targetVersion }],
    createdAt: new Date(),
    createdBy: user._id,
    changeType: 'restore',
    changeSource: 'local'
  })

  // Broadcast
  io.to(`org:${currentCard.organization}`).emit('card:updated', {
    cardId,
    changes: restoredData,
    version: newVersion,
    updatedBy: user._id,
    updatedByName: user.name,
    timestamp: new Date(),
    isRestore: true,
    restoredFromVersion: targetVersion
  })

  return updated
})
```

### 5.4 Compare Versions

```typescript
// server/api/cards/[id]/compare.get.ts

export default defineEventHandler(async (event) => {
  const cardId = getRouterParam(event, 'id')
  const query = getQuery(event)

  const versionA = parseInt(query.from as string)
  const versionB = parseInt(query.to as string)

  const [recordA, recordB] = await Promise.all([
    CardVersion.findOne({ entityId: cardId, version: versionA }),
    CardVersion.findOne({ entityId: cardId, version: versionB })
  ])

  if (!recordA || !recordB) {
    throw createError({ statusCode: 404, message: 'Version not found' })
  }

  // Calculate diff
  const diff: FieldDiff[] = []
  const allFields = new Set([
    ...Object.keys(recordA.snapshot),
    ...Object.keys(recordB.snapshot)
  ])

  for (const field of allFields) {
    if (field.startsWith('_')) continue  // Skip metadata

    const valueA = recordA.snapshot[field]
    const valueB = recordB.snapshot[field]

    if (!deepEqual(valueA, valueB)) {
      diff.push({
        field,
        from: valueA,
        to: valueB,
        type: valueA === undefined ? 'added' : valueB === undefined ? 'removed' : 'modified'
      })
    }
  }

  return {
    from: recordA,
    to: recordB,
    diff
  }
})
```

---

## Part 6: Version History UI

### 6.1 History Panel Component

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
          <AppAvatar :name="version.createdBy.name" :src="version.createdBy.avatarUrl" size="20px" />
          <span>{{ version.createdBy.name }}</span>
        </div>

        <div class="version-changes">
          <span v-if="version.changeType === 'create'" class="badge create">Created</span>
          <span v-else-if="version.changeType === 'restore'" class="badge restore">Restored</span>
          <span v-else class="badge update">
            {{ version.changes.length }} change{{ version.changes.length > 1 ? 's' : '' }}
          </span>
        </div>

        <ul v-if="version.changes.length && expandedVersions.includes(version._id)" class="changes-list">
          <li v-for="change in version.changes" :key="change.field">
            <strong>{{ formatFieldName(change.field) }}:</strong>
            <span class="old-value">{{ formatValue(change.oldValue) }}</span>
            <i class="pi pi-arrow-right" />
            <span class="new-value">{{ formatValue(change.newValue) }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="hasMore" class="load-more">
      <Button label="Load more" @click="loadMore" :loading="loading" />
    </div>

    <!-- Version detail/restore dialog -->
    <Dialog v-model:visible="showVersionDialog" header="Version Details" :style="{ width: '600px' }">
      <template v-if="selectedVersion">
        <div class="version-detail">
          <h4>Version {{ selectedVersion.version }}</h4>
          <p>{{ formatDate(selectedVersion.createdAt) }} by {{ selectedVersion.createdBy.name }}</p>

          <div class="snapshot-preview">
            <pre>{{ JSON.stringify(selectedVersion.snapshot, null, 2) }}</pre>
          </div>
        </div>

        <template #footer>
          <Button
            label="Restore this version"
            severity="warning"
            @click="restoreVersion(selectedVersion.version)"
            :loading="restoring"
          />
          <Button
            label="Compare with current"
            severity="secondary"
            @click="compareWithCurrent(selectedVersion.version)"
          />
        </template>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  entityType: 'card' | 'timeEntry' | 'project'
  entityId: string
  currentVersion: number
}>()

const emit = defineEmits<{
  restored: [version: number]
}>()

const versions = ref<EntityVersion[]>([])
const total = ref(0)
const hasMore = ref(false)
const loading = ref(false)
const restoring = ref(false)
const offset = ref(0)
const expandedVersions = ref<string[]>([])
const selectedVersion = ref<EntityVersion | null>(null)
const showVersionDialog = ref(false)

async function loadVersions() {
  loading.value = true
  try {
    const response = await $fetch(`/api/${props.entityType}s/${props.entityId}/history`, {
      params: { offset: offset.value, limit: 20 }
    })

    if (offset.value === 0) {
      versions.value = response.versions
    } else {
      versions.value.push(...response.versions)
    }

    total.value = response.total
    hasMore.value = response.hasMore
  } finally {
    loading.value = false
  }
}

function loadMore() {
  offset.value += 20
  loadVersions()
}

function selectVersion(version: EntityVersion) {
  selectedVersion.value = version
  showVersionDialog.value = true
}

async function restoreVersion(version: number) {
  if (!confirm(`Restore to version ${version}? This will create a new version.`)) return

  restoring.value = true
  try {
    await $fetch(`/api/${props.entityType}s/${props.entityId}/restore`, {
      method: 'POST',
      body: { version }
    })

    showVersionDialog.value = false
    emit('restored', version)

    // Reload history
    offset.value = 0
    await loadVersions()
  } finally {
    restoring.value = false
  }
}

onMounted(() => {
  loadVersions()
})
</script>
```

---

## Part 7: Complete Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            COMPLETE DATA FLOW                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  USER ACTION (e.g., drag card to new column)                                │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         1. OPTIMISTIC UPDATE                         │   │
│  │  • Increment local version: card._version++                          │   │
│  │  • Update field version: card._fieldVersions.status = { ... }        │   │
│  │  • Apply to Pinia store (UI updates instantly)                       │   │
│  │  • Save to IndexedDB                                                 │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         2. QUEUE SYNC OPERATION                      │   │
│  │  • Create SyncOperation { type: 'update', payload, baseVersion }     │   │
│  │  • Save to IndexedDB syncQueue table                                 │   │
│  │  • Status: 'pending'                                                 │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         3. ONLINE CHECK                              │   │
│  │  • If online: process immediately                                    │   │
│  │  • If offline: wait for reconnection                                 │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼ (if online)                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         4. SEND TO SERVER                            │   │
│  │  PUT /api/cards/:id                                                  │   │
│  │  Body: { status: 'done', _baseVersion: 41 }                          │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         5. SERVER PROCESSING                         │   │
│  │  a. Check baseVersion vs current version                             │   │
│  │     • If match: proceed                                              │   │
│  │     • If mismatch: detect conflicts                                  │   │
│  │  b. If no conflict (or auto-mergeable):                              │   │
│  │     • Save to MongoDB with new version                               │   │
│  │     • Create version history record                                  │   │
│  │     • Broadcast via WebSocket                                        │   │
│  │  c. If conflict:                                                     │   │
│  │     • Return 409 with conflict details                               │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ├─────────────────────────┼─────────────────────────────┐             │
│       ▼ (success)               ▼ (conflict)                  ▼ (broadcast) │
│  ┌─────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐   │
│  │ 6a. RECONCILE   │   │ 6b. HANDLE CONFLICT │   │ 6c. OTHER CLIENTS   │   │
│  │ • Update local  │   │ • Show conflict UI  │   │ • Receive WS event  │   │
│  │   with server   │   │ • User resolves     │   │ • Ignore own device │   │
│  │   response      │   │ • Re-sync with      │   │ • Check for local   │   │
│  │ • Mark synced   │   │   resolution        │   │   pending changes   │   │
│  │ • Clear queue   │   │                     │   │ • Apply if no       │   │
│  └─────────────────┘   └─────────────────────┘   │   conflict          │   │
│                                                   └─────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

                              RECONNECTION FLOW

┌─────────────────────────────────────────────────────────────────────────────┐
│  OFFLINE → ONLINE                                                           │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 1. PROCESS PENDING QUEUE                                             │   │
│  │    For each pending operation:                                       │   │
│  │    • Send to server                                                  │   │
│  │    • Handle success/conflict                                         │   │
│  │    • Update local state                                              │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 2. FETCH REMOTE CHANGES                                              │   │
│  │    GET /api/cards?since=lastSyncTimestamp                            │   │
│  │    • Get all changes we missed while offline                         │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 3. RECONCILE LOCAL STATE                                             │   │
│  │    For each remote change:                                           │   │
│  │    • Check if entity has pending local changes                       │   │
│  │    • If no conflict: apply remote change                             │   │
│  │    • If conflict: queue for resolution                               │   │
│  └──────────────────────────────┬──────────────────────────────────────┘   │
│                                 │                                           │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 4. REJOIN WEBSOCKET ROOMS                                            │   │
│  │    • Reconnect WebSocket                                             │   │
│  │    • Join organization room                                          │   │
│  │    • Start receiving real-time updates                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Part 8: Implementation Phases (Updated)

### Phase 1: Testing Infrastructure (1-2 days)
*Same as before*

### Phase 2: Version Control Schema (2 days)
```
[ ] 2.1 Update MongoDB models with version fields
[ ] 2.2 Create version history collections
[ ] 2.3 Add indexes for version queries
[ ] 2.4 Create IndexedDB schema with Dexie
[ ] 2.5 Migration script for existing data
```

### Phase 3: Local-First Storage (2-3 days)
```
[ ] 3.1 Create useOfflineStorage composable
[ ] 3.2 Implement IndexedDB CRUD operations
[ ] 3.3 Create sync queue table and operations
[ ] 3.4 Implement optimistic updates
[ ] 3.5 Add version tracking to all mutations
```

### Phase 4: Sync Engine (3-4 days)
```
[ ] 4.1 Create SyncEngine class
[ ] 4.2 Implement queue processing
[ ] 4.3 Add online/offline detection
[ ] 4.4 Implement reconnection flow
[ ] 4.5 Add conflict detection
[ ] 4.6 Create conflict resolution strategies
[ ] 4.7 Build conflict resolution UI
```

### Phase 5: Real-Time Layer (2-3 days)
```
[ ] 5.1 Set up Socket.io server
[ ] 5.2 Create useRealtimeSync composable
[ ] 5.3 Implement event handlers
[ ] 5.4 Add broadcasting to API routes
[ ] 5.5 Handle WebSocket reconnection
```

### Phase 6: Version History UI (2 days)
```
[ ] 6.1 Create VersionHistoryPanel component
[ ] 6.2 Add history API endpoints
[ ] 6.3 Implement version comparison
[ ] 6.4 Add restore functionality
[ ] 6.5 Integrate into Card/TimeEntry forms
```

### Phase 7: Component Integration (2-3 days)
```
[ ] 7.1 Update stores to use new sync engine
[ ] 7.2 Update Kanban with real-time updates
[ ] 7.3 Add conflict indicators to UI
[ ] 7.4 Add sync status indicators
[ ] 7.5 Add offline mode indicators
```

### Phase 8: Testing & Polish (2-3 days)
```
[ ] 8.1 Unit tests for sync engine
[ ] 8.2 Integration tests for conflict resolution
[ ] 8.3 E2E tests for offline scenarios
[ ] 8.4 E2E tests for real-time collaboration
[ ] 8.5 Performance testing
[ ] 8.6 Bug fixes and edge cases
```

---

## Summary

This architecture provides:

| Feature | Implementation |
|---------|----------------|
| **Full version history** | Every change creates a version record with full snapshot |
| **Field-level tracking** | Know exactly when each field was last modified and by whom |
| **Offline-first** | IndexedDB + sync queue, works fully offline |
| **Real-time collaboration** | WebSocket broadcasts changes to all connected users |
| **Conflict resolution** | Multiple strategies (auto-merge, last-write-wins, manual) |
| **Restore capability** | Restore any entity to any previous version |
| **Audit trail** | Complete history of who changed what and when |

**Total estimated effort:** 16-22 days

Want me to update the main `IMPLEMENTATION_PLAN.md` to incorporate this architecture, or should this remain as a separate detailed specification?