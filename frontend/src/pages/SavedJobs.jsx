import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';

export default function SavedJobs() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    API.get('/profile/saved')
      .then(({ data }) => { setJobs(data); setSavedIds(data.map(j => j._id)); })
      .catch(() => toast.error('Failed to load saved jobs'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleUnsave = async (jobId) => {
    try {
      await API.post(`/profile/save/${jobId}`);
      setJobs(prev => prev.filter(j => j._id !== jobId));
      setSavedIds(prev => prev.filter(id => id !== jobId));
      toast.success('Job removed from saved');
    } catch { toast.error('Failed to unsave'); }
  };

  if (loading) return <div className="center-text"><div className="spinner" /></div>;

  return (
    <div>
      <div className="section-header">
        <h2 className="page-title">🔖 Saved Jobs</h2>
        <span className="results-count">{jobs.length} saved</span>
      </div>
      {jobs.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔖</div>
          <h3>No saved jobs yet</h3>
          <p>Save jobs you're interested in to view them later</p>
          <button className="btn-primary" onClick={() => navigate('/jobs')}>Browse Jobs</button>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => <JobCard key={job._id} job={job} savedIds={savedIds} onSave={handleUnsave} />)}
        </div>
      )}
    </div>
  );
}
