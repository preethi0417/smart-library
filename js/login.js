// login.js - Handles login logic for student and admin

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const role = document.getElementById('role').value;
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        // Simple demo logic (replace with real authentication)
        if (role === 'student' && username === 'student' && password === 'student123') {
            window.location.href = 'student dash.html';
        } else if (role === 'admin' && username === 'admin' && password === 'admin123') {
            window.location.href = 'admin.html';
        } else {
            loginError.textContent = 'Invalid credentials. Please try again.';
            loginError.style.display = 'block';
        }
    });
});
