
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const db = require('./database/db');
const authRoutes = require('./routes/auth');

const app = express();

const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters');
}

// Security
app.use(helmet({
    contentSecurityPolicy: false
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// Session
app.use(session({
    name: 'library.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
    }
}));

// Limit login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Try again later.'
    }
});

// Login API
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);

// Static website
app.use(express.static(
    path.join(__dirname, 'public')
));

// Health check
app.get('/api/health', (req, res) => {
    const result = db.prepare('SELECT 1 AS status').get();

    res.json({
        success: true,
        server: 'running',
        database: result.status === 1 ? 'connected' : 'error'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('================================');
    console.log('LIBRARY MANAGEMENT SYSTEM');
    console.log(`Server: http://localhost:${PORT}`);
    console.log('Database: Connected');
    console.log('================================');
});
