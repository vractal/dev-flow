import mongoose, { Schema } from 'mongoose';

const TimeEntrySchema = new Schema(
  {
    startTime: {
      type: Date,
      required: true,
      index: true
    },
    endTime: {
      type: Date,
      validate: {
        validator(value) {
          if (!value) return true;
          if (!(value instanceof Date) || !(this.startTime instanceof Date))
            return false;
          return value.getTime() > this.startTime.getTime();
        },
        message: "endTime must be greater than startTime"
      }
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    cardId: {
      type: Schema.Types.ObjectId,
      ref: "Card",
      required: false,
      index: true
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: false,
      index: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);
TimeEntrySchema.virtual("duration").get(function() {
  if (!this.startTime) return 0;
  const end = this.endTime || /* @__PURE__ */ new Date();
  return Math.floor((end.getTime() - this.startTime.getTime()) / 1e3);
});
TimeEntrySchema.virtual("isActive").get(function() {
  return !this.endTime;
});
TimeEntrySchema.index({ userId: 1, startTime: -1 });
TimeEntrySchema.index({ projectId: 1, startTime: -1 });
TimeEntrySchema.index({ cardId: 1, startTime: -1 });
const TimeEntry = mongoose.models.TimeEntry || mongoose.model("TimeEntry", TimeEntrySchema);

export { TimeEntry as T };
//# sourceMappingURL=TimeEntry.mjs.map
