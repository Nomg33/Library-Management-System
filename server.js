
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const db = require('./database/db');
const authRoutes = require('./routes/auth');
const { requireAuth } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// ตรวจสอบ SESSION_SECRET
if (
    !process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 32
) {
    throw new Error(
        'SESSION_SECRET must be at least 32 characters'
    );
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

// Login rate limit
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

app.use('/api/auth/login', loginLimiter);

// Authentication routes
app.use('/api/auth', authRoutes);

// Static website
app.use(express.static(
    path.join(__dirname, 'public')
));

// Health check
app.get('/api/health', (req, res) => {

    const result = db.prepare(
        'SELECT 1 AS status'
    ).get();

    res.json({
        success: true,
        server: 'running',
        database: result.status === 1
            ? 'connected'
            : 'error'
    });

});

// Dashboard API
app.get('/api/dashboard', requireAuth, (req, res, next) => {

    try {

        // Total books
        const books = db.prepare(`
            SELECT COALESCE(
                SUM(total_copies), 0
            ) AS total
            FROM books
        `).get();

        // Total members
        const members = db.prepare(`
            SELECT COUNT(*) AS total
            FROM members
        `).get();

        // Borrowed books
        const borrowed = db.prepare(`
            SELECT COUNT(*) AS total
            FROM loans
            WHERE status = 'borrowed'
        `).get();

        // Overdue books
        const overdue = db.prepare(`
            SELECT COUNT(*) AS total
            FROM loans
            WHERE status = 'borrowed'
            AND due_date < date('now')
        `).get();

        res.json({
            success: true,
            totalBooks: books.total,
            totalMembers: members.total,
            borrowedBooks: borrowed.total,
            overdueBooks: overdue.total
        });

    } catch (error) {
        next(error);
    }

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
