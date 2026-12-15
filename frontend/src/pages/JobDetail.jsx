import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const typeClass = { Remote: 'badge-green', 'Part-time': 'badge-orange', Internship: 'badge-purple', 'Full-time': 'badge-blue' };

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    API.get(`/jobs/${id}`).then(({ data }) => setJob(data)).catch(() => navigate('/jobs'));
    if (user?.role === 'seeker') {
      API.get('/profile/saved').then(({ data }) => setSaved(data.some(j => j._id === id))).catch(() => {});
    }
  }, [id]);

  const handleApply = async () => {
    setLoading(true);
    try {
      await API.post(`/applications/${id}`, { coverLetter });
      toast.success('Application submitted!');
      setShowModal(false);
      setApplied(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error applying');
    } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      const { data } = await API.post(`/profile/save/${id}`);
      setSaved(data.saved);
      toast.success(data.saved ? 'Job saved!' : 'Job unsaved');
    } catch { toast.error('Failed to save'); }
  };

  if (!job) return <div className="center-text"><div className="spinner" /></div>;

  const initials = job.company?.slice(0, 2).toUpperCase() || 'JP';
  const daysLeft = job.expiresAt ? Math.ceil((new Date(job.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="job-detail-container">
      <button className="btn-back" onClick={() => navigate('/jobs')}>← Back to Jobs</button>
      <div className="job-detail">
        <div className="job-detail-top">
          <div className="company-logo-lg">{initials}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2>{job.title}</h2>
                <p className="company">{job.postedBy?.companyName || job.company}</p>
              </div>
              {user?.role === 'seeker' && (
                <button className={`btn-save-lg ${saved ? 'saved' : ''}`} onClick={handleSave}>
                  {saved ? '🔖 Saved' : '🔖 Save Job'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="meta-row">
          <span className="meta-chip">📍 {job.location}</span>
          <span className={`badge ${typeClass[job.type] || 'badge-blue'}`}>{job.type}</span>
          {job.category && <span className="meta-chip">#{job.category}</span>}
          {job.salary && <span className="meta-chip">💰 {job.salary}</span>}
          {daysLeft !== null && <span className={`meta-chip ${daysLeft <= 7 ? 'expiring' : ''}`}>⏰ {daysLeft} days left</span>}
        </div>

        {job.postedBy?.companyDesc && (
          <div className="job-detail-section">
            <h4>About the Company</h4>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{job.postedBy.companyDesc}</p>
          </div>
        )}

        {job.skills?.length > 0 && (
          <div className="job-detail-section">
            <h4>Skills Required</h4>
            <div className="skills">{job.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}</div>
          </div>
        )}

        <div className="job-detail-section">
          <h4>Job Description</h4>
          <div className="description">{job.description}</div>
        </div>

        <p className="posted-by">Posted by: {job.postedBy?.name}</p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {user?.role === 'seeker' && (
            applied
              ? <button className="btn-apply" disabled style={{ opacity: 0.6 }}>✓ Applied</button>
              : <button className="btn-apply" onClick={() => setShowModal(true)}>Apply Now</button>
          )}
          {!user && <button className="btn-apply" onClick={() => navigate('/login')}>Login to Apply</button>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Apply for {job.title}</h3>
            <p>at {job.company} · {job.location}</p>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Cover Letter (optional)</label>
              <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Tell us why you're a great fit..." rows={5} />
            </div>
            <div className="modal-btns">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-submit" onClick={handleApply} disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
