import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', bio: '', phone: '', location: '', website: '', resumeLink: '', companyName: '', companyDesc: '', companyLogo: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    API.get('/profile/me').then(({ data }) => {
      setForm({
        name: data.name || '', bio: data.bio || '', phone: data.phone || '',
        location: data.location || '', website: data.website || '',
        resumeLink: data.resumeLink || '', companyName: data.companyName || '',
        companyDesc: data.companyDesc || '', companyLogo: data.companyLogo || '',
      });
    }).catch(() => toast.error('Failed to load profile'))
      .finally(() => setFetching(false));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put('/profile/me', form);
      login({ token: localStorage.getItem('token'), user: { ...user, name: data.name } });
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const set = f => e => setForm({ ...form, [f]: e.target.value });

  if (fetching) return <div className="center-text"><div className="spinner" /></div>;

  return (
    <div className="form-page" style={{ alignItems: 'flex-start', paddingTop: '2rem' }}>
      <div className="form-container" style={{ maxWidth: 600 }}>
        <h2>My Profile 👤</h2>
        <p className="form-subtitle">Keep your profile up to date</p>
        <form onSubmit={handleSubmit}>
          <div className="profile-section-label">Basic Info</div>
          <div className="form-group"><label>Full Name</label><input required value={form.name} onChange={set('name')} placeholder="Your full name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <div className="form-group"><label>Phone</label><input value={form.phone} onChange={set('phone')} placeholder="+1 234 567 8900" /></div>
            <div className="form-group"><label>Location</label><input value={form.location} onChange={set('location')} placeholder="City, Country" /></div>
          </div>
          <div className="form-group"><label>Bio</label><textarea value={form.bio} onChange={set('bio')} placeholder="Tell employers about yourself..." rows={3} /></div>
          <div className="form-group"><label>Website / LinkedIn</label><input value={form.website} onChange={set('website')} placeholder="https://linkedin.com/in/yourname" /></div>

          {user?.role === 'seeker' && (
            <>
              <div className="profile-section-label">Job Seeker Info</div>
              <div className="form-group"><label>Resume Link</label><input value={form.resumeLink} onChange={set('resumeLink')} placeholder="https://drive.google.com/your-resume" /></div>
            </>
          )}

          {user?.role === 'employer' && (
            <>
              <div className="profile-section-label">Company Info</div>
              <div className="form-group"><label>Company Name</label><input value={form.companyName} onChange={set('companyName')} placeholder="Your company name" /></div>
              <div className="form-group"><label>Company Description</label><textarea value={form.companyDesc} onChange={set('companyDesc')} placeholder="What does your company do?" rows={3} /></div>
              <div className="form-group"><label>Company Logo URL</label><input value={form.companyLogo} onChange={set('companyLogo')} placeholder="https://yourcompany.com/logo.png" /></div>
            </>
          )}

          <button type="submit" className="btn-submit" disabled={loading}>{loading ? 'Saving...' : 'Save Profile'}</button>
        </form>
      </div>
    </div>
  );
}
