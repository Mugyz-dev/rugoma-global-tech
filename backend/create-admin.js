// create-admin.js
// Run this file ONCE to create the admin user in the database
// Command: node create-admin.js
// Safe to re-run - it deletes and recreates the admin user each time

const bcrypt = require('bcryptjs');
const db = require('./db');

async function createAdmin() {
  const username = 'admin';
  const password = 'admin123';

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Delete old admin if exists (so you can re-run this safely)
    await db.execute('DELETE FROM InventoryManager WHERE UserName = ?', [username]);

    // Insert fresh admin
    await db.execute(
      'INSERT INTO InventoryManager (UserName, Password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    console.log('');
    console.log('Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('');
    console.log('You can now start the server with: node server.js');
    process.exit(0);
  } catch (error) {
    console.log('Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdmin();
