let profileUser = null;
let isOwnProfile = false;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthStatus();
  
  const userId = getUrlParameter('id');
  if (userId) {
    await loadUserProfile(userId);
  } else if (currentUser) {
    await loadUserProfile(currentUser.id);
    isOwnProfile = true;
  } else {
    window.location.href = '/login.html';
    return;
  }
  
  setupTabs('.profile-tabs');
  
  loadUserPosts(1);
  
  const followBtn = document.getElementById('follow-btn');
  const unfollowBtn = document.getElementById('unfollow-btn');
  
  if (followBtn) {
    followBtn.addEventListener('click', handleFollow);
  }
  
  if (unfollowBtn) {
    unfollowBtn.addEventListener('click', handleUnfollow);
  }
});

async function loadUserProfile(userId) {
  const profileInfo = document.getElementById('profile-info');
  
  if (!profileInfo) return;
  
  try {
    const response = await fetch(`${AUTH_BASE_URL}/profile/${userId}`);
    
    if (!response.ok) {
      throw new Error('Failed to load user profile');
    }
    
    const data = await response.json();
    profileUser = data.profile;
    
    document.title = `${profileUser.username}'s Profile - Travel Blog`;
    
    profileInfo.innerHTML = `
      <div class="profile-info">
        <div class="profile-details">
          <h2>${profileUser.username}</h2>
          <p>Member since ${formatDate(profileUser.created_at)}</p>
        </div>
      </div>
      <div class="profile-stats">
        <div class="stat-item">
          <div class="stat-number">${profileUser.post_count}</div>
          <div class="stat-label">Posts</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${profileUser.follower_count}</div>
          <div class="stat-label">Followers</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${profileUser.following_count}</div>
          <div class="stat-label">Following</div>
        </div>
      </div>
    `;
    

    const profileActions = document.getElementById('profile-actions');
    const followActions = document.getElementById('follow-actions');
    
    if (isOwnProfile || (currentUser && currentUser.id === profileUser.id)) {
      isOwnProfile = true;
      if (profileActions) profileActions.style.display = 'flex';
      if (followActions) followActions.style.display = 'none';
    } else if (currentUser) {
      if (profileActions) profileActions.style.display = 'none';
      if (followActions) followActions.style.display = 'flex';
      
      await checkFollowStatus();
    }
  } catch (error) {
    console.error('Error loading user profile:', error);
    profileInfo.innerHTML = '<p>Error loading profile. Please try again later.</p>';
  }
}

async function loadUserPosts(page = 1, limit = 6) {
  if (!profileUser) return;
  
  const postsContainer = document.getElementById('user-posts');
  const paginationContainer = document.getElementById('posts-pagination');
  
  if (!postsContainer) return;
  
  postsContainer.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/search/user?username=${profileUser.username}&page=${page}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to load user posts');
    }
    
    const data = await response.json();
    
    if (data.posts.length === 0) {
      postsContainer.innerHTML = '<p>No posts yet.</p>';
      if (isOwnProfile) {
        postsContainer.innerHTML += `<p><a href="/create-post.html" class="btn btn-primary">Create your first post</a></p>`;
      }
      return;
    }
    
    postsContainer.innerHTML = '';
    
    data.posts.forEach(post => {
      const postCard = createPostCard(post);
      postsContainer.appendChild(postCard);
    });
    
    if (paginationContainer) {
      paginationContainer.innerHTML = '';
      if (data.totalPages > 1) {
        const pagination = createPagination(data.totalPages, data.page, (newPage) => {
          loadUserPosts(newPage, limit);
        });
        paginationContainer.appendChild(pagination);
      }
    }
  } catch (error) {
    console.error('Error loading user posts:', error);
    postsContainer.innerHTML = '<p>Error loading posts. Please try again later.</p>';
  }
}

