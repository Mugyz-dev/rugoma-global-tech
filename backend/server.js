// server.js - This is the main backend file
// It handles all the API routes (URLs) that the frontend will call
// Think of this as the "brain" of our backend

const express = require('express');   // Express helps us create a web server easily
const cors = require('cors');         // CORS allows our React frontend to talk to this backend
const bcrypt = require('bcryptjs');   // bcrypt is used to hash (encrypt) passwords safely
const jwt = require('jsonwebtoken');  // JWT creates secure tokens for login sessions
const db = require('./db');           // Our database connection from db.js

const app = express();   // Create the Express app
const PORT = 5000;       // The port our server will run on

// ===================== MIDDLEWARE =====================
// Middleware runs before every request

// Allow requests from our React app running on port 3000
app.use(cors({ origin: 'http://localhost:3000' }));

// Allow the server to read JSON data sent from the frontend
app.use(express.json());

// Secret key used to sign JWT tokens - in real projects use a long random string
const JWT_SECRET = 'rugoma_secret_key_2024';

// ===================== AUTH MIDDLEWARE =====================
// This function checks if the user is logged in before allowing access to protected routes
function verifyToken(req, res, next) {
  // The token is sent in the request header like: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Get the token part after "Bearer "

  if (!token) {
    return res.status(401).json({ message: 'No token. Please login first.' });
  }

  // Verify the token is valid and not expired
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token. Please login again.' });
    }
    req.user = user; // Attach user info to the request
    next();          // Continue to the actual route
  });
}

// ===================== AUTH ROUTES =====================

// POST /api/auth/login - Login route
// The frontend sends username and password, we check them and return a token
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  // Make sure both fields are provided
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    // Look for the user in the database
    const [rows] = await db.execute(
      'SELECT * FROM InventoryManager WHERE UserName = ?',
      [username]
    );

    // If no user found with that username
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const user = rows[0];

    // Compare the password the user typed with the hashed password in the database
    const passwordMatch = await bcrypt.compare(password, user.Password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    // Create a JWT token that expires in 8 hours
    const token = jwt.sign(
      { id: user.InventoryManagerId, username: user.UserName },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Send the token back to the frontend
    res.json({ token, username: user.UserName, message: 'Login successful!' });

  } catch (error) {
    console.log('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// POST /api/auth/setup - Create the first admin user (run once to set up)
// Visit: POST http://localhost:5000/api/auth/setup with { "username": "admin", "password": "admin123" }
app.post('/api/auth/setup', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    // Hash the password before saving (never save plain text passwords!)
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute(
      'INSERT INTO InventoryManager (UserName, Password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    res.status(201).json({ message: `User "${username}" created successfully!` });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username already exists.' });
    }
    res.status(500).json({ message: 'Server error.' });
  }
});

// ===================== PRODUCTS ROUTES =====================
// All routes below require the user to be logged in (verifyToken middleware)

// GET /api/products - Get all products
app.get('/api/products', verifyToken, async (req, res) => {
  try {
    const [products] = await db.execute('SELECT * FROM Products ORDER BY ProductCode');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products.' });
  }
});

