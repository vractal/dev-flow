import mongoose, { Schema, Document } from 'mongoose'

export interface ICard extends Document {
  organization: mongoose.Types.ObjectId
  project: mongoose.Types.ObjectId
  members: mongoose.Types.ObjectId[]
  status: string
  note?: string
  title: string
  test_instructions?: string
  archived: boolean
  timeline: boolean
  documents: any[]
  images: any[]
  order: number
  reviewed: boolean
  due_date?: Date
  start_date?: Date
  end_date?: Date
  time_estimate?: number
  time_spent?: number
  tags: string[]
  _version: number
  createdAt: Date
  updatedAt: Date
}

const CardSchema = new Schema<ICard>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Profile',
        required: true,
      },
    ],
    status: {
      type: String,
      required: true,
    },
    note: {
      type: String,
    },
    title: {
      type: String,
      required: true,
    },
    test_instructions: {
      type: String,
    },
    archived: {
      type: Boolean,
      default: false,
    },
    timeline: {
      type: Boolean,
      default: false,
    },
    documents: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    images: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    reviewed: {
      type: Boolean,
      default: false,
    },
    due_date: {
      type: Date,
    },
    start_date: {
      type: Date,
    },
    end_date: {
      type: Date,
    },
    time_estimate: {
      type: Number, // hours
    },
    time_spent: {
      type: Number, // hours
    },
    tags: {
      type: [String],
      default: [],
    },
    _version: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

CardSchema.virtual('timeEntries', {
  ref: 'TimeEntry',
  localField: '_id',
  foreignField: 'cardId',
})

// Indexes for common queries
CardSchema.index({ organization: 1, archived: 1, order: 1 })
CardSchema.index({ organization: 1, project: 1, archived: 1 })
CardSchema.index({ project: 1, archived: 1, status: 1 })
CardSchema.index({ members: 1, archived: 1 })

export default mongoose.models.Card || mongoose.model<ICard>('Card', CardSchema)
