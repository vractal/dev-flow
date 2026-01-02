# CLAUDE.md - DevFlow Project Guide

## CRITICAL RULES - READ FIRST

1. **When applying styles or fixes to a "page", ALWAYS check ALL related pages** - e.g., if user says "projects page", check BOTH `pages/projects/index.vue` AND `pages/projects/[id].vue`. Never assume which one they mean.

2. **When a component is used in multiple places, apply fixes to ALL usages** - Search for all imports/usages of that component and ensure the fix works everywhere.

3. **Never hardcode colors that should use CSS variables** - Always use `var(--app-primary)`, `var(--app-info)`, etc. for theme-aware colors. The user has spent significant effort making colors theme-aware.

4. **Before saying "done", verify the fix applies to all relevant locations** - Use grep/glob to find all places where the change should apply.

5. **Dark theme is sacred - NEVER modify it** - Only modify light theme or accent color variations.

## Project Overview

DevFlow is a full-stack collaboration and productivity management platform built with Nuxt.js 2 (SSR), Vue.js 2, Express.js, and MongoDB.

### Tech Stack
- **Frontend**: Nuxt 2, Vue 2 (Options API), Bootstrap-Vue, Vuex
- **Backend**: Express.js (as Nuxt server middleware at `/api`)
- **Database**: MongoDB with Mongoose ODM
- **Auth**: Passport.js (GitHub OAuth + Local)
- **Integrations**: AWS S3, Matrix/Element chat, Jitsi video calls

## Quick Start

```bash
yarn install          # Install dependencies
yarn dev              # Dev server at localhost:3000
yarn dev:docker       # Run with Docker Compose
yarn lint             # Run all linters with auto-fix
yarn build && yarn start  # Production build
```

## Project Structure

```
api/                  # Express backend
  models/             # Mongoose schemas (Card, TimeEntry, Project, Profile, etc.)
  routes/             # REST endpoints
  config/             # Auth middleware, passport strategies
components/           # Vue components (Options API)
pages/                # Nuxt file-based routing
store/                # Vuex state (index.js, time.js, chat.js)
plugins/              # Nuxt plugins
layouts/              # Nuxt layouts (default, auth, admin)
```

## Code Style

### JavaScript
- **No semicolons** (enforced by Prettier)
- **Single quotes**
- **2-space indentation**
- **API files**: CommonJS (`require`/`module.exports`)
- **Frontend**: ES6 modules (`import`/`export`)
- **Async**: Use `async/await`

### Naming Conventions
- **Models**: `PascalCase` (TimeEntry, Profile)
- **Routes**: kebab-case (`/time-entries`)
- **Components**: `PascalCase.vue` (TimeEntryForm.vue)
- **Functions/Variables**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Vuex Mutations**: `SET_*` prefix (SET_ENTRIES)

### Vue Components
- Use **Options API** (not Composition API)
- Define prop types
- Use computed properties for derived state

## API Patterns

All routes are prefixed with `/api`. Common patterns:

```javascript
// Route handler (api/routes/example.js)
const express = require('express')
const router = express.Router()
const Model = require('../models/Model')
const auth = require('../config/auth')

router.get('/', auth, async (req, res) => {
  try {
    const items = await Model.find({ userId: req.user._id })
    res.json(items)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
```

### Key Endpoints
- `/api/cards` - Kanban cards CRUD
- `/api/time-entries` - Time tracking CRUD
- `/api/projects` - Projects CRUD
- `/api/organizations` - Organization management
- `/api/auth` - Authentication

## Vuex Store Patterns

```javascript
// store/example.js
export const state = () => ({
  items: [],
  loading: false,
})

export const mutations = {
  SET_ITEMS(state, items) {
    state.items = items
  },
}

export const actions = {
  async fetchItems({ commit }) {
    const items = await this.$axios.$get('/api/items')
    commit('SET_ITEMS', items)
  },
}

export const getters = {
  itemCount: (state) => state.items.length,
}
```

### Key Stores
- `store/index.js` - Organization, projects, cards, chat state
- `store/time.js` - Time entries, active tracking, elapsed time
- `store/chat.js` - Matrix chat rooms and messages

## Adding Features

### New API Route
1. Create model in `api/models/ModelName.js`
2. Create route in `api/routes/routeName.js`
3. Register in `api/index.js`: `app.use('/api/route-name', require('./routes/routeName'))`

### New Page
1. Create `pages/feature/index.vue`
2. Route is auto-generated from file path

### New Component
1. Create in `components/ComponentName.vue`
2. Auto-imported in Nuxt (no manual registration needed)

## Environment Variables

Copy `env.sample` to `.env`:
- `MONGODB_URI` - MongoDB connection string
- `SECRET` - Auth session secret
- `SPACES_KEY` / `SPACES_SECRET` - AWS S3 credentials
- `MATRIX_HOMESERVER` - Matrix chat server
- `JITSI_SERVER_URL` - Jitsi video server

## Git Workflow

**Current branch**: `time-tracker`
**Main branch**: `dev`

