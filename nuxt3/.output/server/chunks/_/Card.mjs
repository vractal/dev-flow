import mongoose, { Schema } from 'mongoose';

const CardSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "Profile",
        required: true
      }
    ],
    status: {
      type: String,
      required: true
    },
    note: {
      type: String
    },
    title: {
      type: String,
      required: true
    },
    test_instructions: {
      type: String
    },
    archived: {
      type: Boolean,
      default: false
    },
    timeline: {
      type: Boolean,
      default: false
    },
    documents: {
      type: [Schema.Types.Mixed],
      default: []
    },
    images: {
      type: [Schema.Types.Mixed],
      default: []
    },
    order: {
      type: Number,
      default: 0
    },
    reviewed: {
      type: Boolean,
      default: false
    },
    due_date: {
      type: Date
    },
    start_date: {
      type: Date
    },
    end_date: {
      type: Date
    },
    time_estimate: {
      type: Number
      // hours
    },
    time_spent: {
      type: Number
      // hours
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);
CardSchema.virtual("timeEntries", {
  ref: "TimeEntry",
  localField: "_id",
  foreignField: "cardId"
});
const Card = mongoose.models.Card || mongoose.model("Card", CardSchema);

export { Card as C };
//# sourceMappingURL=Card.mjs.map
