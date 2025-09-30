# Database Setup

## Prerequisites
- MySQL server running
- User with CREATE DATABASE privileges

## Setup Instructions

1. **Create the database and tables:**
   ```bash
   mysql -u root -p < schema.sql
   ```

2. **Load sample data (optional):**
   ```bash
   mysql -u root -p < sample_data.sql
   ```

## Database Configuration

Update the database connection settings in `/server/config/database.php`:

```php
private $host = 'localhost';        // Database host
private $database = 'list_manager'; // Database name
private $username = 'root';         // Database username
private $password = '';             // Database password
```

## Database Schema

### Tables

#### `lists`
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `name` (VARCHAR(255), NOT NULL)
- `description` (TEXT)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)

#### `list_items`
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `list_id` (INT, NOT NULL, FOREIGN KEY)
- `content` (TEXT, NOT NULL)
- `position` (INT, NOT NULL, DEFAULT 0)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)

The `list_items` table has a foreign key constraint that automatically deletes items when their parent list is deleted (CASCADE DELETE).