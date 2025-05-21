# Wiki Feature Improvement Analysis

## Current Pain Points

Based on the analysis of the current wiki implementation, several key pain points have been identified:

1. **Flat Note Structure**: Notes are displayed in a simple list without any hierarchical organization.
2. **Limited Editor Capabilities**: The current text editor lacks advanced features for technical documentation.
3. **Poor Visualization**: Content display is basic and not optimized for readability or navigation.
4. **No Linking Between Notes**: There's no way to create connections between related notes.
5. **No Integration with Cards**: Wiki notes can't be linked to cards or other application elements.

## Proposed Improvements

### 1. Hierarchical Folder Structure

#### Requirements
- Implement a folder system to organize notes
- Support nested folders (folders within folders)
- Allow drag-and-drop organization of notes between folders
- Design the folder system to support different content types in the future

#### Implementation Options

**Option A: Enhanced Folder Model**

```javascript
const FolderSchema = mongoose.Schema({
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true,
  },
  creator: { type: ObjectId, ref: 'Profile' },
  parent: { type: ObjectId, ref: 'Folder' }, // For nested folders
  title: String,
  description: String,
  contentType: {
    type: String,
    enum: ['folder', 'mixed'],
    default: 'folder'
  },
  order: Number,
  archived: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Virtual for getting children
FolderSchema.virtual('children', {
  ref: 'Folder',
  localField: '_id',
  foreignField: 'parent'
});

// Virtual for getting notes
FolderSchema.virtual('notes', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'folder'
});
```

**Option B: Content Container Model**

```javascript
const ContentContainerSchema = mongoose.Schema({
  organization: {
    type: ObjectId,
    ref: 'Organization',
    required: true,
  },
  creator: { type: ObjectId, ref: 'Profile' },
  parent: { type: ObjectId, ref: 'ContentContainer' },
  title: String,
  description: String,
  type: {
    type: String,
    enum: ['folder', 'note', 'document', 'file'],
    required: true
  },
  content: String, // For note type
  fileUrl: String, // For file type
  metadata: {}, // Flexible field for different content types
  order: Number,
  archived: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  discriminatorKey: 'type'
});
```

**Pros and Cons Analysis**

| Approach | Pros | Cons |
|----------|------|------|
| Enhanced Folder Model | - Simpler to implement<br>- Maintains separation of concerns<br>- Easier to query specific content types | - Requires multiple queries for nested data<br>- More complex to maintain relationships |
| Content Container Model | - Unified API for all content types<br>- Simpler queries for tree structures<br>- More flexible for future content types | - More complex schema design<br>- Potential performance issues with large datasets<br>- More complex validation logic |

**Recommendation**: The Enhanced Folder Model is recommended for its simplicity and maintainability. It provides a clear separation between folders and content while still supporting the required functionality.

#### Frontend Implementation

The folder structure should be implemented using a tree component that supports:
- Expandable/collapsible folders
- Visual indication of nesting levels
- Drag-and-drop functionality
- Context menus for actions

Recommended libraries:
- **vuedraggable**: Already in use in the project, can be extended for tree structures
- **vue-tree-list**: Provides tree functionality with drag-and-drop support
- **vue-nestable**: Another option for nested drag-and-drop lists

### 2. Improved Text Editor and Visualization

#### Requirements
- Enhanced rich text editing capabilities
- Better content visualization
- Support for technical content (code blocks, diagrams)
- Support for linking between notes and to cards

#### Implementation Options

**Option A: Enhanced Quill Editor**

Build upon the existing Quill editor with additional plugins:
- quill-image-resize-module
- quill-image-drop-module
- quill-better-table
- Custom modules for internal linking

**Option B: Switch to Markdown-based Editor**

Replace Quill with a Markdown-based editor:
- markdown-it or remark for parsing
- CodeMirror or Monaco Editor for editing
- Custom extensions for internal linking

**Option C: Advanced WYSIWYG Editor**

Replace Quill with a more feature-rich editor:
- TinyMCE
- CKEditor
- ProseMirror

**Pros and Cons Analysis**

