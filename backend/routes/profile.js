const express = require('express');
const User = require('../models/User');
const protect = require('../middleware/auth');
const router = express.Router();

// Get my profile
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('savedJobs');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/me', protect, async (req, res) => {
  try {
    const allowed = ['name', 'bio', 'resumeLink', 'phone', 'location', 'website', 'companyName', 'companyDesc', 'companyLogo'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save / unsave a job
router.post('/save/:jobId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const jobId = req.params.jobId;
    const idx = user.savedJobs.indexOf(jobId);
    if (idx === -1) user.savedJobs.push(jobId);
    else user.savedJobs.splice(idx, 1);
    await user.save();
    res.json({ saved: idx === -1, savedJobs: user.savedJobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get saved jobs
router.get('/saved', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedJobs');
    res.json(user.savedJobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
