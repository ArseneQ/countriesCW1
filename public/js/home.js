document.addEventListener('DOMContentLoaded', async () => {
  const sortBySelect = document.getElementById('sort-by');
  if (sortBySelect) {
    loadBlogPosts(1, 9, sortBySelect.value);
    
    sortBySelect.addEventListener('change', () => {
      loadBlogPosts(1, 9, sortBySelect.value);
    });
  }
  
  await checkAuthStatus();
  if (currentUser) {
    const followingFeed = document.getElementById('following-feed');
    if (followingFeed) {
      followingFeed.style.display = 'block';
      loadFollowingPosts(1, 6);
    }
  }
});

async function loadBlogPosts(page = 1, limit = 9, sortBy = 'newest') {
  const postsContainer = document.getElementById('posts-container');
  const paginationControls = document.getElementById('pagination-controls');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/posts?page=${page}&limit=${limit}&sortBy=${sortBy}`);
    
    if (!response.ok) {
      throw new Error('Failed to load posts');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = '<p>No posts found.</p>';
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
          loadBlogPosts(newPage, limit, sortBy);
        });
        paginationControls.appendChild(pagination);
      }
    }
  } catch (error) {
    console.error('Error loading blog posts:', error);
    postsContainer.innerHTML = '<p>Error loading posts. Please try again later.</p>';
  }
}

async function loadFollowingPosts(page = 1, limit = 6) {
  const followingPostsContainer = document.getElementById('following-posts-container');
  const followingPaginationControls = document.getElementById('following-pagination-controls');
  
  if (!followingPostsContainer) return;
  
  followingPostsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/following/posts?page=${page}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to load following posts');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      followingPostsContainer.innerHTML = '<p>No posts from people you follow. Start following users to see their posts here!</p>';
      return;
    }
    
    followingPostsContainer.innerHTML = '';
    
    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      followingPostsContainer.appendChild(postCard);
    });
    
    if (followingPaginationControls) {
      followingPaginationControls.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          loadFollowingPosts(newPage, limit);
        });
        followingPaginationControls.appendChild(pagination);
      }
    }
  } catch (error) {
    console.error('Error loading following posts:', error);
    followingPostsContainer.innerHTML = '<p>Error loading posts. Please try again later.</p>';
  }
}