const jwt = require('express-jwt')
const ApiToken = require('../models/ApiToken')
const Profile = require('../models/Profile')

const secret = process.env.SECRET || process.env.npm_package_name

function getTokenFromHeader(req) {
  if (
    (req.headers.authorization &&
      req.headers.authorization.split(' ')[0] === 'Token') ||
    (req.headers.authorization &&
      req.headers.authorization.split(' ')[0] === 'Bearer')
  ) {
    return req.headers.authorization.split(' ')[1]
  }

  return null
}

const jwtMiddleware = jwt({
  secret,
  algorithms: ['HS256'],
  userProperty: 'user',
  getToken: getTokenFromHeader,
})

const jwtOptional = jwt({
  secret,
  userProperty: 'user',
  algorithms: ['HS256'],
  credentialsRequired: false,
  getToken: getTokenFromHeader,
})

async function apiTokenMiddleware(req, res, next) {
  const token = getTokenFromHeader(req)

  if (token && token.startsWith('df_')) {
    try {
      const apiToken = await ApiToken.findOne({ token })

      if (!apiToken) {
        return res.status(401).json({ error: 'Invalid API token' })
      }

      if (apiToken.isExpired()) {
        return res.status(401).json({ error: 'API token expired' })
      }

      const user = await Profile.findById(apiToken.userId)
      if (!user) {
        return res.status(401).json({ error: 'User not found' })
      }

      req.user = user.data()
      req.apiToken = apiToken

      apiToken.lastUsedAt = new Date()
      await apiToken.save()

      return next()
    } catch (error) {
      return res.status(500).json({ error: 'Authentication error' })
    }
  }

  next()
}

function authenticated(req, res, next) {
  apiTokenMiddleware(req, res, (err) => {
    if (err) return next(err)

    if (req.user) {
      return next()
    }

    jwtMiddleware(req, res, next)
  })
}

function optional(req, res, next) {
  apiTokenMiddleware(req, res, (err) => {
    if (err) return next(err)

    if (req.user) {
      return next()
    }

    jwtOptional(req, res, next)
  })
}

module.exports = {
  authenticated,
  optional,
}
