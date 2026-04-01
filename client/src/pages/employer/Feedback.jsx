import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { feedbackAPI } from '../../api/axios';

export default function EmployerFeedback() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ text: '', type: 'seeker_review', rating: 4 });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      const res = await feedbackAPI.getMy();
      setFeedbacks(res.data.feedbacks);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feedbackAPI.submit(formData);
      setMessage('Feedback submitted! ✅');
      setShowForm(false);
      setFormData({ text: '', type: 'seeker_review', rating: 4 });
      loadFeedback();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit');
    }
    setSubmitting(false);
  };

  const sentimentColor = { positive: 'var(--accent-green)', neutral: 'var(--accent-orange)', negative: 'var(--accent-red)' };
  const sentimentIcon = { positive: '😊', neutral: '😐', negative: '😞' };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">Feedback & Grievance 💬</h1>
            <p className="page-subtitle">Submit and view feedback</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'Cancel' : '➕ New Feedback'}
          </button>
        </div>

        {message && <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

        {showForm && (
          <div className="card animate-in" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Submit Feedback</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                    <option value="seeker_review">Review a Seeker</option>
                    <option value="grievance">File a Grievance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <div className="flex gap-sm">
                    {[1, 2, 3, 4, 5].map(r => (
                      <button key={r} type="button" onClick={() => setFormData({ ...formData, rating: r })}
                        style={{ fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', opacity: r <= formData.rating ? 1 : 0.3 }}>
                        ⭐
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Feedback</label>
                <textarea className="form-textarea" value={formData.text} onChange={e => setFormData({ ...formData, text: e.target.value })} placeholder="Write your feedback..." required rows={4} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          </div>
        )}

        {feedbacks.length === 0 ? (
          <div className="card empty-state">
            <div className="icon">💬</div>
            <h3>No feedback yet</h3>
          </div>
        ) : (
          feedbacks.map((fb, i) => (
            <div key={fb._id} className="card animate-in" style={{ marginBottom: 12, animationDelay: `${i * 0.05}s` }}>
              <div className="flex-between" style={{ marginBottom: 8 }}>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  <span className="badge" style={{ background: fb.type === 'grievance' ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)', color: fb.type === 'grievance' ? 'var(--accent-red)' : 'var(--accent-blue)' }}>
                    {fb.type === 'grievance' ? '⚠️ Grievance' : '📝 Review'}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>by {fb.from?.name}</span>
                </div>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  {fb.sentiment && fb.sentiment !== 'unknown' && (
                    <span style={{ color: sentimentColor[fb.sentiment] }}>
                      {sentimentIcon[fb.sentiment]} {fb.sentiment}
                    </span>
                  )}
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {'⭐'.repeat(fb.rating)}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.6 }}>{fb.text}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                {new Date(fb.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
