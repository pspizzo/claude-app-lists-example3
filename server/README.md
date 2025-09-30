# List Management REST API

A PHP REST API for managing lists and list items with MySQL database backend.

## Features

- **Lists Management:**
  - Create new lists
  - View all lists
  - View individual list with items
  - Delete lists (cascades to items)

- **List Items Management:**
  - Add items to lists
  - View all items in a list
  - Delete items from lists
  - Reorder items within lists

## Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache web server with mod_rewrite enabled

## Project Structure

```
server/
├── api/                    # Main API code (deploy this folder to /api on server)
│   ├── index.php          # Main API router
│   ├── .htaccess          # Apache URL rewriting configuration
│   ├── config/
│   │   └── database.php   # Database connection class
│   └── controllers/
│       ├── ListController.php     # Lists management
│       └── ListItemController.php # List items management
└── README.md              # This file
```

## Installation

1. **Setup Database:**
   ```bash
   cd ../database
   mysql -u root -p < schema.sql
   mysql -u root -p < sample_data.sql  # Optional: load sample data
   ```

2. **Configure Database Connection:**
   Update `api/config/database.php` with your database credentials.

3. **Deploy to Apache:**
   - Copy the `server/api` folder to your Apache document root as `/api`
   - Ensure mod_rewrite is enabled
   - The `.htaccess` file handles URL routing

   **Example deployment:**
   ```bash
   # If your web root is /var/www/html
   cp -r server/api /var/www/html/api
   ```

## API Endpoints

### Lists

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lists` | Get all lists |
| GET | `/api/lists/{id}` | Get specific list with items |
| POST | `/api/lists` | Create new list |
| DELETE | `/api/lists/{id}` | Delete list |

### List Items

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lists/{id}/items` | Get all items in list |
| POST | `/api/lists/{id}/items` | Add item to list |
| DELETE | `/api/lists/{id}/items/{item_id}` | Delete item from list |
| POST | `/api/lists/{id}/items/reorder` | Reorder items in list |

## Request/Response Examples

### Create a List
```bash
POST /api/lists
Content-Type: application/json

{
  "name": "Shopping List",
  "description": "Weekly groceries"
}
```

### Add Item to List
```bash
POST /api/lists/1/items
Content-Type: application/json

{
  "content": "Buy milk"
}
```

### Reorder Items
```bash
POST /api/lists/1/items/reorder
Content-Type: application/json

{
  "item_orders": [
    {"id": 3, "position": 1},
    {"id": 1, "position": 2},
    {"id": 2, "position": 3}
  ]
}
```

## Response Format

All responses follow this format:
```json
{
  "success": true,
  "data": { ... },
  "error": "Error message if success is false"
}
```

## CORS Support

The API includes CORS headers to allow cross-origin requests from web applications.