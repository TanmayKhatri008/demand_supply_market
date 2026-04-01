import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', location: '', type: '', page: 1 });
  const [totalPages, setTotalPages] = useState(1);
  const [applying, setApplying] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadJobs();
    loadApplied();
  }, [filters.page]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.location) params.location = filters.location;
      if (filters.type) params.type = filters.type;
      params.page = filters.page;

      const res = await jobsAPI.getAll(params);
      setJobs(res.data.jobs);
      setTotalPages(res.data.pages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const loadApplied = async () => {
    try {
      const res = await applicationsAPI.getMy();
      setAppliedJobs(new Set(res.data.applications.map(a => a.job._id)));
    } catch (err) { console.error(err); }
  };

  const handleApply = async (jobId) => {
    setApplying(jobId);
    try {
      await applicationsAPI.apply({ jobId });
      setAppliedJobs(prev => new Set([...prev, jobId]));
      setMessage('Application submitted successfully! ✅');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to apply');
      setTimeout(() => setMessage(''), 3000);
    }
    setApplying(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, page: 1 }));
    loadJobs();
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Not disclosed';
    const fmt = (n) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`;
    if (salary.min && salary.max) return `${fmt(salary.min)} - ${fmt(salary.max)}`;
    return fmt(salary.min || salary.max);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Browse Jobs 💼</h1>
          <p className="page-subtitle">Find your dream placement opportunity</p>
        </div>

        {message && <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

        {/* Search & Filters */}
        <form onSubmit={handleSearch} className="filter-bar">
          <input className="form-input" style={{ minWidth: 250 }} placeholder="🔍 Search jobs, companies..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
          <input className="form-input" style={{ minWidth: 150 }} placeholder="📍 Location" value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))} />
          <select className="form-select" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
            <option value="">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        {loading ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : jobs.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">🔍</div>
            <h3>No jobs found</h3>
            <p>Try adjusting your search filters</p>
          </div>
        ) : (
          <>
            <div className="grid-2">
              {jobs.map((job, i) => (
                <div key={job._id} className="card animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="flex-between" style={{ marginBottom: 12 }}>
                    <div>
                      <span className={`badge ${job.type === 'internship' ? 'badge-shortlisted' : 'badge-applied'}`} style={{ marginBottom: 8, display: 'inline-block' }}>
                        {job.type}
                      </span>
                      <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{job.title}</h3>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        🏢 {job.company} &nbsp;•&nbsp; 📍 {job.location}
                      </p>
                    </div>
                  </div>

                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-sm" style={{ marginBottom: 12 }}>
                    {job.requiredSkills?.slice(0, 5).map((s, j) => {
                      const isMatch = user.skills?.some(us => us.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(us.toLowerCase()));
                      return <span key={j} className={`skill-tag ${isMatch ? 'matched' : ''}`}>{s}</span>;
                    })}
                  </div>

                  <div className="flex-between">
                    <div>
                      <span className="salary">{formatSalary(job.salary)}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>
                        {job.experience} • {job.applicantCount || 0} applicants
                      </span>
                    </div>
                    {appliedJobs.has(job._id) ? (
                      <span className="badge badge-placed">Applied ✓</span>
                    ) : (
                      <button className="btn btn-primary btn-sm" onClick={() => handleApply(job._id)} disabled={applying === job._id}>
                        {applying === job._id ? '...' : 'Apply Now'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex-center gap-sm" style={{ marginTop: 32 }}>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} className={`btn btn-sm ${filters.page === i + 1 ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilters(f => ({ ...f, page: i + 1 }))}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
