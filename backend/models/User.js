const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  password:    { type: String, required: true },
  role:        { type: String, enum: ['seeker', 'employer', 'admin'], required: true },
  isActive:    { type: Boolean, default: true },
  bio:         { type: String, default: '' },
  resumeLink:  { type: String, default: '' },
  phone:       { type: String, default: '' },
  location:    { type: String, default: '' },
  website:     { type: String, default: '' },
  savedJobs:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  // employer only
  companyName: { type: String, default: '' },
  companyDesc: { type: String, default: '' },
  companyLogo: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
