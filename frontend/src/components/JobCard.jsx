import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Data & AI', 'Management', 'Other'];
const typeClass = { Remote: 'badge-green', 'Part-time': 'badge-orange', Internship: 'badge-purple', 'Full-time': 'badge-blue' };

export const CATEGORY_LIST = CATEGORIES;

export default function JobCard({ job, savedIds = [], onSave }) {
  const navigate = useNavigate();
  const initials = job.company?.slice(0, 2).toUpperCase() || 'JP';
  const isSaved = savedIds.includes(job._id);
  const daysLeft = job.expiresAt ? Math.ceil((new Date(job.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="job-card" onClick={() => navigate(`/jobs/${job._id}`)}>
      <div className="job-card-header">
        <div style={{ flex: 1 }}>
          <h3>{job.title}</h3>
          <p className="company">{job.company}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
          <div className="company-logo">{initials}</div>
          {onSave && (
            <button
              className={`btn-save ${isSaved ? 'saved' : ''}`}
              onClick={e => { e.stopPropagation(); onSave(job._id); }}
              title={isSaved ? 'Unsave' : 'Save job'}
            >
              {isSaved ? '🔖' : '🔖'}
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          )}
        </div>
      </div>
      <p className="meta">
        <span>📍 {job.location}</span>
        <span>🗂 {job.type}</span>
        {job.category && <span>#{job.category}</span>}
      </p>
      <div className="job-card-footer">
        <span className={`badge ${typeClass[job.type] || 'badge-blue'}`}>{job.type}</span>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {job.salary && <span className="salary">{job.salary}</span>}
          {daysLeft !== null && daysLeft <= 7 && (
            <span className="badge badge-red" style={{ fontSize: '0.7rem' }}>⏰ {daysLeft}d left</span>
          )}
        </div>
      </div>
    </div>
  );
}
