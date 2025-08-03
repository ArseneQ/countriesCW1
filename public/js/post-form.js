let editMode = false;
let postId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthStatus();
  if (!currentUser) {
    window.location.href = '/login.html';
    return;
  }
  
  await loadCountries('country-select');
  
  postId = getUrlParameter('edit');
  if (postId) {
    editMode = true;
    document.getElementById('form-title').textContent = 'Edit Post';
    await loadPostForEditing(postId);
  }
  
  const postForm = document.getElementById('post-form');
  if (postForm) {
    postForm.addEventListener('submit', handlePostSubmit);
  }
});

async function loadPostForEditing(postId) {
  try {
    const response = await fetch(`${API_BASE_URL}/blog/posts/${postId}`);
    
    if (!response.ok) {
      throw new Error('Failed to load post');
    }
    
    const data = await response.json();
    const post = data.post;
    
    if (currentUser.id !== post.user_id) {
      alert('You do not have permission to edit this post');
      window.location.href = '/post.html?id=' + postId;
      return;
    }
    
    document.getElementById('post-id').value = post.id;
    document.getElementById('title').value = post.title;
    document.getElementById('content').value = post.content;
    document.getElementById('visit-date').value = new Date(post.visit_date).toISOString().split('T')[0];
    
    const countrySelect = document.getElementById('country-select');
    for (let i = 0; i < countrySelect.options.length; i++) {
      if (countrySelect.options[i].value === post.country_name) {
        countrySelect.selectedIndex = i;
        break;
      }
    }
  } catch (error) {
    console.error('Error loading post for editing:', error);
    showError('post-form-alert', 'Failed to load post data. Please try again later.');
  }
}

async function handlePostSubmit(event) {
  event.preventDefault();
  
  clearAlerts('post-form-alert');
  
  const title = document.getElementById('title').value.trim();
  const content = document.getElementById('content').value.trim();
  const countryName = document.getElementById('country-select').value;
  const visitDate = document.getElementById('visit-date').value;
  
  if (!title || !content || !countryName || !visitDate) {
    showError('post-form-alert', 'All fields are required');
    return;
  }
  

  const postData = {
    title,
    content,
    countryName,
    visitDate
  };
  
  try {
    let response;
    
    if (editMode) {
      response = await fetch(`${API_BASE_URL}/blog/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData),
        credentials: 'include'
      });
    } else {
      response = await fetch(`${API_BASE_URL}/blog/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData),
        credentials: 'include'
      });
    }
    
    if (!response.ok) {
      throw new Error(editMode ? 'Failed to update post' : 'Failed to create post');
    }
    
    const data = await response.json();
    

    if (editMode) {
      window.location.href = '/post.html?id=' + postId;
    } else {
      window.location.href = '/post.html?id=' + data.postId;
    }
  } catch (error) {
    console.error('Error saving post:', error);
    showError('post-form-alert', 'Failed to save post. Please try again later.');
  }
}