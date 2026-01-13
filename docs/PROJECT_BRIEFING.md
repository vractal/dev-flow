# Project Briefing – Dev-Flow

## 1. Overview
Dev-Flow is a **project collaboration and productivity management platform** designed for software teams. It integrates **project management, time tracking, documentation, real-time chat, and reporting** into a single tool:

- **Project Management**: Kanban boards, repositories, notes, comments, and reporting on progress.  
- **Time Tracking**: Log time entries with forms and generate timesheet-style reports.  
- **Collaboration & Communication**: Matrix-based chat with room creation, messages, file sharing, and Jitsi Meet video calls.  
- **Knowledge Base**: Built-in wiki and markdown content editor using `@nuxt/content` and Quill.  
- **Integrations**: GitHub Auth, file uploads to AWS S3, and matrix-chat connection.  

The app runs as a **unified Nuxt + Express stack** with MongoDB persistence and is fully containerized with Docker.

## 2. Package Versions (Key)
**Frontend & Nuxt Modules**
- `nuxt ^2.14.6`
- `bootstrap ^4.6.0`, `bootstrap-vue ^2.17.3`
- `@nuxtjs/axios ^5.12.2`
- `@nuxtjs/content ^1.9.0`
- `@nuxtjs/auth-next 5.0.0-1611071776.3646657`
- `@nuxtjs/pwa ^3.0.2`
- `@nuxtjs/toast ^3.3.1`
- `@fullcalendar/* ^6.1.9`

**Backend**
- `express ^4.17.1`, `express-session ^1.17.2`, `express-jwt ^6.1.1`
- `mongoose ^5.11.13`
- `passport ^0.4.1`, `passport-local ^1.0.0`, `passport-github ^1.1.0`
- `jsonwebtoken ^8.5.1`
- `multer ^1.4.2`
- `@aws-sdk/client-s3 ^3.58.0`
- `matrix-js-sdk ^17.0.1`

**Tooling**
- ESLint `^7.18.0`
- Stylelint `^13.9.0`
- Prettier `^2.1.2`
- Husky, lint-staged, commitlint for code quality and Git hooks

## 3. Code Style
**EditorConfig**
- Indentation: 2 spaces
- Line endings: LF
- Charset: UTF-8
- Trim trailing whitespace: true
- Insert final newline: true

**Prettier**
- `semi: false`
- `singleQuote: true`

**ESLint**
- Extends: `@nuxtjs`, `prettier`, `plugin:nuxt/recommended`
- Plugins: Prettier
- Parser: Babel-ESLint

**Stylelint**
- Config: Standard + Prettier

## 4. Architecture
```
project/
├── api/                # Express backend
│   ├── models/         # Mongoose schemas (users, projects, time entries, notes)
│   ├── routes/         # REST endpoints for CRUD APIs
│   └── services/       # Auth (passport), uploads (S3, multer), chat matrix service
├── components/         # Vue components (UI widgets, Kanban, chat interfaces)
├── layouts/            # Nuxt layouts (default, auth, admin)
├── pages/              # Nuxt views (auth, chat, projects, time-tracking, wiki)
├── plugins/            # Global Vue plugins (tooltip, quill editor, linkify, observables)
├── store/              # Vuex modules for state management (chat, time, global)
├── services/           # Shared services (logging, matrix integration)
├── assets/, static/    # Styling (SASS, CSS), images and static documents
├── docker/             # Docker configurations for dev/prod environments
└── scripts/            # Migration scripts and utilities
```

### Flow of Data
```mermaid
flowchart LR
  Browser --> Nuxt[Nuxt Pages + Vue Components]
  Nuxt -->|Server Middleware| Express[Express API]
  Express --> DB[(MongoDB)]
  Express --> External[External APIs AWS/GitHub/Matrix]
  Nuxt --> Auth[@nuxtjs/auth-next]
  Nuxt --> Chat(Matrix-SDK + Jitsi)
```

- **Frontend (Nuxt)** provides UI pages/components.  
- **Backend (Express)** provides REST endpoints for projects, time entries, notes, uploads, and auth.  
- **Database (MongoDB)** stores persistent data (users, orgs, projects, reports).  
- **Integration Services** handle AWS S3 uploads, Matrix SDK chat, GitHub OAuth.  

## 5. Development Workflow
- **`yarn dev`** → Start Nuxt + backend API locally.  
- **`yarn dev:docker`** → Run full stack with Docker Compose.  
- **`yarn build`** → Production build.  
- **`yarn start`** → Run production Nuxt server with API.  
- **`yarn generate`** → Generate static site.  
- **`yarn lint`** → Run linting (JS and CSS) with fixes.  
