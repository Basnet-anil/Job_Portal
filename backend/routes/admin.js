const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const protect = require('../middleware/auth');
const router = express.Router();

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
};

// Stats
router.get('/stats', protect, isAdmin, async (req, res) => {
  try {
    const [users, jobs, applications] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
    ]);
    const seekers = await User.countDocuments({ role: 'seeker' });
    const employers = await User.countDocuments({ role: 'employer' });
    res.json({ users, jobs, applications, seekers, employers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All users
router.get('/users', protect, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user
router.delete('/users/:id', protect, isAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All jobs
router.get('/jobs', protect, isAdmin, async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email').sort({ createdAt: -1 }); // admin sees all including expired
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete any job
router.delete('/jobs/:id', protect, isAdmin, async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All applications
router.get('/applications', protect, isAdmin, async (req, res) => {
  try {
    const apps = await Application.find()
      .populate('job', 'title company')
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
