import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const res = await adminAPI.getAnalytics();
      setAnalytics(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading analytics...</p></div>;
  if (!analytics) return null;

  const { overview } = analytics;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard 🛡️</h1>
          <p className="page-subtitle">Platform overview and analytics</p>
        </div>

        {/* Overview Stats */}
        <div className="grid-3" style={{ marginBottom: 32 }}>
          {[
            { label: 'Job Seekers', value: overview.totalSeekers, color: 'blue', icon: '🎓' },
            { label: 'Employers', value: overview.totalEmployers, color: 'purple', icon: '🏢' },
            { label: 'Total Jobs', value: overview.totalJobs, color: 'orange', icon: '💼' },
            { label: 'Applications', value: overview.totalApplications, color: 'blue', icon: '📄' },
            { label: 'Placements', value: overview.totalPlacements, color: 'green', icon: '🎉' },
            { label: 'Pending Approvals', value: overview.pendingEmployers, color: 'orange', icon: '⏳' }
          ].map((stat, i) => (
            <div key={i} className={`stat-card ${stat.color} animate-in`} style={{ animationDelay: `${i * 0.08}s` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div className="stat-number" style={{ color: `var(--accent-${stat.color})` }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          {/* Top Skills Demanded */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📊 Top Skills Demanded</h3>
            {analytics.skillDemand?.map((item, i) => (
              <div key={i} className="flex-between" style={{ marginBottom: 10 }}>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  <span style={{ width: 24, fontSize: 12, color: 'var(--text-muted)' }}>#{i + 1}</span>
                  <span className="skill-tag">{item.skill}</span>
                </div>
                <div className="flex gap-sm" style={{ alignItems: 'center', flex: 1, marginLeft: 16 }}>
                  <div style={{ flex: 1, height: 6, background: 'var(--bg-input)', borderRadius: 3 }}>
                    <div style={{ 
                      height: '100%', borderRadius: 3,
                      width: `${(item.count / (analytics.skillDemand[0]?.count || 1)) * 100}%`,
                      background: 'var(--gradient-blue)'
                    }} />
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 20 }}>{item.count}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Top Skills Available */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>👥 Top Skills Available</h3>
            {analytics.skillSupply?.map((item, i) => (
              <div key={i} className="flex-between" style={{ marginBottom: 10 }}>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  <span style={{ width: 24, fontSize: 12, color: 'var(--text-muted)' }}>#{i + 1}</span>
                  <span className="skill-tag matched">{item.skill}</span>
                </div>
                <div className="flex gap-sm" style={{ alignItems: 'center', flex: 1, marginLeft: 16 }}>
                  <div style={{ flex: 1, height: 6, background: 'var(--bg-input)', borderRadius: 3 }}>
                    <div style={{
                      height: '100%', borderRadius: 3,
                      width: `${(item.count / (analytics.skillSupply[0]?.count || 1)) * 100}%`,
                      background: 'var(--gradient-green)'
                    }} />
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 20 }}>{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Application Status Distribution */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📈 Application Status Distribution</h3>
          <div className="grid-4">
            {analytics.statusDistribution?.map((item, i) => {
              const colors = { applied: 'var(--accent-blue)', shortlisted: 'var(--accent-orange)', placed: 'var(--accent-green)', rejected: 'var(--accent-red)' };
              const icons = { applied: '📤', shortlisted: '⭐', placed: '🎉', rejected: '❌' };
              return (
                <div key={i} style={{ textAlign: 'center', padding: 20, background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: 32 }}>{icons[item._id] || '📋'}</span>
                  <div style={{ fontSize: 28, fontWeight: 800, color: colors[item._id] || 'var(--text-primary)', marginTop: 8 }}>{item.count}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{item._id}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
