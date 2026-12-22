
const bcrypt = require('bcryptjs');
const readline = require('readline');

const db = require('../database/db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function createAdmin() {
    try {
        const username = await new Promise(resolve => {
            rl.question('Admin username: ', resolve);
        });

        const fullName = await new Promise(resolve => {
            rl.question('Admin full name: ', resolve);
        });

        const password = await new Promise(resolve => {
            rl.question('Admin password (minimum 10 characters): ', resolve);
        });

        if (!username.trim() || !fullName.trim()) {
            throw new Error('กรุณากรอกข้อมูลให้ครบ');
        }

        if (password.length < 10) {
            throw new Error('Password ต้องมีอย่างน้อย 10 ตัวอักษร');
        }

        const exists = db.prepare(
            'SELECT id FROM users WHERE username = ?'
        ).get(username.trim());

        if (exists) {
            throw new Error('Username นี้มีอยู่แล้ว');
        }

        const passwordHash = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO users
            (username, password_hash, full_name, role)
            VALUES (?, ?, ?, 'admin')
        `).run(
            username.trim(),
            passwordHash,
            fullName.trim()
        );

        console.log('\nADMIN CREATED SUCCESSFULLY!');

    } catch (error) {
        console.error('\nERROR:', error.message);

    } finally {
        rl.close();
        db.close();
    }
}

createAdmin();