### Commit Messages
Follow conventional commits (enforced by commitlint):
```
feat: add new feature
fix: fix a bug
docs: documentation only
refactor: code change without feature/fix
style: formatting, no code change
test: add tests
chore: maintenance
```

### Before Committing
```bash
yarn lint  # Auto-fixes issues
```

## Testing

No test framework is currently configured. When adding tests:
1. Add Jest or Mocha to package.json
2. Create `tests/` directory
3. Update this file with test commands

## Common Issues

### MongoDB Connection
Ensure MongoDB is running locally or `MONGODB_URI` is set correctly.

### Port 3000 in use
Kill existing process or use different port in `nuxt.config.js`.

### Auth not working
Check `SECRET` env variable and session configuration.

## Timer-Desktop Integration

DevFlow's time tracking features are inspired by and integrated with **timer-desktop**, a separate desktop application for time tracking.

### About Timer-Desktop

**Location**: `/Users/macmias/Documents/Projects/timer-desktop`

Timer-desktop is a Vue 3 + Tauri desktop time tracking application that serves as both a design reference and companion app to DevFlow.

**Tech Stack**:
- **Frontend**: Vue 3 (Composition API with `<script setup>`), TypeScript
- **Desktop**: Tauri (Rust-based)
- **State**: Pinia stores
- **UI**: Custom components with clean, compact design

### Key Timer-Desktop Files (Design References)

When working on DevFlow's time tracking, refer to these timer-desktop files for design patterns:

#### `/Users/macmias/Documents/Projects/timer-desktop/src/components/Timer.vue`
- Clean, compact timer input design
- Smart input parsing with @project and #tag syntax
- Project and tags dropdowns with search
- Timer controls (start/stop/pause)
- **Use as reference for**: Input layout, timer display, control buttons

#### `/Users/macmias/Documents/Projects/timer-desktop/src/components/ManualEntryModal.vue`
- Modal for manual time entry
- Date picker, time pickers (start/end)
- Duration calculation and display
- Project dropdown with search
- Card selection integration
- Tags input with autocomplete
- **Use as reference for**: Manual entry UI, form layout, validation

#### `/Users/macmias/Documents/Projects/timer-desktop/src/views/TrackerView.vue`
- Main tracker page layout
- Stats display (today total, week total)
- Component integration
- **Use as reference for**: Page structure, stats presentation

#### `/Users/macmias/Documents/Projects/timer-desktop/src/components/TimelineView.vue`
- Timeline visualization with hour grid
- Drag-to-create time entries
- Week view (7-day columns)
- Day view (single day detail)
- Visual entry blocks with colors
- **Use as reference for**: Timeline implementation, drag interactions, week/day views

### Integration Points

DevFlow's time tracking borrows these patterns from timer-desktop:

1. **Smart Input Parsing**: @project and #tag token detection with autocomplete
2. **Compact Design**: Clean, minimal UI with tab-based modes
3. **Manual Entry**: Date/time/duration pickers with bi-directional sync
4. **Timeline View**: Drag-to-create, week view, entry visualization
5. **Project/Tags/Cards**: Dropdown selection with search

### Key Differences

While DevFlow's time tracking is inspired by timer-desktop, there are important differences:

| Aspect | DevFlow | Timer-Desktop |
|--------|---------|---------------|
| Framework | Vue 2 Options API | Vue 3 Composition API |
| Platform | Web (Nuxt SSR) | Desktop (Tauri) |
| State | Vuex | Pinia |
| Backend | MongoDB/Express | Local storage |
| Style | Bootstrap-Vue + custom | Custom components |
| TypeScript | No (JavaScript) | Yes |

### Implementation Notes

When implementing time tracking features in DevFlow:

1. **Read timer-desktop files first** for design inspiration
2. **Adapt to Vue 2 Options API** syntax (not Composition API)
3. **Use Vuex** for state management (not Pinia)
4. **Use Bootstrap-Vue icons** (`<b-icon>`) for consistency
5. **Follow DevFlow code style** (no semicolons, single quotes)
6. **Integrate with MongoDB backend** via `/api/time-entries`

### DevFlow Time Tracking Components

The following DevFlow components were created based on timer-desktop designs:

- `components/CompactTimerInput.vue` - Main timer input with three modes (Timer/Manual/Timeline)
- `components/TimelineView.vue` - Timeline visualization with drag-to-create
- `components/TimeTrackerHeader.vue` - Header with stats and controls
- `pages/time/index.vue` - Time tracking page layout

## Recent Development

The `time-tracker` branch adds time tracking features:
- `api/models/TimeEntry.js` - Time entry schema with virtual properties
- `api/routes/timeEntries.js` - Time entry API endpoints
- `store/time.js` - Time tracking state (active timer, entries, stats)
- `pages/time/index.vue` - Time tracker page with 2-column layout
- `components/CompactTimerInput.vue` - Timer input with Timer/Manual/Timeline modes
- `components/TimelineView.vue` - Week/day timeline with drag-to-create
- `components/TimeTrackerHeader.vue` - Tracking controls and stats
