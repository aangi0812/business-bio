# Business Bio - Professional Portfolio Website

A modern, professional business bio website with dynamic image gallery and admin management system built with Node.js, Express, and vanilla JavaScript.

## 🚀 Features

### Frontend (Public)
- **Modern Responsive Design** - Professional UI with Inter font and smooth animations
- **Dynamic Image Gallery** - Automatically displays uploaded images
- **Home Page** - Hero section with features and recent highlights
- **About Page** - Company information with statistics and core values
- **Gallery Page** - Complete image gallery with grid layout
- **Contact Page** - Contact information and functional contact form
- **Mobile Responsive** - Optimized for all devices

### Backend (Admin)
- **Secure Admin Login** - JWT-based authentication
- **Image Upload System** - Drag & drop image upload with validation
- **Gallery Management** - View, upload, and delete images
- **Statistics Dashboard** - Track uploads and storage usage
- **API Endpoints** - RESTful API for image management

## 📋 Requirements

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser

## 🛠️ Installation & Setup

### 1. Clone or Download the Project
```bash
# If using git
git clone <repository-url>
cd business-bio

# Or download and extract the files
cd business-bio
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

### 4. Access the Website
- **Public Website**: http://localhost:3000
- **Admin Login**: http://localhost:3000/admin-login.html
- **Admin Dashboard**: http://localhost:3000/admin-dashboard.html

## 🔐 Admin Credentials

**Username**: `admin`  
**Password**: `admin123`

⚠️ **Important**: Change the credentials in `server.js` for production use!

## 📁 Project Structure

```
business-bio/
├── server.js              # Node.js/Express backend server
├── package.json           # Node.js dependencies and scripts
├── uploads/               # Directory for uploaded images (auto-created)
├── index.html             # Home page
├── about.html             # About page
├── gallery.html           # Gallery page
├── contact.html           # Contact page
├── admin-login.html       # Admin login page
├── admin-dashboard.html   # Admin dashboard
├── style.css              # Main stylesheet
├── script.js              # Frontend JavaScript
└── README.md              # This file
```

## 🎨 Customization

### Changing Colors
Edit the CSS variables in `style.css`:
```css
:root {
  --primary-color: #0a8276;
  --secondary-color: #f39c12;
  /* ... other colors */
}
```

### Updating Content
- **Company Info**: Edit HTML files directly
- **Contact Details**: Update in `contact.html`
- **About Content**: Modify in `about.html`

### Admin Credentials
Change in `server.js`:
```javascript
const ADMIN_CREDENTIALS = {
  username: 'your-username',
  password: 'hashed-password' // Use bcrypt to hash
};
```

## 📡 API Endpoints

### Public
- `GET /api/images` - Get all uploaded images

### Admin (Requires Authentication)
- `POST /api/login` - Admin login
- `POST /api/upload` - Upload image
- `DELETE /api/images/:filename` - Delete image

## 🔧 Configuration Options

### Environment Variables
Create a `.env` file for production:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
```

### Upload Settings
Modify in `server.js`:
- File size limit (default: 5MB)
- Allowed file types
- Upload directory

## 🚀 Deployment

### Option 1: Vercel (Recommended)
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts

### Option 2: Heroku
1. Create `Procfile`: `web: node server.js`
2. Deploy to Heroku

### Option 3: DigitalOcean/AWS
Deploy as Node.js application with PM2:
```bash
npm install -g pm2
pm2 start server.js --name "business-bio"
```

## 🔒 Security Considerations

1. **Change Default Credentials**: Always change admin username/password
2. **Use HTTPS**: Enable SSL in production
3. **Environment Variables**: Store secrets in environment variables
4. **File Upload Limits**: Configure appropriate file size limits
5. **Input Validation**: Server validates all inputs

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill process on port 3000
sudo lsof -ti:3000 | xargs kill

# Or use different port
PORT=8080 npm start
```

**Images Not Loading**
- Check if `uploads/` directory exists
- Verify file permissions
- Check browser console for errors

**Admin Login Not Working**
- Verify server is running
- Check credentials in server.js
- Clear browser cache/cookies

**Upload Fails**
- Check file size (max 5MB)
- Verify file type (images only)
- Check server logs for errors

## 📱 Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Email: support@businessbio.com

---

**Built with ❤️ using Node.js, Express, and modern web technologies**
