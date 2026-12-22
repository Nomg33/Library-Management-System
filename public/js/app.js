
/* =====================================
   LIBRARY MANAGEMENT SYSTEM
   FRONTEND APPLICATION
===================================== */

// เชื่อมต่อ Element จาก HTML
const loginPage = document.getElementById('loginPage');
const dashboardPage = document.getElementById('dashboardPage');

const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const loginMessage = document.getElementById('loginMessage');

const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');

const logoutButton = document.getElementById('logoutButton');


// =====================================
// 1. แสดงข้อความแจ้งเตือน
// =====================================

function showMessage(message, type) {

    loginMessage.textContent = message;
    loginMessage.className = 'message ' + type;

}


// =====================================
// 2. แสดงหน้า Dashboard
// =====================================

function showDashboard(user) {

    // ซ่อนหน้า Login
    loginPage.classList.add('hidden');

    // แสดงหน้า Dashboard
    dashboardPage.classList.remove('hidden');

    // แสดงชื่อผู้ใช้งาน
    document.getElementById('userName').textContent =
        user.full_name;

    // แสดงตำแหน่งผู้ใช้งาน
    document.getElementById('userRole').textContent =
        user.role === 'admin'
            ? 'Administrator'
            : 'Librarian';

    // แสดงสถานะระบบ
    document.getElementById('systemStatus').textContent =
        'Connected successfully';

    // โหลดข้อมูลจากฐานข้อมูล
    loadDashboard();

}


// =====================================
// 3. แสดงหน้า Login
// =====================================

function showLogin() {

    dashboardPage.classList.add('hidden');

    loginPage.classList.remove('hidden');

    loginForm.reset();

    showMessage('', '');

    togglePassword.textContent = 'Show';

    passwordInput.type = 'password';

}


// =====================================
// 4. แสดง / ซ่อน Password
// =====================================

togglePassword.addEventListener('click', () => {

    const isPassword =
        passwordInput.type === 'password';

    passwordInput.type =
        isPassword ? 'text' : 'password';

    togglePassword.textContent =
        isPassword ? 'Hide' : 'Show';

});


// =====================================
// 5. ระบบ Login
// =====================================

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const username =
        document.getElementById('username').value.trim();

    const password = passwordInput.value;

    if (!username || !password) {

        showMessage(
            'Please enter username and password',
            'error'
        );

        return;
    }

    loginButton.disabled = true;

    loginButton.textContent = 'Signing in...';

    showMessage('', '');

    try {

        const response = await fetch('/api/auth/login', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            credentials: 'same-origin',

            body: JSON.stringify({
                username,
                password
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || 'Login failed'
            );

        }

        showDashboard(data.user);

        loginForm.reset();

        togglePassword.textContent = 'Show';

        showMessage('Login successful!', 'success');

    } catch (error) {

        showMessage(error.message, 'error');

    } finally {

        loginButton.disabled = false;

        loginButton.textContent = 'Sign In';

    }

});


// =====================================
// 6. ระบบ Logout
// =====================================

logoutButton.addEventListener('click', async () => {

    logoutButton.disabled = true;

    try {

        const response = await fetch('/api/auth/logout', {

            method: 'POST',

            credentials: 'same-origin'

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || 'Logout failed'
            );

        }

        showLogin();

    } catch (error) {

        alert(error.message);

    } finally {

        logoutButton.disabled = false;

    }

});


// =====================================
// 7. โหลดข้อมูล Dashboard จาก SQLite
// =====================================

async function loadDashboard() {

    try {

        const response = await fetch('/api/dashboard', {

            method: 'GET',

            credentials: 'same-origin'

        });

        if (response.status === 401) {

            showLogin();

            return;

        }

        if (!response.ok) {

            throw new Error(
                'Cannot load dashboard data'
            );

        }

        const data = await response.json();

        // จำนวนหนังสือทั้งหมด
        document.getElementById('totalBooks').textContent =
            data.totalBooks;

        // จำนวนสมาชิกทั้งหมด
        document.getElementById('totalMembers').textContent =
            data.totalMembers;

        // จำนวนรายการที่กำลังยืม
        document.getElementById('borrowedBooks').textContent =
            data.borrowedBooks;

        // จำนวนรายการเกินกำหนด
        document.getElementById('overdueBooks').textContent =
            data.overdueBooks;

        document.getElementById('systemStatus').textContent =
            'Database connected successfully';

    } catch (error) {

        console.error('Dashboard Error:', error);

        document.getElementById('systemStatus').textContent =
            'Unable to load dashboard data';

    }

}


// =====================================
// 8. ตรวจสอบ Session เมื่อเปิดเว็บไซต์
// =====================================

async function checkSession() {

    try {

        const response = await fetch('/api/auth/me', {

            method: 'GET',

            credentials: 'same-origin'

        });

        if (response.ok) {

            const data = await response.json();

            showDashboard(data.user);

        } else {

            showLogin();

        }

    } catch (error) {

        console.error('Session Error:', error);

        showLogin();

        showMessage(
            'Cannot connect to server',
            'error'
        );

    }

}


// =====================================
// 9. เริ่มต้นระบบ
// =====================================

checkSession();

