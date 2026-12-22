
const loginPage = document.getElementById('loginPage');
const dashboardPage = document.getElementById('dashboardPage');

const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const loginMessage = document.getElementById('loginMessage');

const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');

// แสดงข้อความ
function showMessage(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = 'message ' + type;
}

// แสดง Dashboard
function showDashboard(user) {
    loginPage.classList.add('hidden');
    dashboardPage.classList.remove('hidden');

    document.getElementById('userName').textContent =
        user.full_name;

    document.getElementById('userRole').textContent =
        user.role === 'admin' ? 'Administrator' : 'Librarian';

    document.getElementById('systemStatus').textContent =
        'Connected successfully';
}

// แสดง Login
function showLogin() {
    dashboardPage.classList.add('hidden');
    loginPage.classList.remove('hidden');
}

// แสดงหรือซ่อน Password
togglePassword.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';

    passwordInput.type = isPassword ? 'text' : 'password';

    togglePassword.textContent =
        isPassword ? 'Hide' : 'Show';
});

// Login
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username =
        document.getElementById('username').value.trim();

    const password = passwordInput.value;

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
            throw new Error(data.message || 'Login failed');
        }

        showMessage('Login successful!', 'success');

        showDashboard(data.user);

        loginForm.reset();
        togglePassword.textContent = 'Show';

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'Sign In';
    }
});

// Logout
document.getElementById('logoutButton')
    .addEventListener('click', async () => {

        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            showLogin();

        } catch (error) {
            alert(error.message);
        }
    });

// ตรวจสอบว่ามี Session อยู่แล้วหรือไม่
async function checkSession() {
    try {
        const response = await fetch('/api/auth/me', {
            credentials: 'same-origin'
        });

        if (response.ok) {
            const data = await response.json();
            showDashboard(data.user);
        } else {
            showLogin();
        }

    } catch (error) {
        showLogin();
        showMessage('Cannot connect to server', 'error');
    }
}

checkSession();
