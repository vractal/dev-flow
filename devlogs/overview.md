# DevFlow Application Architecture Overview

## Introduction

DevFlow is a comprehensive software development management tool built with modern web technologies. It provides features for project management, team collaboration, wiki documentation, and more. The application is designed to help development teams streamline their workflow and improve productivity.

## Technology Stack

### Frontend
- **Framework**: Nuxt.js (Vue.js-based framework)
- **UI Components**: Bootstrap Vue
- **State Management**: Vuex (via Nuxt.js store)
- **HTTP Client**: Axios
- **Text Editor**: Quill Editor for rich text editing
- **Drag and Drop**: vuedraggable for interactive UI elements

### Backend
- **Server**: Express.js running as a Nuxt.js serverMiddleware
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Passport.js with local and GitHub strategies
- **File Storage**: AWS S3 integration for file uploads

### Development Tools
- **Linting**: ESLint and Stylelint
- **Styling**: SASS
- **Build Tools**: Nuxt.js build system

## Application Structure

### Frontend Structure
- **pages/**: Contains all the route components
  - Main sections include admin, auth, chat, members, organizations, projects, repositories, and wiki
- **components/**: Reusable Vue components
  - Organized by feature (chat, form, organizations, utils)
- **layouts/**: Page layouts
- **store/**: Vuex store modules
- **plugins/**: Vue.js plugins
- **assets/**: Static assets like CSS and images
- **static/**: Public static files

### Backend Structure
- **api/**: Contains all server-side code
  - **config/**: Configuration files for authentication and Passport.js
  - **models/**: Mongoose models for database entities
  - **routes/**: Express.js route handlers
  - **services/**: Utility services (upload, matrix)
  - **index.js**: Main Express.js application setup

## Core Features

### Authentication and Authorization
- User authentication via local credentials or GitHub OAuth
- Role-based access control for organizations and projects

### Project Management
- Project creation and management
- Kanban board with cards for task tracking
- Comments and attachments for collaboration

### Team Collaboration
- Organization management
- Member invitations and management
- Chat functionality using Matrix protocol

### Wiki System
- Note creation and management
- Rich text editing with Quill
- Organization-specific wikis

### File Management
- File uploads to AWS S3
- Attachment support for projects and cards

## Data Models

The application uses several key data models:

1. **Profile**: User information and authentication details
2. **Organization**: Team or company grouping
3. **Project**: Container for development work
4. **Card**: Task or issue within a project
5. **Comment**: Discussion on cards or projects
6. **Note**: Wiki documentation
7. **Folder**: Container for organizing notes (currently not fully implemented)

## Deployment

The application can be deployed using:
- Docker containers (Dockerfile and docker-compose provided)
- Standard Node.js deployment

## Conclusion

DevFlow provides a comprehensive suite of tools for software development teams. Its modular architecture allows for easy extension and customization. The application combines project management, documentation, and collaboration features in a single platform.