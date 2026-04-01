import { useState, useEffect } from 'react';
import { applicationsAPI } from '../../api/axios';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('kanban');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const res = await applicationsAPI.getMy();
      setApplications(res.data.applications);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return '';
    const fmt = (n) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`;
    return `${fmt(salary.min)} - ${fmt(salary.max)}`;
  };

  const statuses = ['applied', 'shortlisted', 'placed', 'rejected'];
  const statusColors = { applied: 'var(--accent-blue)', shortlisted: 'var(--accent-orange)', placed: 'var(--accent-green)', rejected: 'var(--accent-red)' };
  const statusIcons = { applied: '📤', shortlisted: '⭐', placed: '🎉', rejected: '❌' };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading applications...</p></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">My Applications 📋</h1>
            <p className="page-subtitle">{applications.length} total applications</p>
          </div>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab ${view === 'kanban' ? 'active' : ''}`} onClick={() => setView('kanban')}>Kanban</button>
            <button className={`tab ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>List</button>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">📋</div>
            <h3>No applications yet</h3>
            <p>Browse jobs and start applying!</p>
          </div>
        ) : view === 'kanban' ? (
          <div className="kanban">
            {statuses.map(status => {
              const items = applications.filter(a => a.status === status);
              return (
                <div key={status} className="kanban-column">
                  <div className="kanban-header" style={{ borderColor: statusColors[status], color: statusColors[status] }}>
                    <span>{statusIcons[status]} {status.charAt(0).toUpperCase() + status.slice(1)}</span>
                    <span className="kanban-count">{items.length}</span>
                  </div>
                  {items.map(app => (
                    <div key={app._id} className="kanban-card">
                      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{app.job?.title}</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                        {app.job?.company} • {app.job?.location}
                      </p>
                      <div className="flex-between">
                        <div className={`match-score ${app.matchScore >= 70 ? 'high' : app.matchScore >= 40 ? 'medium' : 'low'}`} style={{ width: 36, height: 36, fontSize: 11 }}>
                          {app.matchScore}%
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, paddingTop: 20 }}>No applications</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Match</th>
                  <th>Status</th>
                  <th>Applied</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app._id}>
                    <td style={{ fontWeight: 600 }}>{app.job?.title}</td>
                    <td>{app.job?.company}</td>
                    <td>{app.job?.location}</td>
                    <td>
                      <div className={`match-score ${app.matchScore >= 70 ? 'high' : app.matchScore >= 40 ? 'medium' : 'low'}`} style={{ width: 40, height: 40, fontSize: 12 }}>
                        {app.matchScore}%
                      </div>
                    </td>
                    <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
