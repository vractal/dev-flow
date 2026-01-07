const router = require('express').Router()
const ApiToken = require('../models/ApiToken')
const Profile = require('../models/Profile')
const { authenticated } = require('../config/auth')

router.get('/', authenticated, async (req, res) => {
  try {
    const user = await Profile.findOne({ email: req.user.email })
    const tokens = await ApiToken.find({ userId: user._id }).sort({
      createdAt: -1,
    })
    res.json(tokens.map((t) => t.toListJSON()))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/', authenticated, async (req, res) => {
  try {
    const { name, expiresAt } = req.body

    if (!name) {
      return res.status(400).json({ error: 'Token name is required' })
    }

    const user = await Profile.findOne({ email: req.user.email })
    const token = ApiToken.generateToken()

    const apiToken = new ApiToken({
      userId: user._id,
      token,
      name,
      expiresAt: expiresAt || null,
    })

    await apiToken.save()

    res.json({
      _id: apiToken._id,
      name: apiToken.name,
      token: apiToken.token,
      createdAt: apiToken.createdAt,
      expiresAt: apiToken.expiresAt,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.delete('/:id', authenticated, async (req, res) => {
  try {
    const user = await Profile.findOne({ email: req.user.email })
    const apiToken = await ApiToken.findOne({
      _id: req.params.id,
      userId: user._id,
    })

    if (!apiToken) {
      return res.status(404).json({ error: 'Token not found' })
    }

    await apiToken.deleteOne()
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
