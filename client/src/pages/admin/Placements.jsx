import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';

export default function Placements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlacements();
  }, []);

  const loadPlacements = async () => {
    try {
      const res = await adminAPI.getPlacements();
      setPlacements(res.data.placements);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'N/A';
    const fmt = (n) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`;
    if (salary.min && salary.max) return `${fmt(salary.min)} - ${fmt(salary.max)}`;
    return fmt(salary.min || salary.max);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">All Placements 🎓</h1>
          <p className="page-subtitle">{placements.length} successful placements across the platform</p>
        </div>

        {placements.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">🎓</div>
            <h3>No placements yet</h3>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Salary</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {placements.map((p, i) => (
                  <tr key={p._id} className="animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                    <td style={{ fontWeight: 600 }}>
                      <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                        🎉 {p.seeker?.name}
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{p.seeker?.email}</td>
                    <td>{p.job?.title}</td>
                    <td>🏢 {p.job?.company}</td>
                    <td>📍 {p.job?.location}</td>
                    <td className="salary">{formatSalary(p.job?.salary)}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {new Date(p.updatedAt).toLocaleDateString()}
                    </td>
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
