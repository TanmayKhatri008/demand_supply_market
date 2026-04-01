import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';

export default function Employers() {
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [updating, setUpdating] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadEmployers();
  }, [filter]);

  const loadEmployers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getEmployers(filter);
      setEmployers(res.data.employers);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    setUpdating(id);
    try {
      await adminAPI.approveEmployer(id);
      setEmployers(prev => prev.filter(e => e._id !== id));
      setMessage('Employer approved! ✅');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { console.error(err); }
    setUpdating(null);
  };

  const handleReject = async (id) => {
    setUpdating(id);
    try {
      await adminAPI.rejectEmployer(id);
      setEmployers(prev => prev.filter(e => e._id !== id));
      setMessage('Employer rejected');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { console.error(err); }
    setUpdating(null);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Manage Employers 🏢</h1>
          <p className="page-subtitle">Approve or reject employer registrations</p>
        </div>

        {message && <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-info'}`}>{message}</div>}

        <div className="tabs">
          {['pending', 'approved', 'all'].map(f => (
            <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : employers.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">🏢</div>
            <h3>No {filter} employers</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {employers.map((emp, i) => (
              <div key={emp._id} className="card animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex-between">
                  <div>
                    <div className="flex gap-sm" style={{ alignItems: 'center', marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{emp.name}</h3>
                      <span className={`badge ${emp.isApproved ? 'badge-placed' : 'badge-shortlisted'}`}>
                        {emp.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                      🏢 {emp.company || 'N/A'} &nbsp;•&nbsp; ✉️ {emp.email}
                      {emp.location && ` •  📍 ${emp.location}`}
                    </p>
                    {emp.companyDescription && (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{emp.companyDescription}</p>
                    )}
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      Registered: {new Date(emp.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {!emp.isApproved && (
                    <div className="flex gap-sm">
                      <button className="btn btn-sm btn-success" onClick={() => handleApprove(emp._id)} disabled={updating === emp._id}>
                        ✅ Approve
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleReject(emp._id)} disabled={updating === emp._id}>
                        ❌ Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
