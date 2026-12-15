import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try { const { data } = await API.get('/admin/stats'); setStats(data); }
    catch { toast.error('Failed to load stats'); }
  };

  const fetchUsers = async () => {
    try { const { data } = await API.get('/admin/users'); setUsers(data); }
    catch { toast.error('Failed to load users'); }
  };

  const fetchJobs = async () => {
    try { const { data } = await API.get('/admin/jobs'); setJobs(data); }
    catch { toast.error('Failed to load jobs'); }
  };

  const fetchApplications = async () => {
    try { const { data } = await API.get('/admin/applications'); setApplications(data); }
    catch { toast.error('Failed to load applications'); }
  };

  const switchTab = (t) => {
    setTab(t);
    if (t === 'users') fetchUsers();
    else if (t === 'jobs') fetchJobs();
    else if (t === 'applications') fetchApplications();
    else fetchStats();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await API.delete(`/admin/users/${id}`); toast.success('User deleted'); fetchUsers(); }
    catch { toast.error('Failed to delete user'); }
  };

  const deleteJob = async (id) => {
    if (!confirm('Delete this job?')) return;
    try { await API.delete(`/admin/jobs/${id}`); toast.success('Job deleted'); fetchJobs(); }
    catch { toast.error('Failed to delete job'); }
  };

  const statusClass = { pending: 'badge-orange', accepted: 'badge-green', rejected: 'badge-red' };
  const roleClass = { seeker: 'badge-blue', employer: 'badge-green', admin: 'badge-red' };

  return (
    <div>
      <div className="dashboard-header">
        <h2>🛡️ Admin Panel</h2>
      </div>

      <div className="admin-tabs">
        {[
          { key: 'stats', label: '📊 Stats' },
          { key: 'users', label: '👥 Users' },
          { key: 'jobs', label: '💼 Jobs' },
          { key: 'applications', label: '📋 Applications' },
        ].map(t => (
          <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => switchTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stats' && stats && (
        <div className="stats-grid">
          <div className="stat-card"><h3>{stats.users}</h3><p>Total Users</p></div>
          <div className="stat-card"><h3>{stats.seekers}</h3><p>Job Seekers</p></div>
          <div className="stat-card"><h3>{stats.employers}</h3><p>Employers</p></div>
          <div className="stat-card"><h3>{stats.jobs}</h3><p>Total Jobs</p></div>
          <div className="stat-card"><h3>{stats.applications}</h3><p>Applications</p></div>
        </div>
      )}

      {tab === 'users' && (
        <div>
          <p className="section-title">All Users ({users.length})</p>
          {users.map(u => (
            <div key={u._id} className="app-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4>{u.name}</h4>
                <p>{u.email}</p>
                <span className={`badge ${roleClass[u.role]}`}>{u.role}</span>
              </div>
              {u.role !== 'admin' && (
                <button className="btn-reject" onClick={() => deleteUser(u._id)}>🗑 Delete</button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'jobs' && (
        <div>
          <p className="section-title">All Jobs ({jobs.length})</p>
          {jobs.map(j => (
            <div key={j._id} className="app-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4>{j.title}</h4>
                <p>{j.company} · 📍 {j.location} · {j.type}</p>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>By: {j.postedBy?.name} ({j.postedBy?.email})</p>
              </div>
              <button className="btn-reject" onClick={() => deleteJob(j._id)}>🗑 Delete</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'applications' && (
        <div>
          <p className="section-title">All Applications ({applications.length})</p>
          {applications.map(a => (
            <div key={a._id} className="app-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4>{a.job?.title} @ {a.job?.company}</h4>
                <p>👤 {a.applicant?.name} · {a.applicant?.email}</p>
              </div>
              <span className={`badge ${statusClass[a.status]}`}>{a.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
