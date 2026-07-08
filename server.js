/**
 * Mahale Contracters - Backend Server
 * 
 * Express.js server with MongoDB (Mongoose) for handling
 * contact form submissions and admin dashboard.
 * 
 * Author: Mahale Contracters
 * Contact: mahalesunil71@gmail.com | 9322404134
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ======================
// Security Middleware
// ======================

// Helmet for security headers (with relaxed CSP for admin page)
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for inline scripts in admin page
  crossOriginEmbedderPolicy: false
}));

// Rate limiting for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: 'Too many requests. Please try again later.' }
});

// Stricter rate limit for contact form (prevent spam)
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 submissions per hour per IP
  message: { error: 'Too many submissions. Please try again later.' }
});

// ======================
// CORS Configuration
// ======================
const allowedOrigins = [
  'https://nilesh10mahale.github.io',
  'http://localhost:3000',
  'http://localhost:5500',
  'http://127.0.0.1:5500'
];

// Add custom frontend URL if set
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in production for flexibility
    }
  },
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// ======================
// Body Parser
// ======================
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ======================
// Static Files (Admin Dashboard)
// ======================
app.use(express.static(path.join(__dirname, 'public')));

// ======================
// Routes
// ======================

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'running',
    service: 'Mahale Contracters Backend API',
    version: '1.0.0',
    endpoints: {
      contact: 'POST /api/contact',
      adminLogin: 'POST /api/admin/login',
      adminMessages: 'GET /api/admin/messages',
      adminDashboard: 'GET /admin'
    }
  });
});

// Admin dashboard page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API routes
app.use('/api/contact', contactLimiter, require('./routes/contact'));
app.use('/api/admin', apiLimiter, require('./routes/admin'));

// ======================
// 404 Handler
// ======================
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ======================
// Global Error Handler
// ======================
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ======================
// Database Connection & Server Start
// ======================
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('\u274c MONGODB_URI is not defined in environment variables');
  console.error('   Please set MONGODB_URI in your .env file or environment');
  process.exit(1);
}

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('\u2705 Connected to MongoDB Atlas');
    app.listen(PORT, () => {
      console.log(`\ud83d\ude80 Server running on port ${PORT}`);
      console.log(`\ud83d\udcca Admin Dashboard: http://localhost:${PORT}/admin`);
      console.log(`\ud83c\udf10 API Base: http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error('\u274c MongoDB connection error:', err.message);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  mongoose.connection.close();
  process.exit(0);
});

module.exports = app;
