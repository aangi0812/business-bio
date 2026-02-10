// Image Viewer with Popup/Lightbox functionality
class ImageViewer {
  constructor() {
    this.currentIndex = 0;
    this.images = [];
    this.viewerElement = null;
    this.init();
  }

  init() {
    this.createViewer();
    this.attachEventListeners();
  }

  createViewer() {
    // Create the viewer HTML structure
    const viewerHTML = `
      <div id="imageViewer" class="image-viewer">
        <div class="viewer-overlay"></div>
        <div class="viewer-container">
          <button class="viewer-close">&times;</button>
          <button class="viewer-prev">&lsaquo;</button>
          <button class="viewer-next">&rsaquo;</button>
          <div class="viewer-image-container">
            <img src="" alt="" class="viewer-image">
            <div class="viewer-loading">
              <div class="spinner"></div>
            </div>
          </div>
          <div class="viewer-counter">
            <span class="current-index"></span> / <span class="total-images"></span>
          </div>
        </div>
      </div>
    `;

    // Add to body
    document.body.insertAdjacentHTML('beforeend', viewerHTML);
    this.viewerElement = document.getElementById('imageViewer');
  }

  attachEventListeners() {
    // Close button
    const closeBtn = this.viewerElement.querySelector('.viewer-close');
    closeBtn.addEventListener('click', () => this.close());

    // Overlay click to close
    const overlay = this.viewerElement.querySelector('.viewer-overlay');
    overlay.addEventListener('click', () => this.close());

    // Navigation buttons
    const prevBtn = this.viewerElement.querySelector('.viewer-prev');
    const nextBtn = this.viewerElement.querySelector('.viewer-next');
    
    prevBtn.addEventListener('click', () => this.previous());
    nextBtn.addEventListener('click', () => this.next());

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.viewerElement.classList.contains('active')) return;
      
      switch(e.key) {
        case 'Escape':
          this.close();
          break;
        case 'ArrowLeft':
          this.previous();
          break;
        case 'ArrowRight':
          this.next();
          break;
      }
    });

    // Attach click listeners to all gallery images
    this.attachGalleryListeners();
  }

  attachGalleryListeners() {
    // Find all gallery images
    const galleryItems = document.querySelectorAll('.gallery-item, .category-item, .premium-item');
    
    galleryItems.forEach((item, index) => {
      const img = item.querySelector('img');
      if (img) {
        item.style.cursor = 'pointer';
        item.addEventListener('click', (e) => {
          e.preventDefault();
          this.openFromGallery(galleryItems, index);
        });
      }
    });
  }

  openFromGallery(galleryItems, startIndex = 0) {
    // Extract images from gallery items with better name extraction
    this.images = Array.from(galleryItems).map((item, index) => {
      const img = item.querySelector('img');
      
      // Extract filename from src path
      const src = img.src;
      const filename = src.split('/').pop() || `Image ${index + 1}`;
      const cleanFilename = filename.replace(/^(image-|\d+-)/, '').replace(/\.(jpg|jpeg|png|gif|webp)$/i, '');
      
      // Generate title from filename or use alt text
      let title = img.alt || cleanFilename || `Image ${index + 1}`;
      
      // Capitalize first letter and clean up
      title = title.charAt(0).toUpperCase() + title.slice(1).replace(/[-_]/g, ' ');
      
      // Generate description based on category or generic
      let description = '';
      if (src.includes('/kids/')) {
        // description = 'Kids collection image';
      } else if (src.includes('/women/')) {
        description = 'Women collection image';
      } else if (src.includes('/men/')) {
        description = 'Men collection image';
      } else if (src.includes('/premium/')) {
        description = 'Premium collection image';
      } else {
        description = 'Fashion collection image';
      }
      
      return {
        src: src,
        alt: img.alt || title,
        title: title,
        description: description
      };
    });

    this.currentIndex = startIndex;
    this.show();
  }

  open(images, startIndex = 0) {
    this.images = images;
    this.currentIndex = startIndex;
    this.show();
  }

  show() {
    if (this.images.length === 0) return;

    // Show viewer
    this.viewerElement.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scroll

    // Show current image
    this.showCurrentImage();

    // Update navigation buttons visibility
    this.updateNavigationButtons();
  }

  close() {
    this.viewerElement.classList.remove('active');
    document.body.style.overflow = ''; // Restore background scroll
  }

  showCurrentImage() {
    const image = this.images[this.currentIndex];
    if (!image) return;

    const viewerImg = this.viewerElement.querySelector('.viewer-image');
    const loading = this.viewerElement.querySelector('.viewer-loading');
    const currentIndexSpan = this.viewerElement.querySelector('.current-index');
    const totalImagesSpan = this.viewerElement.querySelector('.total-images');

    // Show loading
    loading.style.display = 'flex';
    viewerImg.style.opacity = '0';

    // Load image
    const tempImg = new Image();
    tempImg.onload = () => {
      viewerImg.src = image.src;
      viewerImg.alt = image.alt;
      currentIndexSpan.textContent = this.currentIndex + 1;
      totalImagesSpan.textContent = this.images.length;

      // Hide loading, show image with fade-in
      loading.style.display = 'none';
      viewerImg.style.opacity = '1';
    };

    tempImg.onerror = () => {
      loading.style.display = 'none';
      viewerImg.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5JbWFnZSBOb3QgRm91bmQ8L3RleHQ+PC9zdmc+';
      viewerImg.style.opacity = '1';
    };

    tempImg.src = image.src;
  }

  next() {
    if (this.currentIndex < this.images.length - 1) {
      this.currentIndex++;
      this.showCurrentImage();
      this.updateNavigationButtons();
    }
  }

  previous() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.showCurrentImage();
      this.updateNavigationButtons();
    }
  }

  updateNavigationButtons() {
    const prevBtn = this.viewerElement.querySelector('.viewer-prev');
    const nextBtn = this.viewerElement.querySelector('.viewer-next');

    // Hide/show previous button
    prevBtn.style.display = this.currentIndex === 0 ? 'none' : 'flex';

    // Hide/show next button
    nextBtn.style.display = this.currentIndex === this.images.length - 1 ? 'none' : 'flex';
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.imageViewer = new ImageViewer();
});

// Re-attach listeners when gallery is updated (for dynamic content)
const originalFetch = window.fetch;
window.fetch = function(...args) {
  return originalFetch.apply(this, args).then(response => {
    // Re-attach listeners after gallery updates
    setTimeout(() => {
      if (window.imageViewer) {
        window.imageViewer.attachGalleryListeners();
      }
    }, 100);
    return response;
  });
};
