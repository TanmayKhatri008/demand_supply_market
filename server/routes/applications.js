const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, requireRole } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// POST /api/applications - Seeker applies to job
router.post('/', protect, requireRole('seeker'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ message: 'This job is no longer accepting applications' });

    // Check if already applied
    const existing = await Application.findOne({ job: jobId, seeker: req.user._id });
    if (existing) return res.status(400).json({ message: 'You have already applied to this job' });

    // Calculate a basic match score based on skill overlap
    const seekerSkills = (req.user.skills || []).map(s => s.toLowerCase());
    const jobSkills = (job.requiredSkills || []).map(s => s.toLowerCase());
    const matchedSkills = seekerSkills.filter(s => jobSkills.some(js => js.includes(s) || s.includes(js)));
    const matchScore = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;

    const application = await Application.create({
      job: jobId,
      seeker: req.user._id,
      coverLetter: coverLetter || '',
      matchScore,
      statusHistory: [{ status: 'applied', note: 'Application submitted' }]
    });

    // Update applicant count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

    // Notify employer
    await createNotification({
      userId: job.employer,
      type: 'new_applicant',
      title: 'New Application',
      message: `${req.user.name} applied to "${job.title}" with ${matchScore}% skill match`,
      link: `/employer/applicants/${jobId}`
    });

    await application.populate([
      { path: 'job', select: 'title company location' },
      { path: 'seeker', select: 'name email skills' }
    ]);

    res.status(201).json({ application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/my - Seeker's applications
router.get('/my', protect, requireRole('seeker'), async (req, res) => {
  try {
    const applications = await Application.find({ seeker: req.user._id })
      .populate('job', 'title company location salary type requiredSkills')
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/job/:jobId - Employer views applicants
router.get('/job/:jobId', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (req.user.role === 'employer' && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('seeker', 'name email skills experience education phone location bio')
      .sort({ matchScore: -1 });

    res.json({ applications, job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/applications/:id/status - Employer updates application status
router.put('/:id/status', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const { status, note } = req.body;

    if (!['applied', 'shortlisted', 'placed', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (req.user.role === 'employer' && application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    application.statusHistory.push({
      status,
      changedAt: new Date(),
      note: note || `Status changed to ${status}`
    });

    await application.save();

    // Notify seeker
    const statusMessages = {
      shortlisted: `Congratulations! You've been shortlisted for "${application.job.title}"`,
      placed: `🎉 You've been placed at "${application.job.company}" for "${application.job.title}"!`,
      rejected: `Your application for "${application.job.title}" was not selected. Keep trying!`
    };

    if (statusMessages[status]) {
      await createNotification({
        userId: application.seeker,
        type: 'application_update',
        title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: statusMessages[status],
        link: '/seeker/applications'
      });
    }

    await application.populate([
      { path: 'job', select: 'title company location' },
      { path: 'seeker', select: 'name email skills' }
    ]);

    res.json({ application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/stats - Get placement stats
router.get('/stats/overview', protect, async (req, res) => {
  try {
    const query = req.user.role === 'seeker' ? { seeker: req.user._id } : {};

    const [total, applied, shortlisted, placed, rejected] = await Promise.all([
      Application.countDocuments(query),
      Application.countDocuments({ ...query, status: 'applied' }),
      Application.countDocuments({ ...query, status: 'shortlisted' }),
      Application.countDocuments({ ...query, status: 'placed' }),
      Application.countDocuments({ ...query, status: 'rejected' })
    ]);

    res.json({ total, applied, shortlisted, placed, rejected });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
