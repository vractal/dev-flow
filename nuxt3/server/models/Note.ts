import mongoose, { Schema, Document } from 'mongoose'

export type NoteType = 'markdown' | 'page'

export interface IBlock {
  id: string
  type: 'paragraph' | 'heading' | 'list' | 'todo' | 'code' | 'quote' | 'divider' | 'image'
  content: string
  properties?: Record<string, any>
  children?: IBlock[]
}

export interface INote extends Document {
  organization: mongoose.Types.ObjectId
  creator?: mongoose.Types.ObjectId
  folder?: mongoose.Types.ObjectId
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
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

export default mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema)
