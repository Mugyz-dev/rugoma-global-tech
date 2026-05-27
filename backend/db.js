// db.js - This file connects our backend to the MySQL database
// We use mysql2 package to talk to MySQL
// A "pool" means we keep a set of connections ready so the app is fast

const mysql = require('mysql2');

// These are the settings to connect to your MySQL database
// Change DB_PASSWORD to your actual MySQL password
const pool = mysql.createPool({
  host: 'localhost',       // Where MySQL is running (your computer)
  port: 3306,              // XAMPP MySQL runs on port 3306
  user: 'root',            // Your MySQL username
  password: '',            // Your MySQL password (leave empty for XAMPP default)
  database: 'Rugoma_Global_Tech_ltd', // The database we created in database.sql
  waitForConnections: true,
  connectionLimit: 10,     // Max 10 connections at the same time
  socketPath: '/opt/lampp/var/mysql/mysql.sock', // XAMPP socket path on Linux
});

// .promise() lets us use async/await instead of callbacks (cleaner code)
const db = pool.promise();

// Test the connection when the server starts
pool.getConnection((err, connection) => {
  if (err) {
    console.log('Database connection FAILED:', err.message);
  } else {
    console.log('Database connected successfully!');
    connection.release(); // Release the connection back to the pool
  }
});

// Export db so other files (server.js) can use it
module.exports = db;
