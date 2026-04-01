import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';

export default function Analytics() {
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

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Build comparison data
  const allSkills = new Set([
    ...(analytics.skillDemand || []).map(s => s.skill),
    ...(analytics.skillSupply || []).map(s => s.skill)
  ]);
  const comparisonData = [...allSkills].map(skill => ({
    skill,
    demand: analytics.skillDemand?.find(s => s.skill === skill)?.count || 0,
    supply: analytics.skillSupply?.find(s => s.skill === skill)?.count || 0
  })).sort((a, b) => b.demand - a.demand).slice(0, 12);

  const maxValue = Math.max(...comparisonData.map(d => Math.max(d.demand, d.supply)), 1);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Analytics & Insights 📈</h1>
          <p className="page-subtitle">Deep dive into placement data and skill trends</p>
        </div>

        {/* Skill Demand vs Supply */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>📊 Skill Demand vs Available Supply</h3>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div className="flex gap-sm" style={{ alignItems: 'center' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--gradient-blue)' }} />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Demand (Jobs)</span>
            </div>
            <div className="flex gap-sm" style={{ alignItems: 'center' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--gradient-green)' }} />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Supply (Seekers)</span>
            </div>
          </div>
          {comparisonData.map((item, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div className="flex-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize', width: 120 }}>{item.skill}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>D:{item.demand} S:{item.supply}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ height: 10, borderRadius: 5, background: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 5, width: `${(item.demand / maxValue) * 100}%`, background: 'var(--gradient-blue)', transition: 'width 1s ease' }} />
                </div>
                <div style={{ height: 10, borderRadius: 5, background: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 5, width: `${(item.supply / maxValue) * 100}%`, background: 'var(--gradient-green)', transition: 'width 1s ease' }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid-2">
          {/* Placements Over Time */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>🎉 Placements Over Time</h3>
            {analytics.placementsOverTime?.length > 0 ? (
              analytics.placementsOverTime.map((item, i) => (
                <div key={i} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: 14 }}>{months[(item._id?.month || 1) - 1]} {item._id?.year}</span>
                  <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                    <div style={{ width: `${item.count * 30}px`, maxWidth: 200, height: 22, borderRadius: 11, background: 'var(--gradient-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                      {item.count}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No placement data yet</p>
            )}
          </div>

          {/* Status Distribution */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📋 Application Distribution</h3>
            {analytics.statusDistribution?.map((item, i) => {
              const total = analytics.statusDistribution.reduce((s, x) => s + x.count, 0);
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const colors = { applied: 'var(--accent-blue)', shortlisted: 'var(--accent-orange)', placed: 'var(--accent-green)', rejected: 'var(--accent-red)' };
              return (
                <div key={i} style={{ marginBottom: 16 }}>
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, textTransform: 'capitalize' }}>{item._id}</span>
                    <span style={{ fontSize: 13, color: colors[item._id] }}>{item.count} ({pct}%)</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: colors[item._id] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
