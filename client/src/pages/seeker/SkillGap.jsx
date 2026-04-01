import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI, aiAPI } from '../../api/axios';

export default function SkillGap() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [gapResult, setGapResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const res = await jobsAPI.getAll({ limit: 50 });
      setJobs(res.data.jobs);
    } catch (err) { console.error(err); }
    finally { setJobsLoading(false); }
  };

  const analyzeGap = async (job) => {
    setSelectedJob(job);
    setLoading(true);
    try {
      const res = await aiAPI.analyzeGap({
        seekerSkills: user.skills || [],
        jobRequiredSkills: job.requiredSkills,
        jobTitle: job.title
      });
      setGapResult(res.data);
    } catch (err) {
      // Fallback if AI service not running
      const seekerLower = (user.skills || []).map(s => s.toLowerCase());
      const matched = job.requiredSkills.filter(s => seekerLower.some(sk => sk.includes(s.toLowerCase()) || s.toLowerCase().includes(sk)));
      const missing = job.requiredSkills.filter(s => !matched.includes(s));
      setGapResult({
        matchedSkills: matched,
        missingSkills: missing,
        matchPercentage: job.requiredSkills.length ? Math.round((matched.length / job.requiredSkills.length) * 100) : 0,
        recommendations: {}
      });
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Skill Gap Analysis 🎯</h1>
          <p className="page-subtitle">Compare your skills against job requirements and find courses to bridge the gap</p>
        </div>

        {/* User Skills */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Your Current Skills</h3>
          {user.skills?.length > 0 ? (
            <div className="flex flex-wrap gap-sm">
              {user.skills.map((s, i) => <span key={i} className="skill-tag matched">{s}</span>)}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No skills added yet. Update your profile to add skills.</p>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
          {/* Job List */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Select a Job to Analyze</h3>
            {jobsLoading ? (
              <div className="loading-page" style={{ minHeight: 200 }}><div className="spinner" /></div>
            ) : (
              <div style={{ maxHeight: 600, overflowY: 'auto', paddingRight: 8 }}>
                {jobs.map(job => (
                  <div
                    key={job._id}
                    className="card"
                    onClick={() => analyzeGap(job)}
                    style={{
                      marginBottom: 10,
                      cursor: 'pointer',
                      borderColor: selectedJob?._id === job._id ? 'var(--accent-blue)' : 'var(--border-color)',
                      background: selectedJob?._id === job._id ? 'rgba(59,130,246,0.08)' : 'var(--bg-card)',
                      padding: 16
                    }}
                  >
                    <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{job.title}</h4>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{job.company} • {job.location}</p>
                    <div className="flex flex-wrap gap-sm" style={{ marginTop: 8 }}>
                      {job.requiredSkills?.slice(0, 4).map((s, i) => (
                        <span key={i} className="skill-tag" style={{ fontSize: 10, padding: '2px 8px' }}>{s}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gap Analysis Result */}
          <div>
            {loading ? (
              <div className="loading-page" style={{ minHeight: 300 }}><div className="spinner" /><p>Analyzing skill gap...</p></div>
            ) : !gapResult ? (
              <div className="card empty-state" style={{ minHeight: 300 }}>
                <div className="icon">🎯</div>
                <h3>Select a job to analyze</h3>
                <p>Click on any job to see your skill gap and get course recommendations</p>
              </div>
            ) : (
              <div className="animate-in">
                {/* Match Progress */}
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="flex-between" style={{ marginBottom: 16 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700 }}>{selectedJob?.title}</h3>
                    <span className={`match-score ${gapResult.matchPercentage >= 70 ? 'high' : gapResult.matchPercentage >= 40 ? 'medium' : 'low'}`}>
                      {Math.round(gapResult.matchPercentage)}%
                    </span>
                  </div>
                  <div className="progress-bar" style={{ marginBottom: 8 }}>
                    <div className="progress-fill" style={{
                      width: `${gapResult.matchPercentage}%`,
                      background: gapResult.matchPercentage >= 70 ? 'var(--gradient-green)' : gapResult.matchPercentage >= 40 ? 'var(--gradient-orange)' : 'var(--gradient-orange)'
                    }} />
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {gapResult.matchedSkills.length} of {gapResult.matchedSkills.length + gapResult.missingSkills.length} skills matched
                  </p>
                </div>

                {/* Skills Breakdown */}
                <div className="grid-2" style={{ marginBottom: 16 }}>
                  <div className="card">
                    <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-green)', marginBottom: 12 }}>✅ Matched Skills</h4>
                    <div className="flex flex-wrap gap-sm">
                      {gapResult.matchedSkills.map((s, i) => <span key={i} className="skill-tag matched">{s}</span>)}
                      {gapResult.matchedSkills.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>None</p>}
                    </div>
                  </div>
                  <div className="card">
                    <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-red)', marginBottom: 12 }}>❌ Missing Skills</h4>
                    <div className="flex flex-wrap gap-sm">
                      {gapResult.missingSkills.map((s, i) => <span key={i} className="skill-tag missing">{s}</span>)}
                      {gapResult.missingSkills.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>None — Perfect match!</p>}
                    </div>
                  </div>
                </div>

                {/* Course Recommendations */}
                {Object.keys(gapResult.recommendations || {}).length > 0 && (
                  <div className="card">
                    <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📚 Recommended Courses</h4>
                    {Object.entries(gapResult.recommendations).map(([skill, courses]) => (
                      <div key={skill} style={{ marginBottom: 20 }}>
                        <h5 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-orange)', marginBottom: 8 }}>
                          For: {skill}
                        </h5>
                        {(courses || []).map((course, i) => (
                          <a key={i} href={course.url} target="_blank" rel="noopener noreferrer" style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-input)', marginBottom: 6,
                            textDecoration: 'none', color: 'var(--text-primary)',
                            transition: 'var(--transition-fast)'
                          }}>
                            <div>
                              <span style={{ fontWeight: 500, fontSize: 13 }}>{course.name}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>{course.platform}</span>
                            </div>
                            <span className="badge" style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--accent-purple)', fontSize: 10 }}>
                              {course.level}
                            </span>
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
