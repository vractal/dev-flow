import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  organization: mongoose.Types.ObjectId
  target: string
  comment?: mongoose.Types.ObjectId
  member: mongoose.Types.ObjectId
  message: string
  archived: boolean
  createdAt: Date
  updatedAt: Date
}

const CommentSchema = new Schema<IComment>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    target: {
      type: String,
      required: true,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    },
    member: {
      type: Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    message: {
      type: String,
      required: true,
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

CommentSchema.virtual('answers', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'comment',
})

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema)
