(function () {
    const userSession = sessionStorage.getItem('lms_user');

    // If no session exists, redirect to login
    // Exception: Don't redirect if we are already on login page (check by path)
    const path = window.location.pathname;
    if (path.includes('login.html')) return;

    if (!userSession) {
        // Redirect to login
        // Adjust path based on current location depth, or use absolute path
        window.location.href = '/auth/login.html';
        return;
    }

    const user = JSON.parse(userSession);

    // Role-based Access Control (Simple)
    if (path.includes('/admin/') && user.role !== 'Admin') {
        alert('Access Denied: You must be an Admin to view this page.');
        window.location.href = '/user/dashboard.html';
    }

    if (path.includes('/user/') && user.role !== 'User') {
        // Users might be allowed? Or strictly separated?
        // PRD Section 10 says "User Dashboard".
        // Let's assume strict separation for now.
        if (user.role === 'Admin') {
            // Admin can probably see everything, but let's stick to strict for now or allow.
            // Usually Admin can view user pages. Let's allow Admin to view User pages if needed, but for now strict.
        }
    }

    // Expose user info globally if needed
    window.currentUser = user;

    // Update any UI elements with user name if they exist
    const userNameDisplay = document.getElementById('user-name-display');
    if (userNameDisplay) {
        userNameDisplay.textContent = user.username;
    }
})();

function logout() {
    sessionStorage.removeItem('lms_user');
    fetch('/api/logout', { method: 'POST' }); // Optional backend notify
    window.location.href = '/auth/logout.html';
}
