import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { applicationsAPI } from '../../api/axios';

export default function Applicants() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    loadApplicants();
  }, [jobId]);

  const loadApplicants = async () => {
    try {
      const res = await applicationsAPI.getForJob(jobId);
      setApplications(res.data.applications);
      setJob(res.data.job);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (appId, status) => {
    setUpdating(appId);
    try {
      await applicationsAPI.updateStatus(appId, { status });
      setApplications(prev => prev.map(a => a._id === appId ? { ...a, status } : a));
    } catch (err) { console.error(err); }
    setUpdating(null);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading applicants...</p></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Applicants for "{job?.title}" 👥</h1>
          <p className="page-subtitle">{applications.length} applicants • {job?.company} • {job?.location}</p>
        </div>

        {applications.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">👥</div>
            <h3>No applicants yet</h3>
            <p>Share the job listing to get applications</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {applications.map((app, i) => (
              <div key={app._id} className="card animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div style={{ display: 'flex', gap: 20 }}>
                  {/* Match Score */}
                  <div className={`match-score ${app.matchScore >= 70 ? 'high' : app.matchScore >= 40 ? 'medium' : 'low'}`}>
                    {app.matchScore}%
                  </div>

                  {/* Applicant Info */}
                  <div style={{ flex: 1 }}>
                    <div className="flex-between" style={{ marginBottom: 8 }}>
                      <div>
                        <h3 style={{ fontSize: 17, fontWeight: 600 }}>{app.seeker?.name}</h3>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {app.seeker?.email} {app.seeker?.phone ? `• ${app.seeker.phone}` : ''} {app.seeker?.location ? `• 📍 ${app.seeker.location}` : ''}
                        </p>
                      </div>
                      <span className={`badge badge-${app.status}`}>{app.status}</span>
                    </div>

                    {app.seeker?.bio && (
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{app.seeker.bio}</p>
                    )}

                    {/* Skills */}
                    {app.seeker?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-sm" style={{ marginBottom: 12 }}>
                        {app.seeker.skills.map((s, j) => {
                          const isRequired = job?.requiredSkills?.some(rs => rs.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(rs.toLowerCase()));
                          return <span key={j} className={`skill-tag ${isRequired ? 'matched' : ''}`}>{s}</span>;
                        })}
                      </div>
                    )}

                    {/* Education */}
                    {app.seeker?.education?.length > 0 && (
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                        🎓 {app.seeker.education[0].degree} — {app.seeker.education[0].institution} ({app.seeker.education[0].year})
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex gap-sm" style={{ marginTop: 12 }}>
                      {app.status !== 'shortlisted' && app.status !== 'placed' && (
                        <button className="btn btn-sm btn-primary" onClick={() => updateStatus(app._id, 'shortlisted')} disabled={updating === app._id}>
                          ⭐ Shortlist
                        </button>
                      )}
                      {app.status !== 'placed' && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(app._id, 'placed')} disabled={updating === app._id}>
                          🎉 Mark Placed
                        </button>
                      )}
                      {app.status !== 'rejected' && app.status !== 'placed' && (
                        <button className="btn btn-sm btn-danger" onClick={() => updateStatus(app._id, 'rejected')} disabled={updating === app._id}>
                          ✕ Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
