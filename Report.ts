import mongoose, { Schema, Document } from 'mongoose'

export interface IReport extends Document {
  project: mongoose.Types.ObjectId
  title: string
  html: string
  createdAt: Date
  updatedAt: Date
}

const ReportSchema = new Schema<IReport>(
  {
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    html: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

ReportSchema.index({ project: 1, createdAt: -1 })

export default mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema)
