const express = require('express');
const { body, query } = require('express-validator');
const Job = require('../models/Job');
const { protect, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// GET /api/jobs - List jobs with filters
router.get('/', async (req, res) => {
  try {
    const { search, skills, location, type, salaryMin, salaryMax, experience, page = 1, limit = 12 } = req.query;

    const filter = { isActive: true };

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Skills filter
    if (skills) {
      const skillArr = skills.split(',').map(s => s.trim());
      filter.requiredSkills = { $in: skillArr.map(s => new RegExp(s, 'i')) };
    }

    // Location filter
    if (location) {
      filter.location = new RegExp(location, 'i');
    }

    // Type filter
    if (type) {
      filter.type = type;
    }

    // Experience filter
    if (experience) {
      filter.experience = new RegExp(experience, 'i');
    }

    // Salary range filter
    if (salaryMin) filter['salary.min'] = { $gte: Number(salaryMin) };
    if (salaryMax) filter['salary.max'] = { $lte: Number(salaryMax) };

    const skip = (Number(page) - 1) * Number(limit);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('employer', 'name company avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(filter)
    ]);

    res.json({
      jobs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/jobs/:id - Single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name company avatar companyDescription website');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/jobs - Employer creates job
router.post('/', protect, requireRole('employer'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('requiredSkills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  validate
], async (req, res) => {
  try {
    // Check if employer is approved
    if (!req.user.isApproved) {
      return res.status(403).json({ message: 'Your employer account is pending approval' });
    }

    const jobData = {
      ...req.body,
      employer: req.user._id,
      company: req.user.company || req.body.company
    };

    const job = await Job.create(jobData);
    await job.populate('employer', 'name company avatar');

    res.status(201).json({ job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/jobs/:id - Employer edits job
router.put('/:id', protect, requireRole('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this job' });
    }

    const allowedFields = ['title', 'description', 'requiredSkills', 'location', 'salary', 'type', 'experience', 'deadline', 'isActive'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    await job.save();
    await job.populate('employer', 'name company avatar');

    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/jobs/:id - Employer deletes job
router.delete('/:id', protect, requireRole('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (req.user.role === 'employer' && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
