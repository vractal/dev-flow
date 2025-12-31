import mongoose, { Schema } from 'mongoose';
import uniqueValidator from 'mongoose-unique-validator';

const ProjectSchema = new Schema(
  {
    slug: {
      type: String,
      required: true
    },
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    repository: {
      type: String
    },
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    color: {
      type: String
    },
    archived: {
      type: Boolean,
      default: false
    },
    tags: {
      type: [String],
      default: []
    },
    numberCycleDays: {
      type: String
    },
    startDayEachCycle: {
      type: String
    },
    documentationLink: {
      type: String
    },
    gitRepositoryLink: {
      type: String
    },
    linkDocNextclound: {
      type: String
    },
    matrixRoomLink: {
      type: String
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);
ProjectSchema.index({ slug: 1, organization: 1 }, { unique: true });
ProjectSchema.plugin(uniqueValidator, {
  message: "Este nome j\xE1 est\xE1 sendo usado"
});
ProjectSchema.virtual("cards", {
  ref: "Card",
  localField: "_id",
  foreignField: "project"
});
const Project = mongoose.models.Project || mongoose.model("Project", ProjectSchema);

export { Project as P };
//# sourceMappingURL=Project.mjs.map
