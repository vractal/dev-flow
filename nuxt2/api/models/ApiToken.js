const crypto = require('crypto')
const mongoose = require('mongoose')
const ObjectId = mongoose.Schema.Types.ObjectId

const ApiTokenSchema = mongoose.Schema(
  {
    userId: {
      type: ObjectId,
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

ApiTokenSchema.statics.generateToken = function () {
  return 'df_' + crypto.randomBytes(24).toString('base64url')
}

ApiTokenSchema.methods.isExpired = function () {
  if (!this.expiresAt) return false
  return this.expiresAt < new Date()
}

ApiTokenSchema.methods.toListJSON = function () {
  const token = this.token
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

const ApiToken =
  mongoose.models.ApiToken || mongoose.model('ApiToken', ApiTokenSchema)
module.exports = ApiToken
