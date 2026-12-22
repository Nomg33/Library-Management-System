
const bcrypt = require('bcryptjs');
const readline = require('readline');
const db = require('../database/db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => {
        rl.question(question, resolve);
    });
}

async function resetPassword() {
    try {
        const username = await ask('Admin username: ');
        const password = await ask('New password (minimum 12 characters): ');

        if (password.length < 12) {
            throw new Error('Password must have at least 12 characters');
        }

        const user = db.prepare(
            'SELECT id FROM users WHERE username = ? AND role = ?'
        ).get(username.trim(), 'admin');

        if (!user) {
            throw new Error('Admin account not found');
        }

        const hash = await bcrypt.hash(password, 12);

        db.prepare(`
            UPDATE users
            SET password_hash = ?
            WHERE id = ?
        `).run(hash, user.id);

        console.log('ADMIN PASSWORD UPDATED SUCCESSFULLY!');

    } catch (error) {
        console.error('ERROR:', error.message);
    } finally {
        rl.close();
        db.close();
    }
}

resetPassword();
