const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const { authenticated } = require('../config/auth')
const TimeEntry = mongoose.model('TimeEntry')
const Card = mongoose.model('Card')

// Get all time entries with filtering options
router.get('/', authenticated, async (req, res) => {
  try {
    const query = {}
    
    // Apply filters if provided
    if (req.query.card) {
      query.card = req.query.card
    }
    
    if (req.query.user) {
      query.user = req.query.user
    } else {
      // Default to current user if no user specified
      query.user = req.user._id
    }
    
    if (req.query.project) {
      query.project = req.query.project
    }
    
    if (req.query.organization) {
      query.organization = req.query.organization
    }
    
    if (req.query.start_date && req.query.end_date) {
      query.start_time = {
        $gte: new Date(req.query.start_date),
        $lte: new Date(req.query.end_date),
      }
    }
    
    // Get time entries
    const timeEntries = await TimeEntry.find(query)
      .populate('card')
      .populate('user')
      .populate('project')
      .sort({ start_time: -1 })
    
    res.json(timeEntries)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Get a specific time entry
router.get('/:id', authenticated, async (req, res) => {
  try {
    const timeEntry = await TimeEntry.findById(req.params.id)
      .populate('card')
      .populate('user')
      .populate('project')
    
    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' })
    }
    
    res.json(timeEntry)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Create a new time entry
router.post('/', authenticated, async (req, res) => {
  try {
    const timeEntryData = {
      ...req.body,
      user: req.user._id, // Set current user as the owner
    }
    
    // If this is a manual entry (with start and end time)
    if (timeEntryData.start_time && timeEntryData.end_time) {
      timeEntryData.is_running = false
      
      // Calculate duration in minutes
      const start = new Date(timeEntryData.start_time)
      const end = new Date(timeEntryData.end_time)
      timeEntryData.duration = Math.round((end - start) / (1000 * 60))
    } 
    // If this is a timer start
    else if (timeEntryData.start_time && !timeEntryData.end_time) {
      timeEntryData.is_running = true
      timeEntryData.duration = 0
    }
    
    // Get card information to set project and organization
    if (timeEntryData.card) {
      const card = await Card.findById(timeEntryData.card)
      if (card) {
        timeEntryData.project = card.project
        timeEntryData.organization = card.organization
      }
    }
    
    const newTimeEntry = new TimeEntry(timeEntryData)
    await newTimeEntry.save()
    
    // Update card's time_spent field
    if (timeEntryData.duration && timeEntryData.card) {
      const card = await Card.findById(timeEntryData.card)
      if (card) {
        // Convert minutes to hours
        const durationInHours = timeEntryData.duration / 60
        card.time_spent = (card.time_spent || 0) + durationInHours
        await card.save()
      }
    }
    
    res.status(201).json(newTimeEntry)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Update a time entry
router.put('/:id', authenticated, async (req, res) => {
  try {
    const timeEntry = await TimeEntry.findById(req.params.id)
    
    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' })
    }
    
    // Check if user is the owner of the time entry
    if (timeEntry.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this time entry' })
    }
    
    // Calculate old duration for card time_spent adjustment
    const oldDuration = timeEntry.duration || 0
    
    // Update time entry
    const updatedTimeEntry = await TimeEntry.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    )
    
    // Update card's time_spent field if duration changed
    if (updatedTimeEntry.duration !== oldDuration && updatedTimeEntry.card) {
      const card = await Card.findById(updatedTimeEntry.card)
      if (card) {
        // Convert minutes to hours and adjust the difference
        const durationDiffInHours = (updatedTimeEntry.duration - oldDuration) / 60
        card.time_spent = (card.time_spent || 0) + durationDiffInHours
        await card.save()
      }
    }
    
    res.json(updatedTimeEntry)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Delete a time entry
router.delete('/:id', authenticated, async (req, res) => {
  try {
    const timeEntry = await TimeEntry.findById(req.params.id)
    
    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' })
    }
    
    // Check if user is the owner of the time entry
    if (timeEntry.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this time entry' })
    }
    
    // Update card's time_spent field
    if (timeEntry.duration && timeEntry.card) {
      const card = await Card.findById(timeEntry.card)
      if (card) {
        // Convert minutes to hours
        const durationInHours = timeEntry.duration / 60
        card.time_spent = Math.max(0, (card.time_spent || 0) - durationInHours)
        await card.save()
      }
    }
    
    await TimeEntry.findByIdAndDelete(req.params.id)
    
    res.json({ message: 'Time entry deleted successfully' })
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Start a timer
router.post('/start', authenticated, async (req, res) => {
  try {
    // Check if there's already a running timer for this user
    const runningTimer = await TimeEntry.findOne({
      user: req.user._id,
      is_running: true,
    })
    
    if (runningTimer) {
      return res.status(400).json({ 
        message: 'You already have a running timer',
        runningTimer
      })
    }
    
    const timeEntryData = {
      ...req.body,
      user: req.user._id,
      start_time: new Date(),
      is_running: true,
    }
    
    // Get card information to set project and organization
    if (timeEntryData.card) {
      const card = await Card.findById(timeEntryData.card)
      if (card) {
        timeEntryData.project = card.project
        timeEntryData.organization = card.organization
      }
    }
    
    const newTimeEntry = new TimeEntry(timeEntryData)
    await newTimeEntry.save()
    
    res.status(201).json(newTimeEntry)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Stop a timer
router.post('/:id/stop', authenticated, async (req, res) => {
  try {
    const timeEntry = await TimeEntry.findById(req.params.id)
    
    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' })
    }
    
    // Check if user is the owner of the time entry
    if (timeEntry.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to stop this timer' })
    }
    
    // Check if the timer is running
    if (!timeEntry.is_running) {
      return res.status(400).json({ message: 'This timer is not running' })
    }
    
    // Update time entry
    timeEntry.end_time = new Date()
    timeEntry.is_running = false
    
    // Calculate duration in minutes
    const start = new Date(timeEntry.start_time)
    const end = new Date(timeEntry.end_time)
    timeEntry.duration = Math.round((end - start) / (1000 * 60))
    
    await timeEntry.save()
    
    // Update card's time_spent field
    if (timeEntry.duration && timeEntry.card) {
      const card = await Card.findById(timeEntry.card)
      if (card) {
        // Convert minutes to hours
        const durationInHours = timeEntry.duration / 60
        card.time_spent = (card.time_spent || 0) + durationInHours
        await card.save()
      }
    }
    
    res.json(timeEntry)
  } catch (err) {
    res.status(422).send(err.message)
  }
})

// Get summary of time entries
router.get('/summary/user', authenticated, async (req, res) => {
  try {
    const query = {
      user: req.user._id,
    }
    
    if (req.query.start_date && req.query.end_date) {
      query.start_time = {
        $gte: new Date(req.query.start_date),
        $lte: new Date(req.query.end_date),
      }
    }
    
    if (req.query.project) {
      query.project = req.query.project
    }
    
    if (req.query.organization) {
      query.organization = req.query.organization
    }
    
    const timeEntries = await TimeEntry.find(query)
      .populate('card')
      .populate('project')
    
    // Calculate total time spent
    const totalMinutes = timeEntries.reduce((total, entry) => {
      return total + (entry.duration || 0)
    }, 0)
    
    // Group by project
    const projectSummary = {}
    timeEntries.forEach(entry => {
      if (entry.project) {
        const projectId = entry.project._id.toString()
        if (!projectSummary[projectId]) {
          projectSummary[projectId] = {
            project: entry.project,
            totalMinutes: 0,
            entries: []
          }
        }
        projectSummary[projectId].totalMinutes += (entry.duration || 0)
        projectSummary[projectId].entries.push(entry)
      }
    })
    
    // Group by card
    const cardSummary = {}
    timeEntries.forEach(entry => {
      if (entry.card) {
        const cardId = entry.card._id.toString()
        if (!cardSummary[cardId]) {
          cardSummary[cardId] = {
            card: entry.card,
            totalMinutes: 0,
            entries: []
          }
        }
        cardSummary[cardId].totalMinutes += (entry.duration || 0)
        cardSummary[cardId].entries.push(entry)
      }
    })
    
    res.json({
      totalMinutes,
      totalHours: totalMinutes / 60,
      projectSummary: Object.values(projectSummary),
      cardSummary: Object.values(cardSummary),
      entries: timeEntries
    })
  } catch (err) {
    res.status(422).send(err.message)
  }
})

module.exports = router