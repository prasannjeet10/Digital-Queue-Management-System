// main.js - Common utilities (Robust Version)

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLoginHandlers();
});

// Robust API fetch wrapper to ensure credentials and JSON parsing are handled securely
async function apiFetch(url, options = {}) {
    options.credentials = 'include'; // Ensure cookies/sessions persist correctly
    try {
        const response = await fetch(url, options);
        // Sometimes PHP errors prepend to JSON causing parsing to fail.
        // We ensure clean handling.
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error('Raw Server Response:', text);
            throw new Error('Server returned invalid JSON format. Possibly a backend error.');
        }
    } catch (err) {
        console.error('API Fetch Error:', err);
        throw err;
    }
}

// Password Toggle
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const btn = input.nextElementSibling;
    if (input.type === 'password') {
        input.type = 'text';
        if (btn) btn.textContent = '🔒';
    } else {
        input.type = 'password';
        if (btn) btn.textContent = '👁️';
    }
}

// Theme
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            themeBtn.textContent = next === 'dark' ? '🌓' : '☀️';
        });
        themeBtn.textContent = savedTheme === 'dark' ? '🌓' : '☀️';
    }
}

// Alerts
function showAlert(message, type = 'error') {
    const alertBox = document.getElementById('alertBox');
    if (!alertBox) return;

    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.style.display = 'flex';

    setTimeout(() => {
        alertBox.style.display = 'none';
    }, 5000);
}

// Session Check
async function checkSession() {
    try {
        const data = await apiFetch('php/auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ 'action': 'check_session' })
        });
        if (data && data.status === 'success') {
            const userNameElem = document.getElementById('userName');
            if (userNameElem) userNameElem.textContent = data.user.name;
            return data.user;
        }
    } catch (err) {
        console.error('Session check failed', err);
    }
    return null;
}

// Logout
async function logout() {
    try {
        await apiFetch('php/auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ 'action': 'logout' })
        });
        window.location.href = 'index.html';
    } catch (err) {
        console.error('Logout failed', err);
    }
}

// Login Handler Initialization
function initLoginHandlers() {
    const forms = ['loginForm', 'adminLoginForm'];
    
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const emailInput = form.querySelector('input[name="email"]');
            const passwordInput = form.querySelector('input[name="password"]');
            
            if (!emailInput || !passwordInput) return;

            const email = emailInput.value.trim();
            const password = passwordInput.value;
            
            // Explicitly set action based on form type if hidden input is missing
            const actionInput = form.querySelector('input[name="action"]');
            const action = actionInput ? actionInput.value : 'login';

            const params = new URLSearchParams();
            params.append('action', action);
            params.append('email', email);
            params.append('password', password);

            try {
                const data = await apiFetch('php/auth.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: params
                });
                
                if (data && data.status === 'success') {
                    if (data.role === 'admin') {
                        window.location.href = 'admin-dashboard.html';
                    } else {
                        window.location.href = 'user-dashboard.html';
                    }
                } else {
                    showAlert(data ? data.message : 'Invalid credentials', 'error');
                }
            } catch (err) {
                console.error(err);
                showAlert('Connection error. Please check server.', 'error');
            }
        });
    });
}