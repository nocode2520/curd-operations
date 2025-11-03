# Database Setup and Table/Collection Creation

This document explains how tables (SQL databases) and collections (MongoDB) are created automatically in this application.

## Overview

The application handles database and table/collection creation differently for each database type:

### 1. **MongoDB** (NoSQL)

**How it works:**
- MongoDB uses **collections** instead of tables
- Collections are created **automatically** when you first insert a document
- The schema is defined in `backend/models/itemModel.js` using Mongoose
- When you save a document using `item.save()`, MongoDB automatically creates the collection if it doesn't exist

**Code Location:**
```javascript
// backend/models/itemModel.js
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true }
}, { timestamps: true });

const Item = mongoose.model('Item', itemSchema);
```

**What happens:**
1. When the server connects to MongoDB, it connects to the database (created automatically if it doesn't exist)
2. When you create your first item using `new Item(data)` and `item.save()`, MongoDB:
   - Creates the collection named `items` (pluralized from model name `Item`)
   - Stores the document with the schema structure

**Example:**
```javascript
const item = new Item({ name: "Test", description: "Test item" });
await item.save(); // Collection "items" is created automatically here
```

---

### 2. **MySQL** (SQL)

**How it works:**
- MySQL requires explicit table creation
- The table is created when the application connects to the database
- Uses `CREATE TABLE IF NOT EXISTS` to ensure the table exists

**Code Location:**
```javascript
// backend/config/database.js - connectMySQL() function
await connection.execute(`
  CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )
`);
```

**What happens:**
1. When the server starts, it connects to MySQL
2. Immediately after connection, it executes the `CREATE TABLE IF NOT EXISTS` statement
3. If the table doesn't exist, it's created with the specified structure
4. If the table already exists, nothing happens (safe to run multiple times)

**How it works:**
1. Connects to MySQL server without specifying a database
2. Creates the database using `CREATE DATABASE IF NOT EXISTS` if it doesn't exist
3. Connects to the specific database
4. Creates the `items` table if it doesn't exist

**No manual setup required!** The database is created automatically if it doesn't exist.

---

### 3. **PostgreSQL** (SQL)

**How it works:**
- PostgreSQL requires explicit table creation (similar to MySQL)
- The table is created when the application connects to the database
- Uses `CREATE TABLE IF NOT EXISTS` to ensure the table exists

**Code Location:**
```javascript
// backend/config/database.js - connectPostgreSQL() function
await client.query(`
  CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);
```

**How it works:**
1. Connects to PostgreSQL's default `postgres` database first
2. Checks if the target database exists in `pg_database` catalog
3. Creates the database if it doesn't exist
4. Connects to the target database
5. Creates the `items` table if it doesn't exist

**No manual setup required!** The database is created automatically if it doesn't exist.

**Technical Notes:**
- PostgreSQL uses `SERIAL` instead of `AUTO_INCREMENT` for auto-incrementing IDs
- Uses parameterized queries for safety

---

## Summary Table

| Database | Database Creation | Table/Collection Creation | When Created |
|----------|------------------|---------------------------|--------------|
| **MongoDB** | ✅ Automatic | ✅ Automatic | On first document insert |
| **MySQL** | ✅ Automatic | ✅ Automatic | On application startup |
| **PostgreSQL** | ✅ Automatic | ✅ Automatic | On application startup |

---

## Current Implementation Details

### MongoDB
- ✅ **Database created automatically** if it doesn't exist
- ✅ **Collection created automatically** on first document save
- ✅ Schema defined in Mongoose model

### MySQL
- ✅ **Database created automatically** if it doesn't exist (using `CREATE DATABASE IF NOT EXISTS`)
- ✅ **Table created automatically** on connection
- ✅ Uses `IF NOT EXISTS` to avoid errors
- ✅ Connects without database first, creates it, then connects to it

### PostgreSQL
- ✅ **Database created automatically** if it doesn't exist (checks `pg_database` catalog)
- ✅ **Table created automatically** on connection
- ✅ Uses `IF NOT EXISTS` to avoid errors
- ✅ Connects to default `postgres` database first, creates target database, then connects to it

---

## Recommendations

To make the application even more robust, you could:

1. **For MySQL/PostgreSQL**: Add database creation logic if it doesn't exist
2. **For all databases**: Add migration scripts for schema updates
3. **For production**: Use a proper migration tool like Knex.js or Sequelize

However, the current implementation works well for development and ensures tables are always available when the application starts.

