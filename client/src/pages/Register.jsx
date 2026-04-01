import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'seeker', company: '', skills: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      const data = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };
      if (formData.role === 'employer') data.company = formData.company;
      if (formData.role === 'seeker') data.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);

      const userData = await register(data);
      navigate(`/${userData.role}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', top: '5%', right: '10%', animation: 'float 9s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)', bottom: '15%', left: '10%', animation: 'float 7s ease-in-out infinite reverse' }} />
      </div>

      <div className="card-glass animate-in" style={{ width: '100%', maxWidth: 480, position: 'relative', zIndex: 1, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 12 }}>🚀</span>
          <h1 style={{ fontSize: 28, fontWeight: 800, background: 'var(--gradient-purple)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
            Create Account
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Join PlaceMe and start your journey</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Role selector */}
          <div className="form-group">
            <label className="form-label">I am a</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['seeker', 'employer'].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setFormData({ ...formData, role })}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 'var(--radius-md)',
                    border: `2px solid ${formData.role === role ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                    background: formData.role === role ? 'rgba(59,130,246,0.1)' : 'var(--bg-input)',
                    color: formData.role === role ? 'var(--accent-blue)' : 'var(--text-secondary)',
                    cursor: 'pointer', fontWeight: 600, fontSize: 14, fontFamily: 'Inter, sans-serif',
                    transition: 'var(--transition-fast)'
                  }}
                >
                  {role === 'seeker' ? '🎓 Job Seeker' : '🏢 Employer'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" required />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-input" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" required />
          </div>

          {formData.role === 'employer' && (
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input type="text" className="form-input" name="company" value={formData.company} onChange={handleChange} placeholder="Your company name" required />
            </div>
          )}

          {formData.role === 'seeker' && (
            <div className="form-group">
              <label className="form-label">Skills (comma-separated)</label>
              <input type="text" className="form-input" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. JavaScript, React, Python" />
            </div>
          )}

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" name="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input type="password" className="form-input" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm password" required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
