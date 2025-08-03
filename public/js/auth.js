document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }
  
  const editProfileForm = document.getElementById('edit-profile-form');
  if (editProfileForm) {
    loadUserProfile();
    editProfileForm.addEventListener('submit', handleEditProfile);
  }
});

async function handleLogin(event) {
  event.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const alertElement = document.getElementById('login-alert');
  
  clearAlerts('login-alert');
  
  if (!username || !password) {
    showError('login-alert', 'Username and password are required');
    return;
  }
  
  try {
    const response = await fetch(`${AUTH_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password }),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (response.ok) {
      window.location.href = '/';
    } else {
      showError('login-alert', data.error || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    showError('login-alert', 'An error occurred. Please try again later.');
  }
}


async function handleSignup(event) {
  event.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirm-password').value;
  const alertElement = document.getElementById('signup-alert');
  
  clearAlerts('signup-alert');
  
  if (!username || !email || !password) {
    showError('signup-alert', 'All fields are required');
    return;
  }
  
  if (password !== confirmPassword) {
    showError('signup-alert', 'Passwords do not match');
    return;
  }
  
  if (password.length < 6) {
    showError('signup-alert', 'Password must be at least 6 characters');
    return;
  }
  
  try {
    const response = await fetch(`${AUTH_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password }),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showSuccess('signup-alert', 'Account created successfully! Redirecting to login...');
      setTimeout(() => {
        window.location.href = '/login.html';
      }, 2000);
    } else {
      showError('signup-alert', data.error || 'Registration failed');
    }
  } catch (error) {
    console.error('Registration error:', error);
    showError('signup-alert', 'An error occurred. Please try again later.');
  }
}

async function loadUserProfile() {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/me`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to load user profile');
    }
    
    const data = await response.json();
    
    document.getElementById('username').value = data.user.username;
    document.getElementById('email').value = data.user.email || '';
    
    document.getElementById('new-password').value = '';
    document.getElementById('current-password').value = '';
  } catch (error) {
    console.error('Error loading user profile:', error);
    showError('profile-alert', 'Failed to load your profile information');
  }
}

async function handleEditProfile(event) {
  event.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const newPassword = document.getElementById('new-password').value;
  const currentPassword = document.getElementById('current-password').value;
  
  clearAlerts('profile-alert');
  
  const payload = {};
  if (username) payload.username = username;
  if (email) payload.email = email;
  if (newPassword) {
    payload.password = newPassword;
    payload.currentPassword = currentPassword;
    
    if (!currentPassword) {
      showError('profile-alert', 'Current password is required to change your password');
      return;
    }
  }
  
  try {
    const response = await fetch(`${AUTH_BASE_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showSuccess('profile-alert', 'Profile updated successfully');

      document.getElementById('new-password').value = '';
      document.getElementById('current-password').value = '';
    } else {
      showError('profile-alert', data.error || 'Failed to update profile');
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    showError('profile-alert', 'An error occurred. Please try again later.');
  }
}