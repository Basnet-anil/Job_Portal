import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Data & AI', 'Management', 'Other'];

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState([]);

  const fetchJobs = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = { page: overrides.page ?? page };
      const s = overrides.search ?? search;
      const l = overrides.location ?? location;
      const t = overrides.type ?? type;
      const c = overrides.category ?? category;
      if (s) params.search = s;
      if (l) params.location = l;
      if (t) params.type = t;
      if (c) params.category = c;
      const { data } = await API.get('/jobs', { params });
      setJobs(data.jobs);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  }, [page, search, location, type, category]);

  useEffect(() => { fetchJobs(); }, [page]);

  useEffect(() => {
    if (user?.role === 'seeker') {
      API.get('/profile/saved').then(({ data }) => setSavedIds(data.map(j => j._id))).catch(() => {});
    }
  }, [user]);

  const handleSearch = () => { setPage(1); fetchJobs({ page: 1 }); };

  const handleClear = () => {
    setSearch(''); setLocation(''); setType(''); setCategory(''); setPage(1);
    fetchJobs({ search: '', location: '', type: '', category: '', page: 1 });
  };

  const handleTypeChange = (e) => { setType(e.target.value); setPage(1); fetchJobs({ type: e.target.value, page: 1 }); };
  const handleCategoryClick = (c) => { const val = c === category ? '' : c; setCategory(val); setPage(1); fetchJobs({ category: val, page: 1 }); };

  const handleSave = async (jobId) => {
    if (!user) { toast.error('Login to save jobs'); return; }
    try {
      const { data } = await API.post(`/profile/save/${jobId}`);
      setSavedIds(data.savedJobs);
      toast.success(data.saved ? 'Job saved!' : 'Job unsaved');
    } catch { toast.error('Failed to save job'); }
  };

  return (
    <div>
      <div className="search-wrapper">
        <div className="search-bar">
          <input placeholder="🔍  Search title, company, skills..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          <input placeholder="📍  Location..." value={location} onChange={e => setLocation(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          <select value={type} onChange={handleTypeChange}>
            <option value="">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Remote">Remote</option>
            <option value="Internship">Internship</option>
          </select>
          <button onClick={handleSearch}>Search</button>
          {(search || location || type || category) && <button className="btn-clear" onClick={handleClear}>✕ Clear</button>}
        </div>
        <div className="category-chips">
          {CATEGORIES.map(c => (
            <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => handleCategoryClick(c)}>{c}</button>
          ))}
        </div>
      </div>

      <div className="section-header">
        <h2 className="page-title">Browse Jobs</h2>
        <span className="results-count">{total} job{total !== 1 ? 's' : ''} found</span>
      </div>

      {loading ? (
        <div className="center-text"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔎</div>
          <h3>No jobs found</h3>
          <p>Try adjusting your search filters</p>
          <button className="btn-primary" onClick={handleClear}>Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="jobs-grid">
            {jobs.map(job => <JobCard key={job._id} job={job} savedIds={savedIds} onSave={user?.role === 'seeker' ? handleSave : null} />)}
          </div>
          {pages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
