import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/axios';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: user?.skills?.join(', ') || '',
    company: user?.company || '',
    companyDescription: user?.companyDescription || '',
    website: user?.website || ''
  });
  const [education, setEducation] = useState(user?.education || []);
  const [experience, setExperience] = useState(user?.experience || []);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addEducation = () => {
    setEducation([...education, { degree: '', institution: '', year: '', grade: '' }]);
  };

  const updateEducation = (index, field, value) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };

  const removeEducation = (index) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const addExperience = () => {
    setExperience([...experience, { title: '', company: '', duration: '', description: '' }]);
  };

  const updateExperience = (index, field, value) => {
    const updated = [...experience];
    updated[index][field] = value;
    setExperience(updated);
  };

  const removeExperience = (index) => {
    setExperience(experience.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name: formData.name,
        phone: formData.phone,
        location: formData.location,
        bio: formData.bio,
        education,
        experience
      };

      if (user.role === 'seeker') {
        data.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (user.role === 'employer') {
        data.company = formData.company;
        data.companyDescription = formData.companyDescription;
        data.website = formData.website;
      }

      const res = await authAPI.updateProfile(data);
      updateUser(res.data.user);
      setMessage('Profile updated successfully! ✅');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update profile');
    }
    setSaving(false);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h1 className="page-title">Edit Profile 👤</h1>
          <p className="page-subtitle">Keep your profile updated for better job matches</p>
        </div>

        {message && <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Basic Information</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" name="name" value={formData.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" name="phone" value={formData.phone} onChange={handleChange} placeholder="Your phone number" />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" name="location" value={formData.location} onChange={handleChange} placeholder="City, State" />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" name="bio" value={formData.bio} onChange={handleChange} placeholder="Tell us about yourself..." rows={3} />
            </div>
          </div>

          {/* Skills - Seeker only */}
          {user?.role === 'seeker' && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>🛠️ Skills</h3>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input className="form-input" name="skills" value={formData.skills} onChange={handleChange} placeholder="JavaScript, React, Python, Machine Learning..." />
              </div>
              {formData.skills && (
                <div className="flex flex-wrap gap-sm" style={{ marginTop: 8 }}>
                  {formData.skills.split(',').filter(s => s.trim()).map((s, i) => (
                    <span key={i} className="skill-tag">{s.trim()}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Company - Employer only */}
          {user?.role === 'employer' && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>🏢 Company Details</h3>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input className="form-input" name="company" value={formData.company} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Company Description</label>
                <textarea className="form-textarea" name="companyDescription" value={formData.companyDescription} onChange={handleChange} rows={3} />
              </div>
              <div className="form-group">
                <label className="form-label">Website</label>
                <input className="form-input" name="website" value={formData.website} onChange={handleChange} placeholder="https://..." />
              </div>
            </div>
          )}

          {/* Education - Seeker */}
          {user?.role === 'seeker' && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="flex-between" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>🎓 Education</h3>
                <button type="button" onClick={addEducation} className="btn btn-sm btn-secondary">+ Add</button>
              </div>
              {education.map((edu, i) => (
                <div key={i} style={{ padding: 16, background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', marginBottom: 12 }}>
                  <div className="grid-2">
                    <input className="form-input" placeholder="Degree" value={edu.degree} onChange={(e) => updateEducation(i, 'degree', e.target.value)} />
                    <input className="form-input" placeholder="Institution" value={edu.institution} onChange={(e) => updateEducation(i, 'institution', e.target.value)} />
                  </div>
                  <div className="grid-2" style={{ marginTop: 8 }}>
                    <input className="form-input" placeholder="Year" value={edu.year} onChange={(e) => updateEducation(i, 'year', e.target.value)} />
                    <div className="flex gap-sm">
                      <input className="form-input" placeholder="Grade/CGPA" value={edu.grade} onChange={(e) => updateEducation(i, 'grade', e.target.value)} />
                      <button type="button" onClick={() => removeEducation(i)} className="btn btn-sm btn-danger">✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Experience - Seeker */}
          {user?.role === 'seeker' && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="flex-between" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>💼 Experience</h3>
                <button type="button" onClick={addExperience} className="btn btn-sm btn-secondary">+ Add</button>
              </div>
              {experience.map((exp, i) => (
                <div key={i} style={{ padding: 16, background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', marginBottom: 12 }}>
                  <div className="grid-2">
                    <input className="form-input" placeholder="Job Title" value={exp.title} onChange={(e) => updateExperience(i, 'title', e.target.value)} />
                    <input className="form-input" placeholder="Company" value={exp.company} onChange={(e) => updateExperience(i, 'company', e.target.value)} />
                  </div>
                  <div className="grid-2" style={{ marginTop: 8 }}>
                    <input className="form-input" placeholder="Duration" value={exp.duration} onChange={(e) => updateExperience(i, 'duration', e.target.value)} />
                    <div className="flex gap-sm">
                      <input className="form-input" placeholder="Description" value={exp.description} onChange={(e) => updateExperience(i, 'description', e.target.value)} />
                      <button type="button" onClick={() => removeExperience(i)} className="btn btn-sm btn-danger">✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
