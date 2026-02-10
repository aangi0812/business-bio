const express = require('express');
const multer = require('multer');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs-extra');
const { promisify } = require('util');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Create uploads directory if it doesn't exist
const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.ensureDirSync(UPLOADS_DIR);

// Create category directories
const CATEGORIES = ['kids', 'women', 'men', 'general'];
CATEGORIES.forEach(category => {
  const categoryDir = path.join(UPLOADS_DIR, category);
  fs.ensureDirSync(categoryDir);
});

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Hidden feature password (in production, use environment variable)
const HIDDEN_FEATURE_PASSWORD = process.env.HIDDEN_FEATURE_PASSWORD || 'hidden123';

// Admin credentials (in production, use database)
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: '$2a$10$bwCmhoAXm9N0EvVn13BkOONx6j5Kyo6H7qYD7/TP4bTPcSsXnICMi' // 'admin123' hashed
};

// Configure Multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Use a temporary directory first, then move based on category
    const tempDir = path.join(UPLOADS_DIR, 'temp');
    fs.ensureDirSync(tempDir);
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'image-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// API Routes

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    // Check credentials
    if (username !== ADMIN_CREDENTIALS.username) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare password
    const isValidPassword = await bcrypt.compare(password, ADMIN_CREDENTIALS.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { username: ADMIN_CREDENTIALS.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, message: 'Login successful' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all images (with optional category filter)
app.get('/api/images', (req, res) => {
  try {
    const { category } = req.query;
    let images = [];
    
    console.log('API: Getting images for category:', category || 'all');
    
    if (category && CATEGORIES.includes(category)) {
      // Get images from specific category
      const categoryDir = path.join(UPLOADS_DIR, category);
      console.log('API: Checking category directory:', categoryDir);
      console.log('API: Directory exists:', fs.existsSync(categoryDir));
      
      if (fs.existsSync(categoryDir)) {
        const files = fs.readdirSync(categoryDir);
        console.log('API: Files in category:', files);
        
        images = files
          .filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
          })
          .map(file => ({
            filename: file,
            path: `/uploads/${category}/${file}`,
            category: category,
            uploadedAt: fs.statSync(path.join(categoryDir, file)).mtime
          }))
          .sort((a, b) => b.uploadedAt - a.uploadedAt);
      }
    } else {
      // Get all images from all categories
      CATEGORIES.forEach(cat => {
        const categoryDir = path.join(UPLOADS_DIR, cat);
        console.log(`API: Checking ${cat} directory:`, categoryDir);
        console.log(`API: ${cat} directory exists:`, fs.existsSync(categoryDir));
        
        if (fs.existsSync(categoryDir)) {
          const files = fs.readdirSync(categoryDir);
          console.log(`API: Files in ${cat}:`, files);
          
          const categoryImages = files
            .filter(file => {
              const ext = path.extname(file).toLowerCase();
              return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
            })
            .map(file => ({
              filename: file,
              path: `/uploads/${cat}/${file}`,
              category: cat,
              uploadedAt: fs.statSync(path.join(categoryDir, file)).mtime
            }));
          images = images.concat(categoryImages);
        }
      });
      
      // Sort by upload date
      images.sort((a, b) => b.uploadedAt - a.uploadedAt);
    }

    console.log('API: Returning images:', images.length);
    res.json(images);
  } catch (error) {
    console.error('Error reading images:', error);
    res.status(500).json({ message: 'Error loading images' });
  }
});

// Get categories with image counts
app.get('/api/categories', (req, res) => {
  try {
    const categories = CATEGORIES.map(cat => {
      const categoryDir = path.join(UPLOADS_DIR, cat);
      let count = 0;
      
      if (fs.existsSync(categoryDir)) {
        const files = fs.readdirSync(categoryDir);
        count = files.filter(file => {
          const ext = path.extname(file).toLowerCase();
          return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
        }).length;
      }
      
      return {
        name: cat,
        count: count,
        displayName: cat.charAt(0).toUpperCase() + cat.slice(1)
      };
    });
    
    res.json(categories);
  } catch (error) {
    console.error('Error reading categories:', error);
    res.status(500).json({ message: 'Error loading categories' });
  }
});

