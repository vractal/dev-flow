import mongoose, { Schema } from 'mongoose';

const OrganizationSchema = new Schema(
  {
    githubId: String,
    matrixRooms: [String],
    avatarUrl: String,
    mainRoom: String,
    creator: String,
    name: String,
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "Profile"
      }
    ],
    description: String,
    settings: {
      type: {
        chatEnabled: { type: Boolean, default: void 0 }
      },
      default: {}
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);
OrganizationSchema.virtual("projects", {
  ref: "Project",
  localField: "_id",
  foreignField: "organization",
  justOne: false
});
const Organization = mongoose.models.Organization || mongoose.model("Organization", OrganizationSchema);

export { Organization as O };
//# sourceMappingURL=Organization.mjs.map
