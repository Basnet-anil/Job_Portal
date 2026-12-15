import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import JobCard from '../components/JobCard';

const CATEGORIES = [
  { name: 'Technology', icon: '💻' }, { name: 'Design', icon: '🎨' },
  { name: 'Marketing', icon: '📣' }, { name: 'Finance', icon: '💰' },
  { name: 'Data & AI', icon: '🤖' }, { name: 'Management', icon: '📊' },
];

export default function Home() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    API.get('/jobs', { params: { limit: 6 } }).then(({ data }) => setJobs(data.jobs || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="hero">
        <div className="hero-badge">🚀 #1 Job Portal Platform</div>
        <h1>Find Your <span>Dream Job</span><br />Today</h1>
        <p>Connect with top employers and discover thousands of opportunities across every industry.</p>
        <div className="hero-btns">
          <button onClick={() => navigate('/jobs')} className="btn-primary">Browse Jobs</button>
          <button onClick={() => navigate('/register')} className="btn-outline">Post a Job</button>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><strong>500+</strong><span>Jobs Available</span></div>
          <div className="hero-stat"><strong>200+</strong><span>Companies</span></div>
          <div className="hero-stat"><strong>10k+</strong><span>Job Seekers</span></div>
        </div>
      </div>

      <div className="home-section">
        <div className="section-header">
          <h2 className="page-title">Browse by Category</h2>
        </div>
        <div className="category-grid">
          {CATEGORIES.map(c => (
            <div key={c.name} className="category-card" onClick={() => navigate(`/jobs?category=${c.name}`)}>
              <span className="cat-icon">{c.icon}</span>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="home-section">
        <div className="section-header">
          <h2 className="page-title">Featured Jobs</h2>
          <button className="view-all-btn" onClick={() => navigate('/jobs')}>View all →</button>
        </div>
        <div className="jobs-grid">
          {jobs.map(job => <JobCard key={job._id} job={job} />)}
        </div>
      </div>
    </div>
  );
}
