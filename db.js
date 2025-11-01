import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load .env from backend folder regardless of current working directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const {
  DB_HOST = '127.0.0.1',
  DB_PORT = '5432',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'festlydb',
} = process.env;

export let pool = null;

export async function initDb() {
  // Create pool connected to the database
  pool = new Pool({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  const client = await pool.connect();
  try {
    // Users table for authentication
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        phone VARCHAR(50) NULL,
        address VARCHAR(255) NULL,
        created_at TIMESTAMP NOT NULL
      );
    `);

    // Customers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NULL,
        address VARCHAR(255) NULL,
        created_at TIMESTAMP NOT NULL
      );
    `);

    // Vendors table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        service_type VARCHAR(100) NOT NULL,
        location VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NULL,
        email VARCHAR(255) NULL,
        rating FLOAT NOT NULL DEFAULT 0,
        orders_completed INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL
      );
    `);

    // Orders table
    await client.query(`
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
        created_at TIMESTAMP NOT NULL
      );
    `);

    // Check and add columns if they don't exist (PostgreSQL compatible)
    const checkColumn = async (table, column) => {
      const res = await client.query(
        `SELECT column_name FROM information_schema.columns WHERE table_name=$1 AND column_name=$2`,
        [table, column]
      );
      return res.rows.length > 0;
    };

    // Add missing columns to orders table
    const ordersColumns = [
      { name: 'customer_id', type: 'VARCHAR(32) NULL' },
      { name: 'customer_email', type: 'VARCHAR(255) NULL' },
      { name: 'customer_phone', type: 'VARCHAR(50) NULL' },
      { name: 'vendor_id', type: 'VARCHAR(32) NULL' },
      { name: 'vendor_name', type: 'VARCHAR(255) NULL' },
      { name: 'vendor_email', type: 'VARCHAR(255) NULL' },
      { name: 'vendor_phone', type: 'VARCHAR(50) NULL' },
      { name: 'review_rating', type: 'INT NULL' },
      { name: 'review_comment', type: 'TEXT NULL' },
    ];

    for (const col of ordersColumns) {
      if (!(await checkColumn('orders', col.name))) {
        await client.query(`ALTER TABLE orders ADD COLUMN ${col.name} ${col.type}`);
      }
    }

    // Password reset tokens table
    await client.query(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(32) NOT NULL,
        token VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL
      );
    `);

    // Create indexes if they don't exist
    await client.query(`CREATE INDEX IF NOT EXISTS idx_token ON password_reset_tokens(token)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_expires ON password_reset_tokens(expires_at)`);

  } finally {
    client.release();
  }
}

export async function query(sql, params) {
  if (!pool) throw new Error('Database not initialized. Call initDb() first.');
  
  // Convert MySQL ? placeholders to PostgreSQL $1, $2, etc.
  let pgSql = sql;
  let paramIndex = 1;
  while (pgSql.includes('?')) {
    pgSql = pgSql.replace('?', `$${paramIndex}`);
    paramIndex++;
  }
  
  const result = await pool.query(pgSql, params);
  return result.rows;
}

