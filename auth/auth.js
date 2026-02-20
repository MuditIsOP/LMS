document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorMsg.style.display = 'none';

            const formData = new FormData(loginForm);
            // Convert FormData to JSON
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (result.success) {
                    // Store session info
                    sessionStorage.setItem('lms_user', JSON.stringify(result.user));

                    // Redirect based on role
                    if (result.user.role === 'Admin') {
                        window.location.href = '/admin/dashboard.html';
                    } else if (result.user.role === 'User') {
                        window.location.href = '/user/dashboard.html';
                    } else {
                        // Fallback
                        window.location.href = '/index.html';
                    }
                } else {
                    showError(result.message || 'Login failed');
                }
            } catch (error) {
                console.error('Error:', error);
                showError('An unexpected error occurred.');
            }
        });
    }

    function showError(msg) {
        if (errorMsg) {
            errorMsg.textContent = msg;
            errorMsg.style.display = 'block';
        } else {
            alert(msg);
        }
    }
});
