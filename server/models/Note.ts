import mongoose, { Schema, Document } from 'mongoose'

export type NoteType = 'markdown' | 'page'

// Backlink source types - extensible
export type BacklinkSourceType = 'folder' | 'note' | 'card' | 'external'

export interface IBlock {
  id: string
  type: 'paragraph' | 'heading' | 'list' | 'todo' | 'code' | 'quote' | 'divider' | 'image'
  content: string
  properties?: Record<string, any>
  children?: IBlock[]
}

// Backlink: tracks what references this note
export interface IBacklink {
  source: mongoose.Types.ObjectId
  sourceType: BacklinkSourceType
  sourceUrl?: string      // For external backlinks
  context?: string        // "child" | "mention" | "reference" | etc
  createdAt: Date
}

export interface INote extends Document {
  organization: mongoose.Types.ObjectId
  creator?: mongoose.Types.ObjectId
  project?: mongoose.Types.ObjectId
  title?: string
  type: NoteType
  content?: string // For markdown notes
  blocks?: IBlock[] // For page notes
  icon?: string
  cover?: string
  tags: string[]
  archived: boolean
  createdAt: Date
  updatedAt: Date

  // DEPRECATED: Keep for backward compatibility during migration
  // Will be removed once migration to folder.children is complete
  folder?: mongoose.Types.ObjectId

  // NEW: Backlinks - all things that reference this note
  backlinks: IBacklink[]

  // Semantic fields (for future Solid/RDF compatibility)
  uri?: string           // Full URI when synced to Solid Pod
  typeUri: string        // RDF type URI (default: schema:NoteDigitalDocument)
}

const BlockSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['paragraph', 'heading', 'list', 'todo', 'code', 'quote', 'divider', 'image'],
      default: 'paragraph',
    },
    content: { type: String, default: '' },
    properties: { type: Schema.Types.Mixed },
    children: [{ type: Schema.Types.Mixed }],
  },
  { _id: false }
)

const BacklinkSchema = new Schema<IBacklink>(
  {
    source: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    sourceType: {
      type: String,
      required: true,
      enum: ['folder', 'note', 'card', 'external'],
    },
    sourceUrl: String,
    context: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
)

const NoteSchema = new Schema<INote>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: 'Profile',
    },
    // DEPRECATED: folder field - kept for migration
    folder: {
      type: Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
    },
    title: {
      type: String,
      default: 'Sem titulo',
    },
    type: {
      type: String,
      enum: ['markdown', 'page'],
      default: 'markdown',
    },
    content: String,
    blocks: {
      type: [BlockSchema],
      default: [],
    },
    icon: String,
    cover: String,
    tags: {
      type: [String],
      default: [],
    },
    archived: {
      type: Boolean,
      default: false,
    },

    // NEW: Backlinks array
    backlinks: {
      type: [BacklinkSchema],
      default: [],
    },

    // Semantic fields
    uri: String,
    typeUri: {
      type: String,
      default: 'schema:NoteDigitalDocument',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

// Index for finding notes by backlink source
NoteSchema.index({ 'backlinks.source': 1 })

// Index for organization queries
NoteSchema.index({ organization: 1, archived: 1 })

// Index for folder queries (deprecated, for migration)
NoteSchema.index({ folder: 1 })

export default mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema)
