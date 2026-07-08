const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');

/**
 * POST /api/contact
 * Accepts contact form submissions and saves to MongoDB
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ 
        error: 'All fields are required (name, email, phone, message)' 
      });
    }

    // Create and save the contact message
    const contactMessage = new ContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim()
    });

    await contactMessage.save();

    res.status(201).json({ 
      success: true, 
      message: 'Thank you! Your message has been received. We will contact you soon.' 
    });
  } catch (err) {
    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    console.error('Contact form error:', err);
    res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});

module.exports = router;