// POST /api/products - Add a new product
app.post('/api/products', verifyToken, async (req, res) => {
  const { ProductCode, ProductName } = req.body;

  if (!ProductCode || !ProductName) {
    return res.status(400).json({ message: 'ProductCode and ProductName are required.' });
  }

  try {
    await db.execute(
      'INSERT INTO Products (ProductCode, ProductName) VALUES (?, ?)',
      [ProductCode, ProductName]
    );
    res.status(201).json({ message: 'Product added successfully!' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Product code already exists.' });
    }
    res.status(500).json({ message: 'Failed to add product.' });
  }
});

// PUT /api/products/:code - Update a product name
app.put('/api/products/:code', verifyToken, async (req, res) => {
  const { code } = req.params;
  const { ProductName } = req.body;

  if (!ProductName) {
    return res.status(400).json({ message: 'ProductName is required.' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE Products SET ProductName = ? WHERE ProductCode = ?',
      [ProductName, code]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product updated successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product.' });
  }
});

// DELETE /api/products/:code - Delete a product
app.delete('/api/products/:code', verifyToken, async (req, res) => {
  const { code } = req.params;

  try {
    const [result] = await db.execute(
      'DELETE FROM Products WHERE ProductCode = ?',
      [code]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product. It may have stock records.' });
  }
});

// ===================== INCOMING STOCK ROUTES (Stock In / Purchases) =====================

// GET /api/incoming - Get all incoming stock records
app.get('/api/incoming', verifyToken, async (req, res) => {
  try {
    // JOIN with Products table to also get the product name
    const [rows] = await db.execute(`
      SELECT i.Id, i.ProductCode, p.ProductName, i.DateTime, 
             i.Quantity, i.UnitPrice, i.TotalPrice
      FROM IncomingProduct i
      JOIN Products p ON i.ProductCode = p.ProductCode
      ORDER BY i.DateTime DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch incoming stock.' });
  }
});

// POST /api/incoming - Add a new incoming stock record
app.post('/api/incoming', verifyToken, async (req, res) => {
  const { ProductCode, Quantity, UnitPrice } = req.body;

  if (!ProductCode || !Quantity || !UnitPrice) {
    return res.status(400).json({ message: 'ProductCode, Quantity, and UnitPrice are required.' });
  }

  // Calculate total price automatically
  const TotalPrice = Quantity * UnitPrice;

  try {
    await db.execute(
      'INSERT INTO IncomingProduct (ProductCode, Quantity, UnitPrice, TotalPrice) VALUES (?, ?, ?, ?)',
      [ProductCode, Quantity, UnitPrice, TotalPrice]
    );
    res.status(201).json({ message: 'Stock added successfully!', TotalPrice });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add stock.' });
  }
});

// ===================== OUTGOING STOCK ROUTES (Stock Out / Sales) =====================

// GET /api/outgoing - Get all outgoing stock records
app.get('/api/outgoing', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT o.Id, o.ProductCode, p.ProductName, o.DateTime,
             o.Quantity, o.UnitPrice, o.TotalPrice
      FROM OutgoingProduct o
      JOIN Products p ON o.ProductCode = p.ProductCode
      ORDER BY o.DateTime DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch outgoing stock.' });
  }
});

// POST /api/outgoing - Add a new outgoing stock record (sale)
app.post('/api/outgoing', verifyToken, async (req, res) => {
  const { ProductCode, Quantity, UnitPrice } = req.body;

  if (!ProductCode || !Quantity || !UnitPrice) {
    return res.status(400).json({ message: 'ProductCode, Quantity, and UnitPrice are required.' });
  }

  const TotalPrice = Quantity * UnitPrice;

  try {
    // Check available stock before allowing the sale
    const [[stock]] = await db.execute(
      `SELECT 
        COALESCE(SUM(i.Quantity), 0) - COALESCE(SUM(o.Quantity), 0) AS AvailableStock
       FROM Products p
       LEFT JOIN IncomingProduct i ON p.ProductCode = i.ProductCode
       LEFT JOIN OutgoingProduct o ON p.ProductCode = o.ProductCode
       WHERE p.ProductCode = ?
       GROUP BY p.ProductCode`,
      [ProductCode]
    );

    if (!stock || stock.AvailableStock < Quantity) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${stock ? stock.AvailableStock : 0}`,
      });
    }

    await db.execute(
      'INSERT INTO OutgoingProduct (ProductCode, Quantity, UnitPrice, TotalPrice) VALUES (?, ?, ?, ?)',
      [ProductCode, Quantity, UnitPrice, TotalPrice]
    );
    res.status(201).json({ message: 'Sale recorded successfully!', TotalPrice });
  } catch (error) {
    res.status(500).json({ message: 'Failed to record sale.' });
  }
});

// ===================== REPORTS ROUTE =====================

// GET /api/reports - Get full report data
// This combines data from all tables to show:
// - Total sales value
// - Available stock per product (incoming - outgoing)
app.get('/api/reports', verifyToken, async (req, res) => {
  try {
    // Get total sales (sum of all outgoing totals)
    const [salesResult] = await db.execute(
      'SELECT COALESCE(SUM(TotalPrice), 0) AS TotalSales FROM OutgoingProduct'
    );

    // Get total purchases value
    const [purchaseResult] = await db.execute(
      'SELECT COALESCE(SUM(TotalPrice), 0) AS TotalPurchases FROM IncomingProduct'
    );

    // Get available stock per product
    // Available = Total Incoming Quantity - Total Outgoing Quantity
    const [stockRows] = await db.execute(`
      SELECT 
        p.ProductCode,
        p.ProductName,
        COALESCE(SUM(i.Quantity), 0) AS TotalIn,
        COALESCE(SUM(o.Quantity), 0) AS TotalOut,
        COALESCE(SUM(i.Quantity), 0) - COALESCE(SUM(o.Quantity), 0) AS AvailableStock,
        COALESCE(SUM(o.TotalPrice), 0) AS ProductSales
      FROM Products p
      LEFT JOIN IncomingProduct i ON p.ProductCode = i.ProductCode
      LEFT JOIN OutgoingProduct o ON p.ProductCode = o.ProductCode
      GROUP BY p.ProductCode, p.ProductName
      ORDER BY p.ProductCode
    `);

    res.json({
      TotalSales: salesResult[0].TotalSales,
      TotalPurchases: purchaseResult[0].TotalPurchases,
      StockReport: stockRows,
    });

  } catch (error) {
    console.log('Report error:', error.message);
    res.status(500).json({ message: 'Failed to generate report.' });
  }
});

// ===================== START SERVER =====================
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Available routes:');
  console.log('  POST /api/auth/login');
  console.log('  POST /api/auth/setup');
  console.log('  GET/POST/PUT/DELETE /api/products');
  console.log('  GET/POST /api/incoming');
  console.log('  GET/POST /api/outgoing');
  console.log('  GET /api/reports');
});
