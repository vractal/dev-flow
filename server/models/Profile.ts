import crypto from 'crypto'
import mongoose, { Schema, Document } from 'mongoose'
import jwt from 'jsonwebtoken'

export interface IProfileSettings {
  chatEnabled?: boolean
  // Wiki preferences (per organization)
  wikiWelcomeDismissed?: boolean
  wikiHomeNotes?: Record<string, string> // orgId → noteId
  wikiDashboardNotes?: Record<string, string[]> // orgId → noteIds[]
  // User preferences (global)
  theme?: 'light' | 'dark'
  wikiSidebarStyle?: 'floating' | 'docked'
  darkAccentColor?: string
  lightAccentColor?: string
  darkHeaderBrightness?: string
  lightHeaderBrightness?: string
}

export interface IProfile extends Document {
  githubId?: string
  name?: string
  avatarUrl?: string
  matrixId?: string
  matrixAccessToken?: string
  username?: string
  email: string
  organizations: mongoose.Types.ObjectId[]
  settings?: IProfileSettings
  hash?: string
  salt?: string
  createdAt: Date
  updatedAt: Date
  validPassword(password: string): boolean
  setPassword(password: string): void
  generateJWT(): string
  toAuthJSON(): { _id: string; email: string; token: string }
}

const ProfileSchema = new Schema<IProfile>(
  {
    githubId: {
      type: String,
      required: false,
    },
    name: String,
    avatarUrl: String,
    matrixId: String,
    matrixAccessToken: String,
    username: {
      type: String,
      unique: false,
      required: false,
    },
    email: {
      type: String,
      lowercase: true,
      index: true,
      required: true,
    },
    organizations: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
      },
    ],
    settings: {
      type: {
        chatEnabled: { type: Boolean, default: undefined },
        // Wiki preferences
        wikiWelcomeDismissed: { type: Boolean, default: undefined },
        wikiHomeNotes: { type: Map, of: String, default: undefined },
        wikiDashboardNotes: { type: Map, of: [String], default: undefined },
        // User preferences
        theme: { type: String, enum: ['light', 'dark'], default: undefined },
        wikiSidebarStyle: { type: String, enum: ['floating', 'docked'], default: undefined },
        darkAccentColor: { type: String, default: undefined },
        lightAccentColor: { type: String, default: undefined },
        darkHeaderBrightness: { type: String, default: undefined },
        lightHeaderBrightness: { type: String, default: undefined },
      },
      default: {},
    },
    hash: String,
    salt: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

ProfileSchema.methods.validPassword = function (password: string): boolean {
  const hash = crypto
    .pbkdf2Sync(password, this.salt, 10000, 512, 'sha512')
    .toString('hex')
  return this.hash === hash
}

ProfileSchema.methods.setPassword = function (password: string): void {
  this.salt = crypto.randomBytes(16).toString('hex')
  this.hash = crypto
    .pbkdf2Sync(password, this.salt, 10000, 512, 'sha512')
    .toString('hex')
}

ProfileSchema.methods.generateJWT = function (): string {
  const config = useRuntimeConfig()
  const today = new Date()
  const exp = new Date(today)
  exp.setDate(today.getDate() + 60)

  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      exp: parseInt(String(exp.getTime() / 1000)),
    },
    config.secret
  )
}

ProfileSchema.methods.toAuthJSON = function () {
  return {
    _id: this._id,
    email: this.email,
    name: this.name,
    avatarUrl: this.avatarUrl,
    username: this.username,
    organizations: this.organizations,
    settings: this.settings,
    token: this.generateJWT(),
  }
}

export default mongoose.models.Profile || mongoose.model<IProfile>('Profile', ProfileSchema)
