// Admin Login System
document.addEventListener('DOMContentLoaded', function() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    const errorModal = document.getElementById('errorModal');
    const errorMessage = document.getElementById('errorMessage');
    const closeErrorModal = document.getElementById('closeErrorModal');
    const okErrorButton = document.getElementById('okErrorButton');
    
    // Valid admin credentials
    const ADMIN_EMAIL = 'neo@motise.com';
    const ADMIN_PASSWORD = 'neomotise@05';
    
    // Check if already logged in
    const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (isLoggedIn) {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
    }
    
    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            const rememberMe = document.getElementById('rememberMe').checked;
            
            // Validate credentials
            if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
                // Successful login
                localStorage.setItem('adminLoggedIn', 'true');
                
                if (rememberMe) {
                    localStorage.setItem('adminRememberMe', 'true');
                    localStorage.setItem('adminEmail', email);
                } else {
                    localStorage.removeItem('adminRememberMe');
                    localStorage.removeItem('adminEmail');
                }
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Failed login
                showError('Invalid email or password. Please try again.');
            }
        });
    }
    
    // Pre-fill email if remembered
    const rememberedEmail = localStorage.getItem('adminEmail');
    const rememberMeChecked = localStorage.getItem('adminRememberMe') === 'true';
    
    if (rememberedEmail && rememberMeChecked) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('rememberMe').checked = true;
    }
    
    // Error modal functions
    function showError(message) {
        errorMessage.textContent = message;
        errorModal.classList.remove('hidden');
    }
    
    if (closeErrorModal) {
        closeErrorModal.addEventListener('click', function() {
            errorModal.classList.add('hidden');
        });
    }
    
    if (okErrorButton) {
        okErrorButton.addEventListener('click', function() {
            errorModal.classList.add('hidden');
        });
    }
    
    // Close modal when clicking outside
    errorModal.addEventListener('click', function(e) {
        if (e.target === errorModal) {
            errorModal.classList.add('hidden');
        }
    });
});