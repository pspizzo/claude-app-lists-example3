# List Manager Application

A full-stack web application for managing lists and list items with drag-and-drop reordering functionality.

## Features

### Frontend
- **Modern Web Interface**: Clean, responsive design built with vanilla JavaScript and SASS
- **List Management**: Create, view, and delete lists
- **Item Management**: Add, delete, and reorder items within lists
- **Drag & Drop**: Intuitive drag-and-drop reordering using SortableJS
- **Real-time Updates**: Immediate feedback with toast notifications
- **Responsive Design**: Works on desktop and mobile devices

### Backend
- **REST API**: PHP-based API with clean endpoints
- **Database**: MySQL storage with proper relationships and constraints
- **CORS Support**: Ready for cross-origin requests
- **Error Handling**: Comprehensive error responses

## Project Structure

```
├── src/                          # Source files
│   ├── js/
│   │   ├── main.js              # Application entry point
│   │   ├── api.js               # REST API client
│   │   ├── lists.js             # List management UI
│   │   ├── items.js             # Item management UI
│   │   └── utils.js             # Utility functions
│   └── scss/
│       └── main.scss            # SASS styles
├── server/                       # Backend API
│   ├── api/                     # PHP API code
│   │   ├── index.php            # Main router
│   │   ├── .htaccess            # Apache config
│   │   ├── config/
│   │   │   └── database.php     # Database connection
│   │   └── controllers/
│   │       ├── ListController.php
│   │       └── ListItemController.php
│   └── README.md
├── database/                     # Database schema and setup
│   ├── schema.sql
│   ├── sample_data.sql
│   └── README.md
├── dist/                        # Built/bundled files (generated)
├── index.html                   # Main HTML template
├── package.json                 # NPM configuration
├── vite.config.js              # Vite bundler configuration
└── README.md                   # This file
```

## Requirements

- **Frontend Development**: Node.js 16+, npm
- **Backend Runtime**: PHP 7.4+, MySQL 5.7+, Apache with mod_rewrite
- **Modern Browser**: Chrome, Firefox, Safari, Edge (ES6+ support)

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

```bash
cd database
mysql -u root -p < schema.sql
mysql -u root -p < sample_data.sql  # Optional: sample data
```

### 3. Configure Database

Update database credentials in `server/api/config/database.php`:

```php
private $host = 'localhost';
private $database = 'list_manager';
private $username = 'your_username';
private $password = 'your_password';
```

## Development

### Frontend Development Server

```bash
npm run dev
```

This starts Vite dev server at `http://localhost:3000` with:
- Hot module reloading
- SASS compilation
- API proxy to `localhost:8080` (for backend)

### Backend Development

Set up a local PHP server for the API:

```bash
# Option 1: PHP built-in server
cd server/api
php -S localhost:8080

# Option 2: Apache/XAMPP
# Copy server/api/ to your Apache htdocs/api/ directory
```

## Production Build

### Build Everything

```bash
npm run build
```

This creates a `dist/` folder with:
- Minified and bundled frontend files
- Complete backend API files
- Ready for deployment

### Deploy to Server

1. **Upload dist/ folder** to your web server
2. **Set up Apache** with mod_rewrite enabled
3. **Configure database** connection in `dist/api/config/database.php`
4. **Set permissions** as needed for PHP files

Example Apache setup:
```bash
# If your web root is /var/www/html
cp -r dist/* /var/www/html/
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lists` | Get all lists |
| GET | `/api/lists/{id}` | Get specific list with items |
| POST | `/api/lists` | Create new list |
| DELETE | `/api/lists/{id}` | Delete list |
| GET | `/api/lists/{id}/items` | Get all items in list |
| POST | `/api/lists/{id}/items` | Add item to list |
| DELETE | `/api/lists/{id}/items/{item_id}` | Delete item |
| POST | `/api/lists/{id}/items/reorder` | Reorder items |

## Development Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run copy-server` - Copy server files to dist
- `npm run build-full` - Full build with confirmation message

## Technologies Used

### Frontend
- **Vanilla JavaScript** (ES6+ modules)
- **SASS** for styling
- **Vite** for bundling and development
- **SortableJS** for drag-and-drop functionality

### Backend
- **PHP** with PDO for database access
- **MySQL** for data storage
- **Apache** with mod_rewrite for URL routing

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## License

MIT License - see LICENSE file for details.