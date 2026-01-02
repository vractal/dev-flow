# Cards Loading & Organization Switching - Status Document

## Current State (January 2025)

### What Was Done

#### 1. Store Architecture - Organization-Scoped Cards
**File:** `stores/main.ts`

Cards are now stored per-organization to prevent showing wrong org's cards:

```typescript
cardsByOrg: Record<string, OrgCards>  // { "org-id": { cards: [...], loadedAt: timestamp } }
```

The `cards` getter returns only current org's cards:
```typescript
cards: (state): Card[] => {
  if (!state.organization) return []
  const orgData = state.cardsByOrg[state.organization._id]
  return orgData?.cards || []
}
```

#### 2. Non-Blocking Organization Switch
**File:** `stores/main.ts`

`switchOrganization()` is now synchronous for instant UI feedback:
```typescript
switchOrganization(organization: Organization) {
  this.setOrganization(organization)  // Instant - UI updates immediately
  this.loadProjects()                  // Background - no await
  this.loadCards()                     // Background - no await
}
```

#### 3. API Optimization
**File:** `server/api/cards/index.get.ts`

- Removed `.populate('members')` which was causing slow queries
- Added `.limit(500)` to prevent massive result sets
- Kept `.populate('project')` for display needs
- Query now returns in ~200-500ms instead of hanging

#### 4. MongoDB Indexes
**File:** `server/models/Card.ts`

Added compound indexes for common queries:
```typescript
CardSchema.index({ organization: 1, archived: 1, order: 1 })
CardSchema.index({ organization: 1, project: 1, archived: 1 })
CardSchema.index({ project: 1, archived: 1, status: 1 })
CardSchema.index({ members: 1, archived: 1 })
```

#### 5. Page-Level Data Loading
**Files:** `pages/projects/index.vue`, `pages/projects/[id].vue`

Pages call `loadCards()` on mount:
```typescript
onMounted(() => {
  if (mainStore.organization) {
    mainStore.loadCards()
  }
})
```

### What Still Needs Work

#### 1. Organization Switch UX
- Highlight changes but feels slightly sluggish
- May need optimistic UI updates
- Consider showing loading state in header during transition

#### 2. Data Persistence
- Currently no sessionStorage/localStorage persistence
- Page refresh requires full data reload
- Previous persistence plugin attempt was removed due to complexity

#### 3. Projects Loading
- Projects still loaded with `await` which may cause slight delay
- Could be made fully non-blocking like cards

#### 4. Kanban Rendering Performance
- Large card counts may still cause rendering lag
- `content-visibility: auto` was added but later simplified
- Virtual scrolling not fully implemented

#### 5. Duplicate Request Prevention
- `cardsLoading` flag prevents duplicates but is global
- If user switches orgs rapidly, requests may queue up
- Consider per-org loading state or request cancellation

### Key Files

| File | Purpose |
|------|---------|
| `stores/main.ts` | Pinia store with org-scoped cards |
| `server/api/cards/index.get.ts` | Cards API endpoint |
| `server/models/Card.ts` | Mongoose model with indexes |
| `components/Kanban.vue` | Kanban board component |
| `components/KanbanCard.vue` | Individual card component |
| `components/organizations/OrganizationsList.vue` | Org switching UI |
| `pages/projects/index.vue` | Projects list page |
| `pages/projects/[id].vue` | Single project page |

### Data Flow

```
User clicks org
    ↓
OrganizationsList.selectOrganization(org)
    ↓
mainStore.switchOrganization(org)
    ↓
setOrganization(org)  ← INSTANT - UI updates here
    ↓
loadProjects()        ← Background
loadCards()           ← Background
    ↓
cards getter returns cardsByOrg[currentOrgId].cards
    ↓
Kanban receives cards via computed prop
    ↓
Kanban.updateColumns() distributes to columns
```

### Database Info
- MongoDB hosted on DigitalOcean
- ~2,567 cards in database
- Connection uses TLS with certificate
- Simple count query: ~190ms
- Cards query with populate: ~200-500ms

### Removed/Disabled

1. **Pinia persistence plugin** - Caused issues with hydration and race conditions
2. **Deferred rendering (isReady)** - Simplified, was causing confusion
3. **Complex caching with TTL** - Simplified to basic per-org storage
4. **Members populate** - Removed from cards query for performance

### Recommended Next Steps

1. **Investigate org switch lag** - Profile what's causing the slight delay
2. **Add loading indicators** - Show spinner in header during org/data loading
3. **Implement proper persistence** - Use sessionStorage with careful hydration
4. **Consider SWR pattern** - Show stale data immediately, refresh in background
5. **Add request cancellation** - Cancel pending requests when switching orgs
6. **Virtual list for cards** - Use vue-virtual-scroller for large card lists
