document.addEventListener('DOMContentLoaded', () => {
  setupTabs('.search-options');

  loadCountries('country-select');
  
  const countrySearchForm = document.getElementById('country-search-form');
  const userSearchForm = document.getElementById('user-search-form');
  
  if (countrySearchForm) {
    countrySearchForm.addEventListener('submit', handleCountrySearch);
  }
  
  if (userSearchForm) {
    userSearchForm.addEventListener('submit', handleUserSearch);
  }
  
  const searchType = getUrlParameter('type');
  const query = getUrlParameter('query');
  
  if (searchType && query) {
    if (searchType === 'country') {
      const countryTab = document.querySelector('.tab-btn[data-tab="country"]');
      if (countryTab) {
        countryTab.click();
      }
      
      const countrySelect = document.getElementById('country-select');
      if (countrySelect) {
        let checkInterval = setInterval(() => {
          if (countrySelect.options.length > 1) {
            clearInterval(checkInterval);
            
            for (let i = 0; i < countrySelect.options.length; i++) {
              if (countrySelect.options[i].value.toLowerCase() === query.toLowerCase()) {
                countrySelect.selectedIndex = i;
                break;
              }
            }
            countrySearchForm.dispatchEvent(new Event('submit'));
          }
        }, 100);
      }
    } else if (searchType === 'user') {
      const userTab = document.querySelector('.tab-btn[data-tab="user"]');
      if (userTab) {
        userTab.click();
      }
      
      const usernameInput = document.getElementById('username');
      if (usernameInput) {
        usernameInput.value = query;
        
        userSearchForm.dispatchEvent(new Event('submit'));
      }
    }
  }
});

async function handleCountrySearch(event) {
  event.preventDefault();
  
  const country = document.getElementById('country-select').value;
  if (!country) return;
  
  const postsContainer = document.getElementById('posts-container');
  const paginationControls = document.getElementById('pagination-controls');
  const resultsHeading = document.getElementById('results-heading');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  if (resultsHeading) {
    resultsHeading.textContent = `Search Results for Country: ${country}`;
    resultsHeading.style.display = 'block';
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/search/country?country=${encodeURIComponent(country)}`);
    
    if (!response.ok) {
      throw new Error('Search failed');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = `<p>No blog posts found for ${country}.</p>`;
      return;
    }
    
    postsContainer.innerHTML = '';

    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      postsContainer.appendChild(postCard);
    });
    
    if (paginationControls) {
      paginationControls.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          searchByCountry(country, newPage);
        });
        paginationControls.appendChild(pagination);
      }
    }

    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('type', 'country');
    searchParams.set('query', country);
    const newUrl = window.location.pathname + '?' + searchParams.toString();
    history.pushState(null, '', newUrl);
    
  } catch (error) {
    console.error('Error searching by country:', error);
    postsContainer.innerHTML = '<p>Error searching. Please try again later.</p>';
  }
}

async function searchByCountry(country, page = 1, limit = 9) {
  if (!country) return;
  
  const postsContainer = document.getElementById('posts-container');
  const paginationControls = document.getElementById('pagination-controls');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/search/country?country=${encodeURIComponent(country)}&page=${page}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Search failed');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = `<p>No blog posts found for ${country}.</p>`;
      return;
    }
    
    postsContainer.innerHTML = '';
    
    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      postsContainer.appendChild(postCard);
    });
    
    if (paginationControls) {
      paginationControls.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          searchByCountry(country, newPage);
        });
        paginationControls.appendChild(pagination);
      }
    }
  } catch (error) {
    console.error('Error searching by country:', error);
    postsContainer.innerHTML = '<p>Error searching. Please try again later.</p>';
  }
}

async function handleUserSearch(event) {
  event.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  if (!username) return;
  
  const postsContainer = document.getElementById('posts-container');
  const paginationControls = document.getElementById('pagination-controls');
  const resultsHeading = document.getElementById('results-heading');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  if (resultsHeading) {
    resultsHeading.textContent = `Search Results for User: ${username}`;
    resultsHeading.style.display = 'block';
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/search/user?username=${encodeURIComponent(username)}`);
    
    if (!response.ok) {
      throw new Error('Search failed');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = `<p>No blog posts found for user "${username}".</p>`;
      return;
    }
    
    postsContainer.innerHTML = '';
    
    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      postsContainer.appendChild(postCard);
    });
    
    if (paginationControls) {
      paginationControls.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          searchByUser(username, newPage);
        });
        paginationControls.appendChild(pagination);
      }
    }
    
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('type', 'user');
    searchParams.set('query', username);
    const newUrl = window.location.pathname + '?' + searchParams.toString();
    history.pushState(null, '', newUrl);
    
  } catch (error) {
    console.error('Error searching by user:', error);
    postsContainer.innerHTML = '<p>Error searching. Please try again later.</p>';
  }
}

async function searchByUser(username, page = 1, limit = 9) {
  if (!username) return;
  
  const postsContainer = document.getElementById('posts-container');
  const paginationControls = document.getElementById('pagination-controls');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/search/user?username=${encodeURIComponent(username)}&page=${page}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Search failed');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = `<p>No blog posts found for user "${username}".</p>`;
      return;
    }
    
    postsContainer.innerHTML = '';
    
    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      postsContainer.appendChild(postCard);
    });
    
    if (paginationControls) {
      paginationControls.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          searchByUser(username, newPage);
        });
        paginationControls.appendChild(pagination);
      }
    }
  } catch (error) {
    console.error('Error searching by user:', error);
    postsContainer.innerHTML = '<p>Error searching. Please try again later.</p>';
  }
}