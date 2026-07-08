const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const authenticateToken = require('../middleware/auth');
const ContactMessage = require('../models/ContactMessage');

/**
 * POST /api/admin/login
 * Admin login - validates credentials and returns JWT token
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Check against environment credentials
    const validUsername = process.env.ADMIN_USERNAME || 'admin';
    const validPassword = process.env.ADMIN_PASSWORD || 'mahale@2024';

    if (username !== validUsername || password !== validPassword) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Generate JWT token (expires in 24 hours)
    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      success: true, 
      token,
      message: 'Login successful' 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

/**
 * GET /api/admin/messages
 * Returns all contact messages (protected route - requires JWT)
 */
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 }) // Newest first
      .lean();

    res.json({ 
      success: true, 
      count: messages.length,
      messages 
    });
  } catch (err) {
    console.error('Fetch messages error:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

/**
 * DELETE /api/admin/messages/:id
 * Delete a specific message (protected route)
 */
router.delete('/messages/:id', authenticateToken, async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (err) {
    console.error('Delete message error:', err);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

module.exports = router;
