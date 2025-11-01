import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load .env from backend folder regardless of current working directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const {
  DB_HOST = '127.0.0.1',
  DB_PORT = '3306',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'festy_db',
} = process.env;

export let pool = null;

export async function initDb() {
  // Create database if it doesn't exist using a server-level connection
  const serverConn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true,
  });
  try {
    await serverConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  } finally {
    await serverConn.end();
  }

  // Now create a pool connected to the database
  pool = mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const conn = await pool.getConnection();
  try {
    // Users table for authentication
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        phone VARCHAR(50) NULL,
        address VARCHAR(255) NULL,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Customers table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NULL,
        address VARCHAR(255) NULL,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Vendors table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        service_type VARCHAR(100) NOT NULL,
        location VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NULL,
        email VARCHAR(255) NULL,
        rating FLOAT NOT NULL DEFAULT 0,
        orders_completed INT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Orders table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(32) PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        customer_id VARCHAR(32) NULL,
        customer_email VARCHAR(255) NULL,
        customer_phone VARCHAR(50) NULL,
        vendor_id VARCHAR(32) NULL,
        vendor_name VARCHAR(255) NULL,
        vendor_email VARCHAR(255) NULL,
        vendor_phone VARCHAR(50) NULL,
        event_type VARCHAR(100) NOT NULL,
        location VARCHAR(255) NOT NULL,
        date VARCHAR(50) NOT NULL,
        budget VARCHAR(100) NULL,
        details TEXT NULL,
        status VARCHAR(50) NOT NULL,
        review_rating INT NULL,
        review_comment TEXT NULL,
        created_at DATETIME NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Ensure new columns exist on existing deployments (compatibly)
    const [cols] = await conn.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'orders'`,
      [DB_NAME]
    );
    const existingCols = new Set(cols.map(c => c.COLUMN_NAME));
    if (!existingCols.has('customer_id')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN customer_id VARCHAR(32) NULL`);
    }
    if (!existingCols.has('customer_email')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN customer_email VARCHAR(255) NULL`);
    }
    if (!existingCols.has('customer_phone')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN customer_phone VARCHAR(50) NULL`);
    }
    if (!existingCols.has('vendor_id')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN vendor_id VARCHAR(32) NULL`);
    }
    if (!existingCols.has('vendor_name')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN vendor_name VARCHAR(255) NULL`);
    }
    if (!existingCols.has('vendor_email')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN vendor_email VARCHAR(255) NULL`);
    }
    if (!existingCols.has('vendor_phone')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN vendor_phone VARCHAR(50) NULL`);
    }
    if (!existingCols.has('review_rating')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN review_rating INT NULL`);
    }
    if (!existingCols.has('review_comment')) {
      await conn.query(`ALTER TABLE orders ADD COLUMN review_comment TEXT NULL`);
    }

    // Password reset tokens table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(32) NOT NULL,
        token VARCHAR(255) NOT NULL,
        expires_at DATETIME NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        created_at DATETIME NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_token (token),
        INDEX idx_expires (expires_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  } finally {
    conn.release();
  }
}

export async function query(sql, params) {
  if (!pool) throw new Error('Database not initialized. Call initDb() first.');
  const [rows] = await pool.execute(sql, params);
  return rows;
}
