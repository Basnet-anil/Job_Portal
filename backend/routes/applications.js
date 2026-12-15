const express = require('express');
const Application = require('../models/Application');
const protect = require('../middleware/auth');
const router = express.Router();

// Apply for a job
router.post('/:jobId', protect, async (req, res) => {
  try {
    if (req.user.role !== 'seeker')
      return res.status(403).json({ message: 'Only job seekers can apply' });
    const exists = await Application.findOne({ job: req.params.jobId, applicant: req.user.id });
    if (exists) return res.status(400).json({ message: 'Already applied to this job' });
    const app = await Application.create({
      job: req.params.jobId, applicant: req.user.id, coverLetter: req.body.coverLetter,
    });
    res.status(201).json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// My applications (seeker)
router.get('/my/applications', protect, async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user.id }).populate('job');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Applicants for a job (employer)
router.get('/job/:jobId', protect, async (req, res) => {
  try {
    const apps = await Application.find({ job: req.params.jobId }).populate('applicant', 'name email');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update status (employer)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true }
    );
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
