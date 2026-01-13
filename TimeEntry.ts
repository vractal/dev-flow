import mongoose, { Schema, Document } from 'mongoose'

export interface ITimeEntry extends Document {
  startTime: Date
  endTime?: Date
  description: string
  tags: string[]
  cardId?: mongoose.Types.ObjectId
  projectId?: mongoose.Types.ObjectId
  organizationId?: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  duration: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const TimeEntrySchema = new Schema<ITimeEntry>(
  {
    startTime: {
      type: Date,
      required: true,
      index: true,
    },
    endTime: {
      type: Date,
      validate: {
        validator(this: ITimeEntry, value: Date | null) {
          if (!value) return true // Allow null for active timers
          if (!(value instanceof Date) || !(this.startTime instanceof Date))
            return false
          return value.getTime() > this.startTime.getTime()
        },
        message: 'endTime must be greater than startTime',
      },
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    cardId: {
      type: Schema.Types.ObjectId,
      ref: 'Card',
      required: false,
      index: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: false,
      index: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Virtual for duration in seconds
TimeEntrySchema.virtual('duration').get(function (this: ITimeEntry) {
  if (!this.startTime) return 0
  const end = this.endTime || new Date()
  return Math.floor((end.getTime() - this.startTime.getTime()) / 1000)
})

// Virtual for checking if timer is active
TimeEntrySchema.virtual('isActive').get(function (this: ITimeEntry) {
  return !this.endTime
})

// Index for efficient queries
TimeEntrySchema.index({ userId: 1, startTime: -1 })
TimeEntrySchema.index({ projectId: 1, startTime: -1 })
TimeEntrySchema.index({ cardId: 1, startTime: -1 })
TimeEntrySchema.index({ organizationId: 1, startTime: -1 })

export default mongoose.models.TimeEntry ||
  mongoose.model<ITimeEntry>('TimeEntry', TimeEntrySchema)
