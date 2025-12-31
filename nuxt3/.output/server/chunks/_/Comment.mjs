import mongoose, { Schema } from 'mongoose';

const CommentSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    target: {
      type: String,
      required: true
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment"
    },
    member: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true
    },
    message: {
      type: String,
      required: true
    },
    archived: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);
CommentSchema.virtual("answers", {
  ref: "Comment",
  localField: "_id",
  foreignField: "comment"
});
const Comment = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);

export { Comment as C };
//# sourceMappingURL=Comment.mjs.map
