const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Feedback = require('../models/Feedback');
const { protect, requireRole } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// All routes require admin
router.use(protect, requireRole('admin'));

// GET /api/admin/employers - List employers (pending/all)
router.get('/employers', async (req, res) => {
  try {
    const { status } = req.query; // pending, approved, all
    const filter = { role: 'employer' };
    if (status === 'pending') filter.isApproved = false;
    else if (status === 'approved') filter.isApproved = true;

    const employers = await User.find(filter).sort({ createdAt: -1 });
    res.json({ employers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/admin/employers/:id/approve
router.put('/employers/:id/approve', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'employer') {
      return res.status(404).json({ message: 'Employer not found' });
    }

    user.isApproved = true;
    await user.save();

    await createNotification({
      userId: user._id,
      type: 'employer_approved',
      title: 'Account Approved!',
      message: 'Your employer account has been approved. You can now post jobs!',
      link: '/employer/post-job'
    });

    res.json({ message: 'Employer approved', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/admin/employers/:id/reject
router.put('/employers/:id/reject', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'employer') {
      return res.status(404).json({ message: 'Employer not found' });
    }

    await createNotification({
      userId: user._id,
      type: 'employer_rejected',
      title: 'Account Rejected',
      message: 'Your employer account has been rejected. Please contact support for more info.',
      link: ''
    });

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'Employer rejected and removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/analytics - Platform analytics
router.get('/analytics', async (req, res) => {
  try {
    const [
      totalSeekers,
      totalEmployers,
      totalJobs,
      totalApplications,
      totalPlacements,
      pendingEmployers
    ] = await Promise.all([
      User.countDocuments({ role: 'seeker' }),
      User.countDocuments({ role: 'employer' }),
      Job.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'placed' }),
      User.countDocuments({ role: 'employer', isApproved: false })
    ]);

    // Top demanded skills
    const skillDemand = await Job.aggregate([
      { $unwind: '$requiredSkills' },
      { $group: { _id: { $toLower: '$requiredSkills' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { skill: '$_id', count: 1, _id: 0 } }
    ]);

    // Top available skills
    const skillSupply = await User.aggregate([
      { $match: { role: 'seeker' } },
      { $unwind: '$skills' },
      { $group: { _id: { $toLower: '$skills' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { skill: '$_id', count: 1, _id: 0 } }
    ]);

    // Placements over time (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const placementsOverTime = await Application.aggregate([
      { $match: { status: 'placed', updatedAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { month: { $month: '$updatedAt' }, year: { $year: '$updatedAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Application status distribution
    const statusDistribution = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      overview: {
        totalSeekers,
        totalEmployers,
        totalJobs,
        totalApplications,
        totalPlacements,
        pendingEmployers
      },
      skillDemand,
      skillSupply,
      placementsOverTime,
      statusDistribution
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/placements - All placements
router.get('/placements', async (req, res) => {
  try {
    const placements = await Application.find({ status: 'placed' })
      .populate('seeker', 'name email skills')
      .populate('job', 'title company location salary')
      .sort({ updatedAt: -1 });

    res.json({ placements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