async function loadFollowers() {
  if (!profileUser) return;
  
  const followersList = document.getElementById('followers-list');
  
  if (!followersList) return;
  
  followersList.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/follow/followers/${profileUser.id}`);
    
    if (!response.ok) {
      throw new Error('Failed to load followers');
    }
    
    const data = await response.json();
    
    if (data.followers.length === 0) {
      followersList.innerHTML = '<p>No followers yet.</p>';
      return;
    }
    
    followersList.innerHTML = '';
    
    data.followers.forEach(follower => {
      const userCard = document.createElement('div');
      userCard.className = 'user-card';
      
      userCard.innerHTML = `
        <div class="user-details">
          <h3><a href="/profile.html?id=${follower.id}">${follower.username}</a></h3>
        </div>
      `;
      
      followersList.appendChild(userCard);
    });
  } catch (error) {
    console.error('Error loading followers:', error);
    followersList.innerHTML = '<p>Error loading followers. Please try again later.</p>';
  }
}

async function loadFollowing() {
  if (!profileUser) return;
  
  const followingList = document.getElementById('following-list');
  
  if (!followingList) return;
  
  followingList.innerHTML = '<div class="loading-spinner">Loading...</div>';
  
  try {
    const response = await fetch(`${API_BASE_URL}/follow/following/${profileUser.id}`);
    
    if (!response.ok) {
      throw new Error('Failed to load following');
    }
    
    const data = await response.json();
    
    if (data.following.length === 0) {
      followingList.innerHTML = '<p>Not following anyone yet.</p>';
      return;
    }
    
    followingList.innerHTML = '';
    
    data.following.forEach(user => {
      const userCard = document.createElement('div');
      userCard.className = 'user-card';
      
      userCard.innerHTML = `
        <div class="user-details">
          <h3><a href="/profile.html?id=${user.id}">${user.username}</a></h3>
        </div>
      `;
      
      followingList.appendChild(userCard);
    });
  } catch (error) {
    console.error('Error loading following users:', error);
    followingList.innerHTML = '<p>Error loading following users. Please try again later.</p>';
  }
}

async function checkFollowStatus() {
  if (!currentUser || !profileUser || currentUser.id === profileUser.id) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/follow/status/${profileUser.id}`);
    
    if (!response.ok) {
      throw new Error('Failed to check follow status');
    }
    
    const data = await response.json();
    
    const followBtn = document.getElementById('follow-btn');
    const unfollowBtn = document.getElementById('unfollow-btn');
    
    if (data.isFollowing) {
      if (followBtn) followBtn.style.display = 'none';
      if (unfollowBtn) unfollowBtn.style.display = 'block';
    } else {
      if (followBtn) followBtn.style.display = 'block';
      if (unfollowBtn) unfollowBtn.style.display = 'none';
    }
  } catch (error) {
    console.error('Error checking follow status:', error);
  }
}

async function handleFollow() {
  if (!currentUser || !profileUser || currentUser.id === profileUser.id) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/follow/follow`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ followingId: profileUser.id }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to follow user');
    }
    
    const followBtn = document.getElementById('follow-btn');
    const unfollowBtn = document.getElementById('unfollow-btn');
    
    if (followBtn) followBtn.style.display = 'none';
    if (unfollowBtn) unfollowBtn.style.display = 'block';
    

    await loadUserProfile(profileUser.id);
  } catch (error) {
    console.error('Error following user:', error);
    alert('Failed to follow user. Please try again later.');
  }
}

async function handleUnfollow() {
  if (!currentUser || !profileUser || currentUser.id === profileUser.id) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/follow/unfollow`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ followingId: profileUser.id }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to unfollow user');
    }
    
    const followBtn = document.getElementById('follow-btn');
    const unfollowBtn = document.getElementById('unfollow-btn');
    
    if (followBtn) followBtn.style.display = 'block';
    if (unfollowBtn) unfollowBtn.style.display = 'none';
    
    await loadUserProfile(profileUser.id);
  } catch (error) {
    console.error('Error unfollowing user:', error);
    alert('Failed to unfollow user. Please try again later.');
  }
}

document.addEventListener('click', function(e) {
  if (e.target && e.target.classList.contains('tab-btn')) {
    const tabId = e.target.getAttribute('data-tab');
    
    if (tabId === 'followers') {
      loadFollowers();
    } else if (tabId === 'following') {
      loadFollowing();
    }
  }
});