let currentPost = null;

document.addEventListener('DOMContentLoaded', async () => {
  const postId = getUrlParameter('id');
  
  if (!postId) {
    window.location.href = '/';
    return;
  }
  
  await loadBlogPost(postId);
  
  const commentForm = document.getElementById('comment-form');
  if (commentForm) {
    commentForm.addEventListener('submit', handleCommentSubmit);
  }
  
  const likeBtn = document.getElementById('like-btn');
  const dislikeBtn = document.getElementById('dislike-btn');
  
  if (likeBtn) {
    likeBtn.addEventListener('click', () => toggleLike(true));
  }
  
  if (dislikeBtn) {
    dislikeBtn.addEventListener('click', () => toggleLike(false));
  }
  
  const editBtn = document.getElementById('edit-post-btn');
  const deleteBtn = document.getElementById('delete-post-btn');
  
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      window.location.href = `/create-post.html?edit=${postId}`;
    });
  }
  
  if (deleteBtn) {
    deleteBtn.addEventListener('click', handleDeletePost);
  }
});

async function loadBlogPost(postId) {
  const postContainer = document.getElementById('post-container');
  
  if (!postContainer) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/posts/${postId}`);
    
    if (!response.ok) {
      throw new Error('Failed to load post');
    }
    
    const data = await response.json();
    currentPost = data.post;
    
    document.title = `${currentPost.title} - Travel Blog`;
    
    postContainer.innerHTML = `
      <div class="post-header">
        <h2>${currentPost.title}</h2>
        <div class="post-meta">
          <div class="post-meta-item">
            <i class="fas fa-user"></i> 
            <a href="/profile.html?id=${currentPost.user_id}">${currentPost.username}</a>
          </div>
          <div class="post-meta-item">
            <i class="fas fa-globe"></i> ${currentPost.country_name}
          </div>
          <div class="post-meta-item">
            <i class="fas fa-calendar"></i> Visited on ${formatDate(currentPost.visit_date)}
          </div>
          <div class="post-meta-item">
            <i class="fas fa-clock"></i> Posted on ${formatDate(currentPost.created_at)}
          </div>
        </div>
      </div>
      <div class="post-content">
        ${currentPost.content.replace(/\n/g, '<br>')}
      </div>
    `;

    document.getElementById('like-count').textContent = data.likesCount.likes;
    document.getElementById('dislike-count').textContent = data.likesCount.dislikes;
    
    await checkAuthStatus();
    if (currentUser) {
      if (data.userLikeStatus === true) {
        document.getElementById('like-btn').classList.add('active');
      } else if (data.userLikeStatus === false) {
        document.getElementById('dislike-btn').classList.add('active');
      }
      
      document.getElementById('comment-form-container').style.display = 'block';
      document.getElementById('login-to-comment').style.display = 'none';
      
      if (currentUser.id === currentPost.user_id) {
        document.getElementById('post-actions').style.display = 'flex';
      }
    } else {
      document.getElementById('comment-form-container').style.display = 'none';
      document.getElementById('login-to-comment').style.display = 'block';
    }
    
    loadComments(data.comments);
    
  } catch (error) {
    console.error('Error loading blog post:', error);
    postContainer.innerHTML = '<p>Error loading post. Please try again later.</p>';
  }
}

function loadComments(comments) {
  const commentsContainer = document.getElementById('comments-container');
  
  if (!commentsContainer) return;
  
  if (comments.length === 0) {
    commentsContainer.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
    return;
  }
  
  commentsContainer.innerHTML = '';
  
  comments.forEach(comment => {
    const commentElement = document.createElement('div');
    commentElement.className = 'comment';
    
    commentElement.innerHTML = `
      <div class="comment-header">
        <div class="comment-author">
          <a href="/profile.html?id=${comment.user_id}">${comment.username}</a>
        </div>
        <div class="comment-date">${formatDate(comment.created_at)}</div>
      </div>
      <div class="comment-content">${comment.content.replace(/\n/g, '<br>')}</div>
    `;
    
    if (currentUser && currentUser.id === comment.user_id) {
      const deleteButton = document.createElement('div');
      deleteButton.className = 'comment-actions';
      deleteButton.innerHTML = `<button class="btn-link">Delete</button>`;
      deleteButton.querySelector('button').addEventListener('click', () => handleDeleteComment(comment.id));
      commentElement.appendChild(deleteButton);
    }
    
    commentsContainer.appendChild(commentElement);
  });
}

async function handleCommentSubmit(event) {
  event.preventDefault();
  
  if (!currentUser || !currentPost) {
    return;
  }
  
  const content = document.getElementById('comment-content').value.trim();
  
  if (!content) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        blogPostId: currentPost.id,
        content
      }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to add comment');
    }
    
    const data = await response.json();
    
    document.getElementById('comment-content').value = '';
    
    await loadBlogPost(currentPost.id);
    
  } catch (error) {
    console.error('Error adding comment:', error);
    alert('Failed to add comment. Please try again later.');
  }
}

async function toggleLike(isLike) {
  if (!currentUser || !currentPost) {
    window.location.href = '/login.html';
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/likes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        blogPostId: currentPost.id,
        isLike
      }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to toggle like/dislike');
    }
    
    const data = await response.json();
    
    document.getElementById('like-count').textContent = data.likesCount.likes;
    document.getElementById('dislike-count').textContent = data.likesCount.dislikes;
    
    const likeBtn = document.getElementById('like-btn');
    const dislikeBtn = document.getElementById('dislike-btn');
    
    if (data.action === 'removed') {
      likeBtn.classList.remove('active');
      dislikeBtn.classList.remove('active');
    } else if (data.action === 'added' || data.action === 'updated') {
      if (isLike) {
        likeBtn.classList.add('active');
        dislikeBtn.classList.remove('active');
      } else {
        likeBtn.classList.remove('active');
        dislikeBtn.classList.add('active');
      }
    }
    
  } catch (error) {
    console.error('Error toggling like/dislike:', error);
    alert('Failed to like/dislike. Please try again later.');
  }
}

async function handleDeletePost() {
  if (!currentUser || !currentPost || currentUser.id !== currentPost.user_id) {
    return;
  }
  
  if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/posts/${currentPost.id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete post');
    }
    
    alert('Post deleted successfully');
    window.location.href = '/profile.html';
    
  } catch (error) {
    console.error('Error deleting post:', error);
    alert('Failed to delete post. Please try again later.');
  }
}

async function handleDeleteComment(commentId) {
  if (!currentUser) {
    return;
  }
  
  if (!confirm('Are you sure you want to delete this comment?')) {
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/blog/comments/${commentId}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete comment');
    }
    
    await loadBlogPost(currentPost.id);
    
  } catch (error) {
    console.error('Error deleting comment:', error);
    alert('Failed to delete comment. Please try again later.');
  }
}