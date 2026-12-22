
const express = require('express');
const bcrypt = require('bcryptjs');

const db = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// LOGIN
router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอก Username และ Password'
            });
        }

        const user = db.prepare(`
            SELECT id, username, password_hash,
                   full_name, role, is_active
            FROM users
            WHERE username = ?
        `).get(username.trim());

        if (!user || user.is_active !== 1) {
            return res.status(401).json({
                success: false,
                message: 'Username หรือ Password ไม่ถูกต้อง'
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Username หรือ Password ไม่ถูกต้อง'
            });
        }

        // สร้าง Session ใหม่หลัง Login
        await new Promise((resolve, reject) => {
            req.session.regenerate(err => {
                if (err) reject(err);
                else resolve();
            });
        });

        req.session.user = {
            id: user.id,
            username: user.username,
            full_name: user.full_name,
            role: user.role
        };

        await new Promise((resolve, reject) => {
            req.session.save(err => {
                if (err) reject(err);
                else resolve();
            });
        });

        res.json({
            success: true,
            message: 'เข้าสู่ระบบสำเร็จ',
            user: req.session.user
        });

    } catch (error) {
        next(error);
    }
});

// ตรวจสอบสถานะ Login
router.get('/me', requireAuth, (req, res) => {
    res.json({
        success: true,
        user: req.session.user
    });
});

// LOGOUT
router.post('/logout', requireAuth, (req, res, next) => {
    req.session.destroy(err => {
        if (err) return next(err);

        res.clearCookie('library.sid');

        res.json({
            success: true,
            message: 'ออกจากระบบสำเร็จ'
        });
    });
});

module.exports = router;
