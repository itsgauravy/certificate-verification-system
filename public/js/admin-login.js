document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');

    // Check if already logged in
    checkAuth();

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const btnText = loginBtn.querySelector('.btn-text');
        const btnLoading = loginBtn.querySelector('.btn-loading');

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (!username || !password) {
            showToast('Please enter both username and password', 'warning');
            return;
        }

        try {
            loginBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';
            showLoading();

            const response = await apiRequest('/api/admin/login', {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });

            if (response.success) {
                showToast('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/admin/dashboard';
                }, 1000);
            }
        } catch (error) {
            showToast(error.message || 'Invalid credentials', 'error');
        } finally {
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            hideLoading();
        }
    });

    async function checkAuth() {
        try {
            const response = await fetch('/api/admin/check-auth', {
                credentials: 'same-origin'
            });
            const data = await response.json();
            if (data.success && data.authenticated) {
                window.location.href = '/admin/dashboard';
            }
        } catch (error) {
            // Not authenticated, stay on login page
        }
    }
});
