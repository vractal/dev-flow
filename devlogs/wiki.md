# Wiki Feature Analysis

## Overview

The wiki feature in DevFlow provides a simple documentation system that allows users to create, edit, and organize notes within an organization. It serves as a knowledge base for teams to document processes, decisions, and other important information.

## Current Implementation

### Frontend Components

#### Pages
- **wiki/_id.vue**: The main wiki page component that handles:
  - Displaying a single note
  - Editing notes
  - Creating new notes
  - Listing all notes in a sidebar

The component is structured with a two-column layout:
- Left column (8 columns): Displays the note content or edit form
- Right column (4 columns): Shows a list of all notes and a "New note" button

#### UI Elements
- **Note Display**: Simple HTML rendering of note content
- **Note Editor**: Quill editor for rich text editing
- **Note List**: Basic list group showing note titles
- **Action Buttons**: Edit, Delete, and Create buttons

### Backend Implementation

#### Models

**Note Model** (`api/models/Note.js`):
```javascript
const NoteSchema = mongoose.Schema(
  {
    organization: {
      type: ObjectId,
      ref: 'Organization',
      required: true,
    },
    creator: { type: ObjectId, ref: 'Profile' },
    folder: { type: ObjectId, ref: 'Folder' },
    project: { type: ObjectId, ref: 'Project' },
    title: String,
    content: String,
    tags: [String],
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)
```

Key fields:
- `organization`: Reference to the organization the note belongs to
- `creator`: Reference to the user who created the note
- `folder`: Reference to a folder (currently not utilized)
- `project`: Reference to a project (optional association)
- `title`: Note title
- `content`: Note content in HTML format
- `tags`: Array of tag strings
- `archived`: Boolean flag for soft deletion

**Folder Model** (`api/models/Folder.js`):
There appears to be an issue with the Folder model file, as it's currently defining a Project model instead. This indicates that the folder functionality is not properly implemented yet.

#### API Routes

**Notes API** (`api/routes/notes.js`):

The API provides standard CRUD operations:

1. **GET /api/notes/**:
   - Retrieves all notes for an organization
   - Filters by project if specified
   - Filters out archived notes

2. **GET /api/notes/:id**:
   - Retrieves a single note by ID

3. **POST /api/notes/**:
   - Creates a new note
   - Requires authentication

4. **PUT /api/notes/:id**:
   - Updates an existing note
   - Requires authentication

5. **DELETE /api/notes/:id**:
   - Soft deletes a note by setting `archived: true`
   - Requires authentication

### Data Flow

1. **Note Creation**:
   - User clicks "New note" button
   - Edit form appears
   - User enters title and content
   - On save, data is sent to `/api/notes/` endpoint
   - New note is created in the database
   - UI updates to show the new note

2. **Note Editing**:
   - User clicks edit button on a note
   - Form is populated with current note data
   - User makes changes
   - On save, data is sent to `/api/notes/:id` endpoint
   - Note is updated in the database
   - UI updates to show the edited note

3. **Note Deletion**:
   - User clicks delete button
   - Request is sent to `/api/notes/:id` endpoint
   - Note is marked as archived in the database
   - Note is removed from the UI

4. **Note Listing**:
   - On page load, request is sent to `/api/notes/` endpoint
   - All non-archived notes for the current organization are retrieved
   - Notes are displayed in the sidebar list

## Current Limitations

1. **Flat Structure**:
   - Notes are displayed in a simple flat list
   - No hierarchical organization or folders
   - No way to group related notes

2. **Limited Editor Capabilities**:
   - Basic rich text editing with Quill
   - No support for linking between notes
   - Limited formatting options

3. **Visualization Issues**:
   - Simple HTML rendering of content
   - No specialized formatting for code, diagrams, or other technical content
   - No table of contents or navigation within long notes

4. **Organization**:
   - No search functionality
   - No filtering or sorting options
   - No tagging system (though the model supports tags)

5. **Collaboration**:
   - No real-time collaboration
   - No version history
   - No commenting on notes

6. **Integration**:
   - Limited integration with other parts of the application
   - No linking to cards or projects

## Technical Observations

1. The `folder` field in the Note model suggests that folder functionality was planned but not implemented.

2. The Folder model file appears to be incorrect, defining a Project model instead of a Folder model.

3. The wiki page component is relatively simple and doesn't utilize any specialized wiki components.

4. The note content is stored as HTML, which allows for rich text but may limit more advanced wiki features.

5. The current implementation doesn't use any specialized wiki or documentation libraries.

6. The API routes for notes are basic CRUD operations without specialized wiki functionality.

7. The UI is functional but minimal, focusing on basic note creation and editing rather than advanced wiki features.