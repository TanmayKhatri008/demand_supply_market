const Notification = require('../models/Notification');
const sendEmail = require('./sendEmail');
const User = require('../models/User');

const createNotification = async ({ userId, type, title, message, link = '' }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link
    });
    return notification;
  } catch (error) {
    console.error('Notification error:', error.message);
  }
};

const notifyAndEmail = async ({ userId, type, title, message, link = '', emailSubject, emailHtml }) => {
  // Create in-app notification
  await createNotification({ userId, type, title, message, link });

  // Send email if configured
  if (emailSubject && emailHtml) {
    try {
      const user = await User.findById(userId);
      if (user && user.email) {
        await sendEmail({
          to: user.email,
          subject: emailSubject,
          html: emailHtml
        });
      }
    } catch (error) {
      console.error('Email notification error:', error.message);
    }
  }
};

module.exports = { createNotification, notifyAndEmail };
