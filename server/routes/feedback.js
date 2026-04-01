const express = require('express');
const { body } = require('express-validator');
const Feedback = require('../models/Feedback');
const { protect, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Simple sentiment analysis based on keywords
const analyzeSentiment = (text) => {
  const lower = text.toLowerCase();
  const positiveWords = ['great', 'excellent', 'amazing', 'good', 'wonderful', 'fantastic', 'happy', 'love', 'best', 'awesome', 'helpful', 'satisfied', 'professional', 'smooth', 'perfect', 'recommend', 'thank'];
  const negativeWords = ['bad', 'terrible', 'awful', 'poor', 'horrible', 'worst', 'hate', 'unhappy', 'disappointed', 'unprofessional', 'rude', 'slow', 'unfair', 'fraud', 'scam', 'complaint', 'issue', 'problem'];

  let positiveScore = 0;
  let negativeScore = 0;

  positiveWords.forEach(w => { if (lower.includes(w)) positiveScore++; });
  negativeWords.forEach(w => { if (lower.includes(w)) negativeScore++; });

  if (positiveScore > negativeScore) return 'positive';
  if (negativeScore > positiveScore) return 'negative';
  return 'neutral';
};

// POST /api/feedback - Submit feedback
router.post('/', protect, [
  body('text').trim().notEmpty().withMessage('Feedback text is required'),
  body('type').isIn(['employer_review', 'seeker_review', 'grievance']).withMessage('Invalid feedback type'),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  validate
], async (req, res) => {
  try {
    const { text, type, rating, to, job } = req.body;

    const sentiment = analyzeSentiment(text);

    const feedback = await Feedback.create({
      from: req.user._id,
      to: to || undefined,
      job: job || undefined,
      type,
      rating: rating || 3,
      text,
      sentiment
    });

    await feedback.populate([
      { path: 'from', select: 'name role' },
      { path: 'to', select: 'name role' },
      { path: 'job', select: 'title company' }
    ]);

    res.status(201).json({ feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/feedback/my - User's feedbacks
router.get('/my', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({
      $or: [{ from: req.user._id }, { to: req.user._id }]
    })
      .populate('from', 'name role')
      .populate('to', 'name role')
      .populate('job', 'title company')
      .sort({ createdAt: -1 });

    res.json({ feedbacks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/feedback/job/:jobId - Feedback for a job
router.get('/job/:jobId', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ job: req.params.jobId })
      .populate('from', 'name role')
      .sort({ createdAt: -1 });

    res.json({ feedbacks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/feedback/admin - All feedback with sentiment analytics (admin only)
router.get('/admin', protect, requireRole('admin'), async (req, res) => {
  try {
    const [feedbacks, sentimentStats, grievances] = await Promise.all([
      Feedback.find()
        .populate('from', 'name role')
        .populate('to', 'name role')
        .populate('job', 'title company')
        .sort({ createdAt: -1 })
        .limit(50),
      Feedback.aggregate([
        { $group: { _id: '$sentiment', count: { $sum: 1 } } }
      ]),
      Feedback.countDocuments({ type: 'grievance', isResolved: false })
    ]);

    res.json({ feedbacks, sentimentStats, unresolvedGrievances: grievances });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/feedback/:id/resolve - Resolve grievance (admin)
router.put('/:id/resolve', protect, requireRole('admin'), async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { isResolved: true },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