| Approach | Pros | Cons |
|----------|------|------|
| Enhanced Quill | - Minimal changes to existing code<br>- Familiar UI for users<br>- Good community support | - Limited extensibility<br>- Some advanced features difficult to implement |
| Markdown-based | - Better for technical documentation<br>- Cleaner content storage<br>- More extensible | - Steeper learning curve for non-technical users<br>- Requires significant frontend changes |
| Advanced WYSIWYG | - Most feature-rich option<br>- Better user experience<br>- Built-in plugins for many requirements | - Potentially larger bundle size<br>- May require licensing for premium features<br>- More complex integration |

**Recommendation**: The Markdown-based approach is recommended for technical documentation. It provides a clean, extensible format that's ideal for code snippets, diagrams, and structured content. However, it requires more significant changes to the frontend.

### 3. Note Linking and References

#### Requirements
- Link between wiki notes
- Link from notes to cards and other application elements
- Visual indication of links
- Navigation between linked items

#### Implementation Approach

1. **Link Syntax**:
   - For wiki links: `[[Note Title]]` or `[[note-id]]`
   - For card links: `{{Card Title}}` or `{{card-id}}`

2. **Link Resolution**:
   - Parse content for link patterns
   - Resolve links to actual content
   - Replace with clickable elements

3. **Backend Support**:
   - API endpoint to resolve link targets
   - Search functionality to find linkable content

4. **UI Components**:
   - Link suggestion dropdown
   - Link preview on hover
   - Backlinks section showing references to the current note

### 4. Drag and Drop Interface

#### Requirements
- Drag notes between folders
- Reorder notes within folders
- Visual feedback during drag operations
- Update database on drop

#### Implementation Approach

1. **Tree Component**:
   - Implement using vuedraggable or similar library
   - Support for nested draggable items
   - Visual indicators for valid drop targets

2. **Event Handling**:
   - Capture drag start, drag over, and drop events
   - Validate drop targets (e.g., prevent dropping a folder into its own child)
   - Update UI immediately for responsive feel

3. **Backend Updates**:
   - Update note.folder reference on drop
   - Update order property for sorting
   - Batch updates for efficiency

4. **Optimistic Updates**:
   - Update UI immediately
   - Revert changes if API call fails

### 5. Future-Proof Content Model

#### Requirements
- Support for different content types beyond notes
- Extensible model for future features
- Consistent API for all content types

#### Implementation Approach

1. **Content Type Registry**:
   - Define a registry of supported content types
   - Each type specifies its schema, API, and UI components

2. **Polymorphic Content API**:
   - Consistent CRUD operations across content types
   - Type-specific operations where needed

3. **UI Component System**:
   - Component factory based on content type
   - Shared behaviors across types
   - Type-specific rendering and editing

4. **Migration Path**:
   - Design with backward compatibility in mind
   - Provide migration utilities for existing notes

## Technical Implementation Plan

### Phase 1: Folder Structure

1. **Backend Changes**:
   - Create/fix Folder model
   - Implement folder CRUD API
   - Update Note model to properly reference folders
   - Add API endpoints for folder tree and note organization

2. **Frontend Changes**:
   - Implement folder tree component
   - Add folder creation/editing UI
   - Implement drag-and-drop for notes and folders
   - Update note list to show folder structure

### Phase 2: Editor Improvements

1. **Backend Changes**:
   - Update content storage format if needed
   - Add support for resolving internal links
   - Implement API for content search and suggestions

2. **Frontend Changes**:
   - Enhance or replace the editor component
   - Implement link syntax and resolution
   - Improve content rendering
   - Add UI for link creation and navigation

### Phase 3: Integration and Polish

1. **Backend Changes**:
   - Implement cross-entity linking (notes to cards)
   - Add API for backlinks and references
   - Optimize queries for performance

2. **Frontend Changes**:
   - Add backlinks UI
   - Implement card linking
   - Polish drag-and-drop interactions
   - Add search and filtering

## Conclusion

The proposed improvements will transform the wiki feature from a simple note-taking tool to a powerful knowledge management system. The hierarchical folder structure will provide better organization, while the improved editor and linking capabilities will enhance the usefulness of the content.

By designing the system to support different content types from the beginning, we ensure that the wiki can evolve to meet future needs without requiring significant rework.

The implementation plan provides a phased approach that allows for incremental improvements while maintaining a functioning system throughout the process.