import mongoose, { Schema, Document } from 'mongoose'

// Child item types - extensible for future types
export type FolderChildType = 'note' | 'folder' | 'link' | 'embed' | 'card'

// Child reference with cached metadata
export interface IFolderChild {
  item: mongoose.Types.ObjectId
  itemType: FolderChildType
  order: number
  addedAt: Date
  // Cached metadata for display without lookup
  title?: string
  icon?: string
  color?: string
  // Semantic URI of the child item (for future Solid/RDF)
  itemUri?: string
}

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

  // NEW: Children array (HyperFolder style)
  children: IFolderChild[]

  // Semantic fields (for future Solid/RDF compatibility)
  uri?: string           // Full URI when synced to Solid Pod
  typeUri: string        // RDF type URI (default: rdf:Bag)
}

const FolderChildSchema = new Schema<IFolderChild>(
  {
    item: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: 'children.itemType',
    },
    itemType: {
      type: String,
      required: true,
      enum: ['note', 'folder', 'link', 'embed', 'card'],
    },
    order: {
      type: Number,
      default: 0,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    // Cached metadata
    title: String,
    icon: String,
    color: String,
    // Semantic
    itemUri: String,
  },
  { _id: false }
)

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

    // NEW: Children array
    children: {
      type: [FolderChildSchema],
      default: [],
    },

    // Semantic fields
    uri: String,
    typeUri: {
      type: String,
      default: 'rdf:Bag',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

// Index for finding folders containing a specific item
FolderSchema.index({ 'children.item': 1 })

// Index for organization queries
FolderSchema.index({ organization: 1, archived: 1 })

// Index for parent lookups
FolderSchema.index({ parent: 1 })

export default mongoose.models.Folder || mongoose.model<IFolder>('Folder', FolderSchema)
