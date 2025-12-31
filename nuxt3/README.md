# DevFlow - Nuxt 3

Modern rewrite of DevFlow using Nuxt 3, Vue 3 Composition API, and PrimeVue.

## Tech Stack

- **Framework**: Nuxt 3 with SSR
- **UI Library**: PrimeVue 4 with Aura theme
- **State Management**: Pinia
- **Database**: MongoDB with Mongoose
- **Styling**: SCSS with CSS variables

## Quick Start

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Build for production
yarn build
yarn preview
```

## Project Structure

```
nuxt3/
├── assets/css/          # Global styles and SCSS variables
├── components/          # Vue components (auto-imported)
├── composables/         # Vue composables (auto-imported)
├── layouts/             # Page layouts
├── pages/               # File-based routing
├── plugins/             # Nuxt plugins
├── server/              # Nitro server (API routes, plugins)
├── stores/              # Pinia stores
└── nuxt.config.ts       # Nuxt configuration
```

## Important Configuration

### Component Auto-Import

Components are auto-imported **without** folder prefixes:

```typescript
// nuxt.config.ts
components: {
  dirs: [{ path: '~/components', pathPrefix: false }]
}
```

Use `<OrganizationInfo>` not `<OrganizationsOrganizationInfo>`.

### Environment Variables

Create `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/devflow
SECRET=your-secret-key
BASE_URL=http://localhost:3000
```

## Documentation

- [Migration Progress](./MIGRATION.md) - Detailed migration status and architectural decisions

## Development Notes

- Uses Vue 3 Composition API with `<script setup>`
- PrimeVue components replace Bootstrap-Vue
- Pinia stores replace Vuex
- TypeScript enabled with strict mode
