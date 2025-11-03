const mongoose = require('mongoose');
const mysql = require('mysql2/promise');
const { Client } = require('pg');
const logger = require('../utils/logger');

let dbType = process.env.DB_TYPE || 'mongodb';
let connection = null;

// MongoDB Connection
async function connectMongoDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskcrud';
  await mongoose.connect(mongoUri);
  logger.info('Connected to MongoDB', 'database.js', 'connectMongoDB', 11);
  return mongoose.connection;
}

// MySQL Connection
async function connectMySQL() {
  const config = {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'taskcrud',
    port: process.env.MYSQL_PORT || 3306
  };
  
  // First, connect without database to create it if it doesn't exist
  const dbName = config.database;
  delete config.database;
  
  const tempConnection = await mysql.createConnection(config);
  
  // Create database if it doesn't exist
  await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await tempConnection.end();
  
  // Now connect to the specific database
  config.database = dbName;
  connection = await mysql.createConnection(config);
  logger.info('Connected to MySQL', 'database.js', 'connectMySQL', 29);
  
  // Create items table if not exists
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  logger.info('MySQL table "items" ready', 'database.js', 'connectMySQL', 41);
  
  return connection;
}

// PostgreSQL Connection
async function connectPostgreSQL() {
  const dbName = process.env.POSTGRES_DATABASE || 'taskcrud';
  
  // First, connect to default 'postgres' database to create the target database if needed
  const adminClient = new Client({
    host: process.env.POSTGRES_HOST || 'localhost',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: 'postgres', // Connect to default database first
    port: process.env.POSTGRES_PORT || 5432
  });
  
  await adminClient.connect();
  
  // Check if database exists, create if it doesn't
  const result = await adminClient.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [dbName]
  );
  
  if (result.rows.length === 0) {
    // Use parameterized query with quote_ident to safely handle database names
    await adminClient.query(`CREATE DATABASE "${dbName}"`);
    logger.info(`PostgreSQL database "${dbName}" created`, 'database.js', 'connectPostgreSQL', 80);
  }
  
  await adminClient.end();
  
  // Now connect to the target database
  const client = new Client({
    host: process.env.POSTGRES_HOST || 'localhost',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: dbName,
    port: process.env.POSTGRES_PORT || 5432
  });
  
  await client.connect();
  logger.info('Connected to PostgreSQL', 'database.js', 'connectPostgreSQL', 72);
  
  // Create items table if not exists
  await client.query(`
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  logger.info('PostgreSQL table "items" ready', 'database.js', 'connectPostgreSQL', 85);
  
  connection = client;
  return client;
}

// Main connect function
async function connect() {
  try {
    switch (dbType.toLowerCase()) {
      case 'mongodb':
        return await connectMongoDB();
      case 'mysql':
        return await connectMySQL();
      case 'postgres':
      case 'postgresql':
        return await connectPostgreSQL();
      default:
        logger.warn(`Unknown DB_TYPE: ${dbType}, defaulting to MongoDB`, 'database.js', 'connect', 97);
        return await connectMongoDB();
    }
  } catch (error) {
    logger.error(`Database connection error: ${error.message}`, 'database.js', 'connect', 108);
    throw error;
  }
}

function getConnection() {
  return connection;
}

function getDbType() {
  return dbType;
}

module.exports = {
  connect,
  getConnection,
  getDbType
};

