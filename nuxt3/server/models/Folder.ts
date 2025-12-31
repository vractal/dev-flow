import mongoose, { Schema, Document } from 'mongoose'

export interface IFolder extends Document {
  organization: mongoose.Types.ObjectId
  creator?: mongoose.Types.ObjectId
  parent?: mongoose.Types.ObjectId
  name: string
  icon?: string
  color?: string
  order: number
  archived: boolean
  createdAt: Date
  updatedAt: Date
}

const FolderSchema = new Schema<IFolder>(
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
    parent: {
      type: Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    name: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: 'pi-folder',
    },
    color: String,
    order: {
      type: Number,
      default: 0,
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

// Virtual for child folders
FolderSchema.virtual('children', {
  ref: 'Folder',
  localField: '_id',
  foreignField: 'parent',
  justOne: false,
})

// Virtual for notes in this folder
FolderSchema.virtual('notes', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'folder',
  justOne: false,
})

export default mongoose.models.Folder || mongoose.model<IFolder>('Folder', FolderSchema)
