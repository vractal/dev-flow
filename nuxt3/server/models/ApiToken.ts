import crypto from 'crypto'
import mongoose, { Schema, Document } from 'mongoose'

export interface IApiToken extends Document {
  userId: mongoose.Types.ObjectId
  token: string
  name: string
  lastUsedAt: Date | null
  expiresAt: Date | null
  createdAt: Date
  updatedAt: Date
  isExpired(): boolean
  toListJSON(): {
    _id: string
    name: string
    tokenPrefix: string
    lastUsedAt: Date | null
    createdAt: Date
    expiresAt: Date | null
  }
}

const ApiTokenSchema = new Schema<IApiToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
)

ApiTokenSchema.statics.generateToken = function (): string {
  return 'df_' + crypto.randomBytes(24).toString('base64url')
}

ApiTokenSchema.methods.isExpired = function (): boolean {
  if (!this.expiresAt) return false
  return this.expiresAt < new Date()
}

ApiTokenSchema.methods.toListJSON = function () {
  const token = this.token as string
  const prefix = token.substring(0, 7)
  const suffix = token.substring(token.length - 4)
  return {
    _id: this._id,
    name: this.name,
    tokenPrefix: `${prefix}...${suffix}`,
    lastUsedAt: this.lastUsedAt,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt,
  }
}

interface ApiTokenModel extends mongoose.Model<IApiToken> {
  generateToken(): string
}

export default (mongoose.models.ApiToken as ApiTokenModel) ||
  mongoose.model<IApiToken, ApiTokenModel>('ApiToken', ApiTokenSchema)
