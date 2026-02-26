const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Sheik123',
  database: process.env.DB_NAME || 'crew_connect_360',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function initDB() {
  try {
    // First, connect without a specific database to create it if it doesn't exist
    const systemConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Sheik123'
    });

    await systemConnection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'crew_connect_360'}\``);
    await systemConnection.end();

    const connection = await pool.getConnection();

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role ENUM('customer', 'worker') NOT NULL,
        name VARCHAR(255),
        phone VARCHAR(20) UNIQUE,
        email VARCHAR(255) UNIQUE,
        password VARCHAR(255),
        experience VARCHAR(50),
        team_size INT DEFAULT 1,
        team_name VARCHAR(255),
        event_types VARCHAR(500),
        photo_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create posts table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        worker_id INT DEFAULT NULL,
        event_type VARCHAR(100),
        event_timing VARCHAR(100),
        location VARCHAR(255),
        status ENUM('open', 'accepted', 'completed') DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES users(id),
        FOREIGN KEY (worker_id) REFERENCES users(id)
      )
    `);

    connection.release();
    console.log('Database initialized successfully');
  } catch (err) {
    if (err.code === 'ER_BAD_DB_ERROR') {
      console.error(`Database '${process.env.DB_NAME || 'crew_connect_360'}' does not exist. Please create it first.`);
    } else {
      console.error('Error initializing database:', err);
    }
  }
}

initDB();

module.exports = pool;
