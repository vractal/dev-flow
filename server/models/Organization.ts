import mongoose, { Schema, Document } from 'mongoose'

export interface IOrganizationSettings {
  chatEnabled?: boolean
  // Add more feature flags here as needed
}

export interface IOrganization extends Document {
  githubId?: string
  matrixRooms: string[]
  avatarUrl?: string
  mainRoom?: string
  creator?: string
  name?: string
  members: mongoose.Types.ObjectId[]
  description?: string
  settings?: IOrganizationSettings
  createdAt: Date
  updatedAt: Date
}

const OrganizationSchema = new Schema<IOrganization>(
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
        ref: 'Profile',
      },
    ],
    description: String,
    settings: {
      type: {
        chatEnabled: { type: Boolean, default: undefined },
      },
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

OrganizationSchema.virtual('projects', {
  ref: 'Project',
  localField: '_id',
  foreignField: 'organization',
  justOne: false,
})

export default mongoose.models.Organization || mongoose.model<IOrganization>('Organization', OrganizationSchema)
