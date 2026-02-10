// Gallery functionality
class GalleryManager {
  constructor() {
    this.apiUrl = '/api/images';
    this.categoriesUrl = '/api/categories';
    this.init();
  }

  async init() {
    if (document.getElementById('homeGallery')) {
      await this.loadHomeGallery();
    }
    if (document.getElementById('fullGallery')) {
      await this.loadFullGallery();
    }
    if (document.getElementById('adminGallery')) {
      await this.loadAdminGallery();
      this.setupCategoryFilter();
    }
    if (document.getElementById('totalImages')) {
      await this.updateStats();
    }
  }

  setupCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (filter) {
      filter.addEventListener('change', () => {
        this.loadAdminGallery();
      });
    }
  }

  async loadHomeGallery() {
    try {
      const response = await fetch(this.apiUrl);
      const images = await response.json();
      
      const galleryContainer = document.getElementById('homeGallery');
      const imageCount = document.getElementById('imageCount');
      
      if (images.length === 0) {
        galleryContainer.innerHTML = '<div class="loading-placeholder">No images available yet.</div>';
        return;
      }

      // Show only first 6 images on home page
      const homeImages = images.slice(0, 6);
      
      galleryContainer.innerHTML = homeImages.map(image => `
        <div class="gallery-item">
          <img src="${image.path}" alt="${image.filename}" loading="lazy">
        </div>
      `).join('');

      // Update image count
      if (imageCount) {
        imageCount.textContent = images.length;
      }
    } catch (error) {
      console.error('Error loading gallery:', error);
      const galleryContainer = document.getElementById('homeGallery');
      galleryContainer.innerHTML = '<div class="loading-placeholder">Error loading images.</div>';
    }
  }

  async loadFullGallery() {
    try {
      const response = await fetch(this.apiUrl);
      const images = await response.json();
      
      const galleryContainer = document.getElementById('fullGallery');
      
      if (images.length === 0) {
        galleryContainer.innerHTML = '<div class="loading-placeholder">No images available yet.</div>';
        return;
      }

      galleryContainer.innerHTML = images.map(image => `
        <div class="gallery-item">
          <img src="${image.path}" alt="${image.filename}" loading="lazy">
        </div>
      `).join('');
    } catch (error) {
      console.error('Error loading full gallery:', error);
      const galleryContainer = document.getElementById('fullGallery');
      galleryContainer.innerHTML = '<div class="loading-placeholder">Error loading images.</div>';
    }
  }

  async loadAdminGallery() {
    try {
      const filter = document.getElementById('categoryFilter');
      const category = filter ? filter.value : '';
      
      const url = category ? `${this.apiUrl}?category=${category}` : this.apiUrl;
      const response = await fetch(url);
      const images = await response.json();
      
      const galleryContainer = document.getElementById('adminGallery');
      
      if (images.length === 0) {
        galleryContainer.innerHTML = '<div class="loading-placeholder">No images in this category.</div>';
        return;
      }

      galleryContainer.innerHTML = images.map(image => `
        <div class="admin-gallery-item">
          <img src="${image.path}" alt="${image.filename}">
          <button class="delete-btn" onclick="adminManager.deleteImage('${image.category}', '${image.filename}')">×</button>
        </div>
      `).join('');
    } catch (error) {
      console.error('Error loading admin gallery:', error);
      const galleryContainer = document.getElementById('adminGallery');
      galleryContainer.innerHTML = '<div class="loading-placeholder">Error loading images.</div>';
    }
  }

  async updateStats() {
    try {
      const response = await fetch(this.categoriesUrl);
      const categories = await response.json();
      
      const totalImages = categories.reduce((sum, cat) => sum + cat.count, 0);
      const totalImagesElement = document.getElementById('totalImages');
      
      if (totalImagesElement) {
        totalImagesElement.textContent = totalImages;
      }
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }
}

// Admin functionality
class AdminManager {
  constructor() {
    this.uploadUrl = '/api/upload';
    this.loginUrl = '/api/login';
    this.deleteUrl = '/api/images';
    this.init();
  }

  init() {
    const uploadForm = document.getElementById('uploadForm');
    const loginForm = document.getElementById('loginForm');
    
    if (uploadForm) {
      uploadForm.addEventListener('submit', this.handleUpload.bind(this));
    }
    
    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }

    // Check if user is logged in
    this.checkAuthStatus();
  }

  async handleUpload(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('imageFile');
    const categorySelect = document.getElementById('category');
    const file = fileInput.files[0];
    const category = categorySelect.value;
    
    if (!file) {
      this.showMessage('error', 'Please select an image to upload');
      return;
    }
    
    if (!category) {
      this.showMessage('error', 'Please select a category');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('category', category);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(this.uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();
      
      if (response.ok) {
        this.showMessage('success', 'Image uploaded successfully!');
        fileInput.value = '';
        categorySelect.value = '';
        this.refreshGallery();
        this.refreshStats();
      } else {
        this.showMessage('error', 'Upload failed: ' + result.message);
      }
    } catch (error) {
      console.error('Upload error:', error);
      this.showMessage('error', 'Upload failed. Please try again.');
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(this.loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const result = await response.json();
      
      if (response.ok) {
        localStorage.setItem('adminToken', result.token);
        this.showMessage('success', 'Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = 'admin-dashboard.html';
        }, 1000);
      } else {
        this.showMessage('error', 'Login failed: ' + result.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showMessage('error', 'Login failed. Please try again.');
    }
  }

  async deleteImage(category, filename) {
    if (!confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${this.deleteUrl}/${category}/${filename}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      
      if (response.ok) {
        this.showMessage('success', 'Image deleted successfully!');
        this.refreshGallery();
        this.refreshStats();
      } else {
        this.showMessage('error', 'Delete failed: ' + result.message);
      }
    } catch (error) {
      console.error('Delete error:', error);
      this.showMessage('error', 'Delete failed. Please try again.');
    }
  }

  showMessage(type, message) {
    const successElement = document.getElementById('successMessage');
    const errorElement = document.getElementById('errorMessage');
    
    if (type === 'success') {
      if (successElement) {
        successElement.textContent = message;
        successElement.style.display = 'block';
        setTimeout(() => {
          successElement.style.display = 'none';
        }, 3000);
      }
    } else {
      if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
          errorElement.style.display = 'none';
        }, 3000);
      }
    }
  }

  checkAuthStatus() {
    const token = localStorage.getItem('adminToken');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminToken');
        window.location.href = 'admin-login.html';
      });
    }

    // Protect admin dashboard
    if (window.location.pathname.includes('admin-dashboard') && !token) {
      window.location.href = 'admin-login.html';
    }
  }

  async refreshGallery() {
    // Refresh gallery display after upload/delete
    const galleryManager = new GalleryManager();
    await galleryManager.loadAdminGallery();
  }

  async refreshStats() {
    // Refresh statistics after upload/delete
    const galleryManager = new GalleryManager();
    await galleryManager.updateStats();
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new GalleryManager();
  new AdminManager();
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Add active navigation state
function updateActiveNav() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('nav a');
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPath.split('/').pop()) {
      link.classList.add('active');
    }
  });
}

updateActiveNav();
