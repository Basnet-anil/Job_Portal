import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role === 'seeker') fetchMyApplications();
    else fetchMyJobs();
  }, [user]);

  const fetchMyApplications = async () => {
    try {
      const { data: apps } = await API.get('/applications/my/applications');
      setData(apps);
    } catch { toast.error('Failed to load applications'); }
    finally { setLoading(false); }
  };

  const fetchMyJobs = async () => {
    try {
      const { data: jobs } = await API.get('/jobs');
      setData(jobs.filter(j => j.postedBy?._id === user.id));
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  };

  const deleteJob = async (id) => {
    if (!confirm('Delete this job? This cannot be undone.')) return;
    try {
      await API.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      fetchMyJobs();
    } catch { toast.error('Failed to delete job'); }
  };

  const viewApplicants = async (jobId) => {
    try {
      const { data: apps } = await API.get(`/applications/job/${jobId}`);
      setApplicants(apps);
      setSelectedJob(jobId);
    } catch { toast.error('Failed to load applicants'); }
  };

  const updateStatus = async (appId, status) => {
    try {
      await API.patch(`/applications/${appId}/status`, { status });
      toast.success(`Application ${status}`);
      viewApplicants(selectedJob);
    } catch { toast.error('Failed to update status'); }
  };

  const statusClass = { pending: 'badge-orange', accepted: 'badge-green', rejected: 'badge-red' };

  if (selectedJob) return (
    <div>
      <button className="btn-back" onClick={() => setSelectedJob(null)}>← Back to Dashboard</button>
      <div className="dashboard-header">
        <h2 className="page-title">Applicants</h2>
      </div>
      {applicants.length === 0 ? (
        <div className="empty-state">
          <div className="icon">👥</div>
          <h3>No applicants yet</h3>
          <p>Share your job posting to attract candidates</p>
        </div>
      ) : applicants.map(a => (
        <div key={a._id} className="app-card">
          <h4>{a.applicant?.name}</h4>
          <p>✉️ {a.applicant?.email}</p>
          {a.coverLetter && <p className="cover-letter">"{a.coverLetter}"</p>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className={`badge ${statusClass[a.status]}`}>{a.status}</span>
            <div className="action-btns">
              <button className="btn-accept" onClick={() => updateStatus(a._id, 'accepted')}>✓ Accept</button>
              <button className="btn-reject" onClick={() => updateStatus(a._id, 'rejected')}>✕ Reject</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div className="dashboard-header">
        <h2>
          {user?.role === 'seeker' ? '🎯' : '🏢'} {user?.name}
          <span className="role-badge">{user?.role}</span>
        </h2>
        {user?.role === 'employer' && (
          <button className="btn-post" onClick={() => navigate('/post-job')}>+ Post a Job</button>
        )}
      </div>

      {loading ? (
        <div className="center-text">Loading...</div>
      ) : user?.role === 'seeker' ? (
        <>
          <p className="section-title">My Applications ({data.length})</p>
          {data.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📋</div>
              <h3>No applications yet</h3>
              <p>Start applying to jobs that match your skills</p>
              <button className="btn-primary" onClick={() => navigate('/jobs')}>Browse Jobs</button>
            </div>
          ) : data.map(a => (
            <div key={a._id} className="app-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4>{a.job?.title || 'Job removed'}</h4>
                  <p>{a.job?.company} {a.job?.location && `· 📍 ${a.job.location}`}</p>
                </div>
                <span className={`badge ${statusClass[a.status]}`}>{a.status}</span>
              </div>
            </div>
          ))}
        </>
      ) : (
        <>
          <p className="section-title">My Posted Jobs ({data.length})</p>
          {data.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📝</div>
              <h3>No jobs posted yet</h3>
              <p>Post your first job to start receiving applications</p>
              <button className="btn-primary" onClick={() => navigate('/post-job')}>Post a Job</button>
            </div>
          ) : data.map(j => (
            <div key={j._id} className="app-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h4>{j.title}</h4>
                  <p>{j.company} · 📍 {j.location} · {j.type}</p>
                </div>
                <div className="action-btns">
                  <button className="btn-view" onClick={() => viewApplicants(j._id)}>👥 Applicants</button>
                  <button className="btn-reject" onClick={() => deleteJob(j._id)}>🗑 Delete</button>
                </div>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
