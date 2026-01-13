import '../config/passport'
import passport from 'passport'
import Profile from '../models/Profile'
import ApiToken from '../models/ApiToken'
const router = require('express').Router()
const { authenticated } = require('../config/auth')

// const mongoose = require('mongoose')
// const Profile = mongoose.model('Profile')

router.get('/github', passport.authenticate('github'))

router.post('/register', async (req, res) => {
  // console.log('req', req)
  const user = new Profile({ email: req.body.email, name: req.body.name })
  user.setPassword(req.body.password)
  try {
    await user.save()
    res.status(200).send(user.toJSON())
  } catch (error) {
    console.log('usererr', error)

    res.status(422).send(error)
  }
})

router.post('/login/password', function (req, res, next) {
  if (!req.body.email) {
    return res.status(422).json('Insira um nome de usuário ou email')
  }

  if (!req.body.password) {
    return res.status(422).json('Insira sua senha')
  }

  passport.authenticate(
    'local',
    {
      session: true,
    },
    function (err, user, info) {
      if (err) {
        return next(err)
      }

      if (user) {
        user.token = user.generateJWT()
        return res.json(user.toAuthJSON())
      } else {
        return res.status(422).json('Usuário ou senha inválidos')
      }
    }
  )(req, res, next)
})

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login?error=true' }),
  function (req, res) {
    res.redirect('/login')
  }
)

router.get('/me', authenticated, function (req, res) {
  Profile.findOne({ email: req.user.email })
    .populate({ path: 'organizations', populate: { path: 'members' } })
    .populate('network')
    .exec(function (err, user) {
      if (!err && user) {
        res.send(user.toJSON())
      } else {
        res.status(422).send('Usuário não encontrado')
      }
    })
})

router.put('/me', authenticated, function (req, res) {
  Profile.findOneAndUpdate({ email: req.user.email }, req.body, { new: true })
    .populate({ path: 'organizations', populate: { path: 'members' } })
    .populate('network')
    .populate('projects')
    .exec(function (err, updatedUser) {
      if (!err && updatedUser) {
        res.send(updatedUser.toJSON())
      } else {
        res.status(422).send('Erro ao atualizar usuário')
      }
    })
})

router.post('/login', function (req, res) {
  res.send(req.user)
})

router.get('/logout', function (req, res) {
  req.logout()
  res.redirect('/')
})

router.post('/external/authorize', authenticated, async (req, res) => {
  try {
    const { app, redirect_uri } = req.body

    if (!app) {
      return res.status(400).json({ error: 'App name is required' })
    }

    if (!redirect_uri) {
      return res.status(400).json({ error: 'Redirect URI is required' })
    }

    const url = new URL(redirect_uri)
    const isLocalhost =
      url.hostname === 'localhost' || url.hostname === '127.0.0.1'

    if (!isLocalhost) {
      return res.status(400).json({ error: 'Only localhost redirect URIs are allowed' })
    }

    const user = await Profile.findOne({ email: req.user.email })
    const token = ApiToken.generateToken()

    const apiToken = new ApiToken({
      userId: user._id,
      token,
      name: app,
    })

    await apiToken.save()

    const redirectUrl = new URL(redirect_uri)
    redirectUrl.searchParams.set('token', token)

    res.json({ redirect_url: redirectUrl.toString() })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
