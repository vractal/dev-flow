const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const TimeEntry = require('../models/TimeEntry')

// Create a time entry
router.post('/', async (req, res) => {
  try {
    if (req.body.endTime === '' || req.body.endTime === 'null') {
      req.body.endTime = null
    }
    // Add userId from authenticated user (assuming req.user is set by auth middleware)
    const entryData = {
      ...req.body,
      userId: req.user?._id || req.body.userId,
    }
    const entry = new TimeEntry(entryData)
    const saved = await entry.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})
// Get all time entries with optional date filtering
router.get('/', async (req, res) => {
  console.log('➡️  Incoming request to GET /api/time-entries', req.query)
  try {
    const { start, end } = req.query
    const filter = {}
    if (start && end) {
      filter.startTime = { $gte: new Date(start), $lte: new Date(end) }
    }
    if (req.query.cardId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.cardId)) {
        return res.status(400).json({ error: 'Invalid cardId' })
      }
      filter.cardId = req.query.cardId
    }
    if (req.query.projectId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.projectId)) {
        return res.status(400).json({ error: 'Invalid projectId' })
      }
      filter.projectId = req.query.projectId
    }
    if (req.query.userId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.userId)) {
        return res.status(400).json({ error: 'Invalid userId' })
      }
      filter.userId = req.query.userId
    }

    const entries = await TimeEntry.find(filter)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')
    res.json(entries)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get single time entry
router.get('/:id', async (req, res) => {
  try {
    const entry = await TimeEntry.findById(req.params.id)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')
    if (!entry) return res.status(404).json({ error: 'TimeEntry not found' })
    res.json(entry)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Update time entry
router.put('/:id', async (req, res) => {
  try {
    if (req.body.endTime === '' || req.body.endTime === 'null') {
      req.body.endTime = null
    }
    console.log('🕒 Incoming TimeEntry PUT:', {
      id: req.params.id,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      parsedStart: req.body.startTime
        ? new Date(req.body.startTime).toISOString()
        : null,
      parsedEnd: req.body.endTime
        ? new Date(req.body.endTime).toISOString()
        : null,
    })
    const entry = await TimeEntry.findById(req.params.id)
    if (!entry) {
      return res.status(404).json({ error: 'TimeEntry not found' })
    }
    Object.assign(entry, req.body)
    const updated = await entry.save()
    res.json(updated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// Delete time entry
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await TimeEntry.findByIdAndDelete(req.params.id, {
      useFindAndModify: false,
    })
    if (!deleted) return res.status(404).json({ error: 'TimeEntry not found' })
    res.json({ message: 'Deleted successfully' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
