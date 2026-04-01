import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI } from '../../api/axios';

export default function PostJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '', description: '', location: '', type: 'full-time',
    experience: 'Fresher', requiredSkills: '',
    salaryMin: '', salaryMax: '', deadline: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        type: formData.type,
        experience: formData.experience,
        requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        company: user.company
      };
      if (formData.salaryMin || formData.salaryMax) {
        data.salary = {
          min: Number(formData.salaryMin) || 0,
          max: Number(formData.salaryMax) || 0,
          currency: 'INR'
        };
      }
      if (formData.deadline) data.deadline = formData.deadline;

      await jobsAPI.create(data);
      navigate('/employer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job');
    }
    setSaving(false);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 750 }}>
        <div className="page-header">
          <h1 className="page-title">Post New Job ✨</h1>
          <p className="page-subtitle">Fill in the details to create a new job posting</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Job Details</h3>

            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input className="form-input" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Full Stack Developer" required />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="form-textarea" name="description" value={formData.description} onChange={handleChange} placeholder="Describe the role, responsibilities, and requirements..." rows={5} required />
            </div>

            <div className="form-group">
              <label className="form-label">Required Skills * (comma-separated)</label>
              <input className="form-input" name="requiredSkills" value={formData.requiredSkills} onChange={handleChange} placeholder="JavaScript, React, Node.js, MongoDB" required />
            </div>
            {formData.requiredSkills && (
              <div className="flex flex-wrap gap-sm" style={{ marginTop: -12, marginBottom: 16 }}>
                {formData.requiredSkills.split(',').filter(s => s.trim()).map((s, i) => (
                  <span key={i} className="skill-tag">{s.trim()}</span>
                ))}
              </div>
            )}

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input className="form-input" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. Mumbai, Bangalore" required />
              </div>
              <div className="form-group">
                <label className="form-label">Job Type</label>
                <select className="form-select" name="type" value={formData.type} onChange={handleChange}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Experience</label>
                <select className="form-select" name="experience" value={formData.experience} onChange={handleChange}>
                  <option value="Fresher">Fresher</option>
                  <option value="0-1 years">0-1 years</option>
                  <option value="1-3 years">1-3 years</option>
                  <option value="3-5 years">3-5 years</option>
                  <option value="5+ years">5+ years</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Application Deadline</label>
                <input className="form-input" type="date" name="deadline" value={formData.deadline} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>💰 Salary Range (Annual, INR)</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Minimum</label>
                <input className="form-input" type="number" name="salaryMin" value={formData.salaryMin} onChange={handleChange} placeholder="e.g. 600000" />
              </div>
              <div className="form-group">
                <label className="form-label">Maximum</label>
                <input className="form-input" type="number" name="salaryMax" value={formData.salaryMax} onChange={handleChange} placeholder="e.g. 1200000" />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Posting...' : '🚀 Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
}
