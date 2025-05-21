const mongoose = require('mongoose')
const ObjectId = mongoose.Schema.Types.ObjectId

const TimeEntrySchema = mongoose.Schema(
  {
    card: {
      type: ObjectId,
      ref: 'Card',
      required: true,
    },
    user: {
      type: ObjectId,
      ref: 'Profile',
      required: true,
    },
    description: {
      type: String,
    },
    start_time: {
      type: Date,
      required: true,
    },
    end_time: {
      type: Date,
    },
    duration: {
      type: Number, // in minutes
    },
    is_running: {
      type: Boolean,
      default: false,
    },
    project: {
      type: ObjectId,
      ref: 'Project',
      required: true,
    },
    organization: {
      type: ObjectId,
      ref: 'Organization',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

// Add a pre-save hook to calculate duration if start_time and end_time are provided
TimeEntrySchema.pre('save', function (next) {
  if (this.start_time && this.end_time && !this.is_running) {
    // Calculate duration in minutes
    const start = new Date(this.start_time)
    const end = new Date(this.end_time)
    this.duration = Math.round((end - start) / (1000 * 60))
  }
  next()
})

const TimeEntry =
  mongoose.models.TimeEntry || mongoose.model('TimeEntry', TimeEntrySchema)
module.exports = TimeEntry