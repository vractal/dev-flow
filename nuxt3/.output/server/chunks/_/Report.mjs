import mongoose, { Schema } from 'mongoose';

const ReportSchema = new Schema(
  {
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },
    title: {
      type: String,
      required: true
    },
    html: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);
ReportSchema.index({ project: 1, createdAt: -1 });
const Report = mongoose.models.Report || mongoose.model("Report", ReportSchema);

export { Report as R };
//# sourceMappingURL=Report.mjs.map
