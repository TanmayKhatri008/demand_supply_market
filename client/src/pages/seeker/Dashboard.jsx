import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { applicationsAPI, jobsAPI, aiAPI } from '../../api/axios';

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, applied: 0, shortlisted: 0, placed: 0, rejected: 0 });
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, jobsRes] = await Promise.all([
        applicationsAPI.getStats(),
        jobsAPI.getAll({ limit: 20 })
      ]);
      setStats(statsRes.data);

      // Get AI-matched jobs
      if (user.skills?.length > 0 && jobsRes.data.jobs.length > 0) {
        try {
          const matchRes = await aiAPI.matchJobs({
            seekerSkills: user.skills,
            jobs: jobsRes.data.jobs.map(j => ({
              id: j._id, title: j.title, requiredSkills: j.requiredSkills,
              company: j.company, location: j.location
            }))
          });
          setMatchedJobs(matchRes.data.slice(0, 6));
        } catch {
          // AI service might not be running, show jobs without match scores
          setMatchedJobs(jobsRes.data.jobs.slice(0, 6).map(j => ({
            jobId: j._id, title: j.title, company: j.company, location: j.location,
            matchScore: 0, matchedSkills: [], missingSkills: j.requiredSkills
          })));
        }
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading dashboard...</p></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Welcome back, {user.name}! 👋</h1>
          <p className="page-subtitle">Here's an overview of your placement journey</p>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Applications', value: stats.total, color: 'blue', icon: '📄' },
            { label: 'Shortlisted', value: stats.shortlisted, color: 'orange', icon: '⭐' },
            { label: 'Placed', value: stats.placed, color: 'green', icon: '🎉' },
            { label: 'Pending', value: stats.applied, color: 'purple', icon: '⏳' }
          ].map((stat, i) => (
            <div key={i} className={`stat-card ${stat.color} animate-in`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div className="stat-number" style={{ color: `var(--accent-${stat.color})` }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Skills */}
        {user.skills?.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="flex-between" style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Your Skills</h3>
              <Link to="/seeker/profile" className="btn btn-sm btn-secondary">Edit</Link>
            </div>
            <div className="flex flex-wrap gap-sm">
              {user.skills.map((skill, i) => (
                <span key={i} className="skill-tag matched">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Matched Jobs */}
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>🎯 Jobs Matched For You</h2>
          <Link to="/seeker/jobs" className="btn btn-sm btn-secondary">View All Jobs →</Link>
        </div>

        {matchedJobs.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">💼</div>
            <h3>No matched jobs yet</h3>
            <p>Add your skills in your profile to get job recommendations</p>
          </div>
        ) : (
          <div className="grid-2">
            {matchedJobs.map((job, i) => (
              <Link to={`/seeker/jobs`} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card animate-in" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="flex-between" style={{ marginBottom: 12 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{job.title}</h3>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{job.company} • {job.location}</p>
                    </div>
                    <div className={`match-score ${job.matchScore >= 70 ? 'high' : job.matchScore >= 40 ? 'medium' : 'low'}`}>
                      {Math.round(job.matchScore)}%
                    </div>
                  </div>
                  {job.matchedSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-sm" style={{ marginTop: 8 }}>
                      {job.matchedSkills.slice(0, 4).map((s, j) => (
                        <span key={j} className="skill-tag matched" style={{ fontSize: 11 }}>{s}</span>
                      ))}
                      {job.missingSkills?.slice(0, 2).map((s, j) => (
                        <span key={`m-${j}`} className="skill-tag missing" style={{ fontSize: 11 }}>{s}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Quick actions */}
        <div className="grid-3" style={{ marginTop: 32 }}>
          <Link to="/seeker/skill-gap" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <span style={{ fontSize: 36 }}>🎯</span>
              <h3 style={{ marginTop: 12, fontSize: 16 }}>Skill Gap Analysis</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Find missing skills & courses</p>
            </div>
          </Link>
          <Link to="/seeker/applications" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <span style={{ fontSize: 36 }}>📋</span>
              <h3 style={{ marginTop: 12, fontSize: 16 }}>Track Applications</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>View your application pipeline</p>
            </div>
          </Link>
          <Link to="/seeker/profile" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <span style={{ fontSize: 36 }}>👤</span>
              <h3 style={{ marginTop: 12, fontSize: 16 }}>Update Profile</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Add skills & experience</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
