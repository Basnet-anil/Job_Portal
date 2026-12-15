import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Data & AI', 'Management', 'Other'];

export default function PostJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', company: '', location: '', type: 'Full-time', category: 'Technology', salary: '', description: '', skills: '' });
  const [loading, setLoading] = useState(false);

  if (user?.role !== 'employer') { navigate('/dashboard'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) };
      await API.post('/jobs', payload);
      toast.success('Job posted successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally { setLoading(false); }
  };

  const set = f => e => setForm({ ...form, [f]: e.target.value });

  return (
    <div className="form-page" style={{ alignItems: 'flex-start', paddingTop: '2rem' }}>
      <div className="form-container" style={{ maxWidth: 640 }}>
        <h2>Post a Job 📝</h2>
        <p className="form-subtitle">Fill in the details to attract the right candidates</p>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <div className="form-group"><label>Job Title *</label><input required value={form.title} onChange={set('title')} placeholder="e.g. Frontend Developer" /></div>
            <div className="form-group"><label>Company *</label><input required value={form.company} onChange={set('company')} placeholder="Company name" /></div>
            <div className="form-group"><label>Location *</label><input required value={form.location} onChange={set('location')} placeholder="e.g. New York, NY" /></div>
            <div className="form-group">
              <label>Job Type *</label>
              <select value={form.type} onChange={set('type')}>
                <option>Full-time</option><option>Part-time</option><option>Remote</option><option>Internship</option>
              </select>
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Salary (optional)</label><input value={form.salary} onChange={set('salary')} placeholder="e.g. $60,000 - $80,000" /></div>
          </div>
          <div className="form-group"><label>Required Skills (comma separated)</label><input value={form.skills} onChange={set('skills')} placeholder="e.g. React, Node.js, MongoDB" /></div>
          <div className="form-group"><label>Job Description *</label><textarea required value={form.description} onChange={set('description')} rows={6} placeholder="Describe the role, responsibilities, and requirements..." /></div>
          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <button type="button" className="btn-cancel" style={{ flex: 1 }} onClick={() => navigate('/dashboard')}>Cancel</button>
            <button type="submit" className="btn-submit" style={{ flex: 2 }} disabled={loading}>{loading ? 'Posting...' : 'Post Job'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
