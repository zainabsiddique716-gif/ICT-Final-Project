// ZAIKA Login System
function loginWithEmail() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email || !password) {
        alert('Please enter both email and password.');
        return;
    }

    // Save session
    localStorage.setItem('zaika_user', JSON.stringify({ email: email, name: email.split('@')[0] }));
    alert(`Welcome back, ${email.split('@')[0]}! Redirecting to home...`);
    window.location.href = 'index.html';
}

function loginWithGoogle() {
    const mockUser = { email: 'user@gmail.com', name: 'ZAIKA Guest' };
    localStorage.setItem('zaika_user', JSON.stringify(mockUser));
    alert('Logged in with Google successfully! Redirecting to home...');
    window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            loginWithEmail();
        });
    }
});
