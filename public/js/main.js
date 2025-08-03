const API_BASE_URL = '/api';
const AUTH_BASE_URL = '/auth';

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthStatus();
  updateNavigation();
  
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});

async function checkAuthStatus() {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/me`, {
      credentials: 'include'
    });
    
    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      return true;
    } else {
      currentUser = null;
      return false;
    }
  } catch (error) {
    console.error('Error checking authentication status:', error);
    currentUser = null;
    return false;
  }
}

function updateNavigation() {
  const profileLink = document.getElementById('profile-link');
  const loginLink = document.getElementById('login-link');
  const registerLink = document.getElementById('register-link');
  const logoutLink = document.getElementById('logout-link');
  
  if (currentUser) {
    if (profileLink) profileLink.style.display = 'block';
    if (loginLink) loginLink.style.display = 'none';
    if (registerLink) registerLink.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'block';
  } else {
    if (profileLink) profileLink.style.display = 'none';
    if (loginLink) loginLink.style.display = 'block';
    if (registerLink) registerLink.style.display = 'block';
    if (logoutLink) logoutLink.style.display = 'none';
  }
}

async function handleLogout(event) {
  event.preventDefault();
  
  try {
    const response = await fetch(`${AUTH_BASE_URL}/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    
    if (response.ok) {
      currentUser = null;
      window.location.href = '/';
    } else {
      console.error('Logout failed');
    }
  } catch (error) {
    console.error('Error during logout:', error);
  }
}

function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

function createPagination(totalPages, currentPage, onPageChange) {
  const pagination = document.createElement('div');
  pagination.className = 'pagination';
  
  const prevButton = document.createElement('button');
  prevButton.textContent = 'Previous';
  prevButton.disabled = currentPage <= 1;
  prevButton.addEventListener('click', () => onPageChange(currentPage - 1));
  pagination.appendChild(prevButton);
  
  const maxButtons = 5;
  const startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
  const endPage = Math.min(totalPages, startPage + maxButtons - 1);
  
  for (let i = startPage; i <= endPage; i++) {
    const pageButton = document.createElement('button');
    pageButton.textContent = i;
    pageButton.className = i === currentPage ? 'active' : '';
    pageButton.addEventListener('click', () => onPageChange(i));
    pagination.appendChild(pageButton);
  }
  
  const nextButton = document.createElement('button');
  nextButton.textContent = 'Next';
  nextButton.disabled = currentPage >= totalPages;
  nextButton.addEventListener('click', () => onPageChange(currentPage + 1));
  pagination.appendChild(nextButton);
  
  return pagination;
}

function createPostCard(post) {
  const postCard = document.createElement('div');
  postCard.className = 'post-card';
  
  postCard.innerHTML = `
    <div class="post-content">
      <h3 class="post-title"><a href="/post.html?id=${post.id}">${post.title}</a></h3>
      <div class="post-meta">
        <span><i class="fas fa-user"></i> ${post.username}</span>
        <span><i class="fas fa-globe"></i> ${post.country_name}</span>
        <span><i class="fas fa-calendar"></i> ${formatDate(post.visit_date)}</span>
      </div>
      <p class="post-excerpt">${post.content.length > 150 ? post.content.substring(0, 150) + '...' : post.content}</p>
      <div class="post-footer">
        <span><i class="fas fa-thumbs-up"></i> ${post.like_count || 0} likes</span>
        <span><i class="fas fa-comment"></i> ${post.comment_count || 0} comments</span>
      </div>
    </div>
  `;
  
  return postCard;
}


function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = 'form-alert error';
    element.style.display = 'block';
  }
}

function showSuccess(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = 'form-alert success';
    element.style.display = 'block';
  }
}


function clearAlerts(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = '';
    element.style.display = 'none';
  }
}

function getUrlParameter(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

async function loadCountries(selectElementId) {
  const selectElement = document.getElementById(selectElementId);
  if (!selectElement) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/countries/all`);
    if (!response.ok) throw new Error('Failed to load countries');
    
    const data = await response.json();
    
    selectElement.innerHTML = '<option value="">-- Select a country --</option>';
    
    data.countries.forEach(country => {
      const option = document.createElement('option');
      option.value = country.name;
      option.textContent = country.name;
      selectElement.appendChild(option);
    });
  } catch (error) {
    console.error('Error loading countries:', error);
  }
}

function setupTabs(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  
  const tabButtons = container.querySelectorAll('.tab-btn');
  const tabPanes = container.querySelectorAll('.tab-pane');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabId = button.getAttribute('data-tab');
      
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      tabPanes.forEach(pane => {
        pane.classList.remove('active');
        if (pane.id === `${tabId}-tab`) {
          pane.classList.add('active');
        }
      });
    });
  });
}