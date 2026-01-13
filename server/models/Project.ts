import mongoose, { Schema, Document } from 'mongoose'
import uniqueValidator from 'mongoose-unique-validator'

export interface IProject extends Document {
  slug: string
  organization: mongoose.Types.ObjectId
  repository?: string
  name: string
  description?: string
  color?: string
  archived: boolean
  tags: string[]
  numberCycleDays?: string
  startDayEachCycle?: string
  documentationLink?: string
  gitRepositoryLink?: string
  linkDocNextclound?: string
  matrixRoomLink?: string
  createdAt: Date
  updatedAt: Date
}

const ProjectSchema = new Schema<IProject>(
  {
    slug: {
      type: String,
      required: true,
    },
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    repository: {
      type: String,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    color: {
      type: String,
    },
    archived: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    numberCycleDays: {
      type: String,
    },
    startDayEachCycle: {
      type: String,
    },
    documentationLink: {
      type: String,
    },
    gitRepositoryLink: {
      type: String,
    },
    linkDocNextclound: {
      type: String,
    },
    matrixRoomLink: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

ProjectSchema.index({ slug: 1, organization: 1 }, { unique: true })

ProjectSchema.plugin(uniqueValidator, {
  message: 'Este nome já está sendo usado',
})

ProjectSchema.virtual('cards', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'project',
})

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema)
