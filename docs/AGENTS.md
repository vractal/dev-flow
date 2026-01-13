# AGENTS.md

This file provides guidelines for agentic coding assistants working on this project.

## Project Overview

DevFlow is a Nuxt.js application with Express.js backend, MongoDB database, and integration with Matrix chat, Jitsi Meet, and AWS S3.

## Commands

### Development

- `yarn dev` - Start development server with hot reload at localhost:3000
- `yarn dev:docker` - Run with Docker Compose (docker-compose.development.yml)

### Build & Production

- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn generate` - Generate static project

### Linting & Formatting

- `yarn lint` - Run all linters with auto-fix (styles + JS)
- `yarn lint:js` - Lint JavaScript/Vue files with ESLint
- `yarn lint:style` - Lint CSS/Vue files with Stylelint

**Always run `yarn lint` after making changes.**

### Testing

No test framework is currently configured. Before implementing tests, add a test runner (Jest/Mocha) to package.json and update this file.

## Code Style

### JavaScript

- **API (`api/`)**: CommonJS with `require()` and `module.exports`
- **Frontend**: ES6+ modules with `import/export`
- Use `async/await` for async operations
- Single quotes, no semicolons (Prettier config)
- 2-space indentation (EditorConfig)
- LF line endings

### Vue Components

- Options API (not Composition API)
- Props with type definitions
- Computed properties for derived state
- Components auto-imported (Nuxt 2 components: true)

### Naming Conventions

- **Models**: PascalCase (e.g., `Profile`, `TimeEntry`)
- **Routes**: kebab-case (e.g., `/time-entries`)
- **Components**: PascalCase (e.g., `Avatar.vue`, `TimeEntriesPanel.vue`)
- **Functions/Methods**: camelCase (e.g., `validPassword`, `fetchEntries`)
- **Variables**: camelCase
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_STORAGE_BUCKET_FULL_URL`)
- **Vue props**: camelCase in definition, kebab-case in templates
- **Vuex actions**: camelCase (e.g., `fetchEntries`, `sync`)
- **Vuex mutations**: camelCase with SET\_ prefix (e.g., `SET_ENTRIES`)

### File Organization

- `api/models/` - Mongoose schemas
- `api/routes/` - Express route handlers
- `api/config/` - Auth, Passport configuration
- `components/` - Vue components (organized by feature)
- `store/` - Vuex stores (index.js, time.js, chat.js)
- `pages/` - Nuxt pages (file-based routing)
- `plugins/` - Nuxt plugins
- `assets/css/` - Global styles

### Imports

API routes pattern:

```javascript
const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const Model = require('../models/Model')
const { authenticated } = require('../config/auth')
```

Frontend patterns:

```javascript
import { mapActions, mapGetters } from 'vuex'
export default {
  // ...
}
```

Store pattern (Vuex):

```javascript
export const state = () => ({ ... })
export const getters = { ... }
export const mutations = { ... }
export const actions = { ... }
```

### Error Handling

- Use try-catch blocks for async route handlers
- Return appropriate HTTP status codes (200, 201, 400, 404, 409, 500)
- Response format: `{ error: 'message' }` or `{ message: '...' }`
- Log errors with console.error or console.log (consider upgrading to winston/pino)

### Mongoose Models

- Define schemas with `new Schema({...}, { timestamps: true })`
- Use `type: Schema.Types.ObjectId` for references
- Add methods to schema: `Schema.methods.methodName = function () {...}`
- Use `module.exports = mongoose.model('Name', Schema)`

### API Endpoints

- All routes prefixed with `/api` (configured in api/index.js)
- RESTful conventions: GET, POST, PUT, DELETE
- Authentication: Use `authenticated` middleware from `../config/auth`
- Populate references with `.populate('field')`
- Validate ObjectIds: `mongoose.Types.ObjectId.isValid(id)`

### Vuex Stores

- State as arrow function returning object
- Mutations use `state` parameter, commit with payload
- Actions receive `{ commit, state, rootState, getters, rootGetters }`
- Use `this.$axios` for API calls
- Getters use currying for arguments: `(state) => (param) => ...`

### Commit Messages

Conventional commits enforced by commitlint:

- `feat:` for new features
- `fix:` for bug fixes
- `docs:` for documentation
- `refactor:` for code refactoring
- `test:` for tests

## Environment

- MongoDB connection via `MONGODB_URI` or default localhost
- Auth secret via `SECRET` env var
- Storage via `DEFAULT_STORAGE_BUCKET_FULL_URL`
- Use `env.sample` as template for local env file

## Notes

- No TypeScript - plain JavaScript
- Bootstrap-Vue for UI components
- SSR enabled (Nuxt ssr: true)
- Server middleware: `~/api/index.js` (Express backend integrated)