// Hidden feature authentication
app.post('/api/hidden-auth', (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: 'Password required' });
    }
    
    if (password === HIDDEN_FEATURE_PASSWORD) {
      // Generate a temporary token for hidden features
      const token = jwt.sign(
        { hiddenAccess: true, timestamp: Date.now() },
        JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      res.json({ 
        token: token, 
        message: 'Hidden features unlocked!',
        expiresAt: new Date(Date.now() + 3600000).toISOString()
      });
    } else {
      res.status(401).json({ message: 'Invalid password' });
    }
  } catch (error) {
    console.error('Hidden auth error:', error);
    res.status(500).json({ message: 'Authentication error' });
  }
});

// Middleware to verify hidden feature access
const authenticateHiddenAccess = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required for hidden features' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err || !user.hiddenAccess) {
      return res.status(403).json({ message: 'Invalid or expired hidden access token' });
    }
    req.user = user;
    next();
  });
};

// Hidden feature endpoint - premium images
app.get('/api/premium-images', authenticateHiddenAccess, (req, res) => {
  try {
    // This is a hidden feature that requires password
    const premiumImages = [
      {
        filename: 'premium-1.jpg',
        path: '/uploads/premium/premium-1.jpg',
        category: 'premium',
        title: 'Exclusive Collection 1',
        description: 'Premium fashion item from our exclusive collection'
      },
      {
        filename: 'premium-2.jpg', 
        path: '/uploads/premium/premium-2.jpg',
        category: 'premium',
        title: 'Exclusive Collection 2',
        description: 'Limited edition premium fashion item'
      }
    ];
    
    res.json(premiumImages);
  } catch (error) {
    console.error('Error loading premium images:', error);
    res.status(500).json({ message: 'Error loading premium images' });
  }
});

// Upload image (protected route)
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const category = req.body.category || 'general';
    const filename = req.file.filename;
    
    // Validate category
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    // Create target category directory
    const targetDir = path.join(UPLOADS_DIR, category);
    fs.ensureDirSync(targetDir);

    // Move file from temp to category directory
    const tempPath = req.file.path;
    const targetPath = path.join(targetDir, filename);
    
    // Move the file
    fs.moveSync(tempPath, targetPath);
    
    // Clean up temp directory if empty
    try {
      const tempDir = path.join(UPLOADS_DIR, 'temp');
      if (fs.existsSync(tempDir)) {
        const files = fs.readdirSync(tempDir);
        if (files.length === 0) {
          fs.rmdirSync(tempDir);
        }
      }
    } catch (err) {
      console.log('Temp directory cleanup failed:', err.message);
    }

    console.log(`Upload: ${filename} moved to ${category} directory`);

    res.json({
      message: 'Image uploaded successfully',
      filename: filename,
      category: category,
      path: `/uploads/${category}/${filename}`
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading image' });
  }
});

// Delete image (protected route)
app.delete('/api/images/:category/:filename', authenticateToken, (req, res) => {
  try {
    const { category, filename } = req.params;
    
    // Validate category
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }
    
    const filePath = path.join(UPLOADS_DIR, category, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Image not found' });
    }

    // Delete file
    fs.unlinkSync(filePath);
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting image' });
  }
});

// Serve uploaded files
app.use('/uploads', express.static(UPLOADS_DIR));

// Also serve individual category directories
app.use('/uploads/kids', express.static(path.join(UPLOADS_DIR, 'kids')));
app.use('/uploads/women', express.static(path.join(UPLOADS_DIR, 'women')));
app.use('/uploads/men', express.static(path.join(UPLOADS_DIR, 'men')));
app.use('/uploads/general', express.static(path.join(UPLOADS_DIR, 'general')));

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large (max 5MB)' });
    }
  }
  
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({ message: error.message });
  }

  console.error('Server error:', error);
  res.status(500).json({ message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Business Bio Server running on http://localhost:${PORT}`);
  console.log(`📁 Uploads directory: ${UPLOADS_DIR}`);
  console.log(`👤 Admin login: username: admin, password: admin123`);
});
