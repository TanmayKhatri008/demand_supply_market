import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI, applicationsAPI } from '../../api/axios';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ totalJobs: 0, totalApplicants: 0, shortlisted: 0, placed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const jobsRes = await jobsAPI.getAll({ limit: 50 });
      const myJobs = jobsRes.data.jobs.filter(j => j.employer?._id === user._id);
      setJobs(myJobs);

      let totalApplicants = 0, shortlisted = 0, placed = 0;
      for (const job of myJobs) {
        try {
          const appRes = await applicationsAPI.getForJob(job._id);
          const apps = appRes.data.applications;
          totalApplicants += apps.length;
          shortlisted += apps.filter(a => a.status === 'shortlisted').length;
          placed += apps.filter(a => a.status === 'placed').length;
        } catch {}
      }
      setStats({ totalJobs: myJobs.length, totalApplicants, shortlisted, placed });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading dashboard...</p></div>;

  if (!user.isApproved) {
    return (
      <div className="page">
        <div className="container">
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <span style={{ fontSize: 64 }}>⏳</span>
            <h2 style={{ marginTop: 16, fontSize: 24, fontWeight: 700 }}>Account Pending Approval</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8, maxWidth: 400, margin: '8px auto' }}>
              Your employer account is pending admin approval. You'll be notified once it's approved and you can start posting jobs.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">Employer Dashboard 🏢</h1>
            <p className="page-subtitle">Welcome back, {user.company || user.name}</p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary">➕ Post New Job</Link>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Posted Jobs', value: stats.totalJobs, color: 'blue', icon: '💼' },
            { label: 'Total Applicants', value: stats.totalApplicants, color: 'purple', icon: '👥' },
            { label: 'Shortlisted', value: stats.shortlisted, color: 'orange', icon: '⭐' },
            { label: 'Placed', value: stats.placed, color: 'green', icon: '🎉' }
          ].map((stat, i) => (
            <div key={i} className={`stat-card ${stat.color} animate-in`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div className="stat-number" style={{ color: `var(--accent-${stat.color})` }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Jobs */}
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Your Job Postings</h2>
        {jobs.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">💼</div>
            <h3>No jobs posted yet</h3>
            <p>Create your first job posting to start receiving applications</p>
          </div>
        ) : (
          <div className="grid-2">
            {jobs.map((job, i) => (
              <div key={job._id} className="card animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <div>
                    <span className={`badge ${job.isActive ? 'badge-placed' : 'badge-rejected'}`} style={{ marginBottom: 6, display: 'inline-block' }}>
                      {job.isActive ? 'Active' : 'Closed'}
                    </span>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{job.title}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📍 {job.location}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-blue)' }}>{job.applicantCount || 0}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>applicants</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-sm" style={{ marginBottom: 12 }}>
                  {job.requiredSkills?.slice(0, 4).map((s, j) => (
                    <span key={j} className="skill-tag">{s}</span>
                  ))}
                </div>
                <Link to={`/employer/applicants/${job._id}`} className="btn btn-sm btn-secondary" style={{ width: '100%' }}>
                  View Applicants →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
