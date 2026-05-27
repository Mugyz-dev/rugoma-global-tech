-- ============================================================
-- Rugoma Global Tech Ltd - Inventory Management System
-- Database Setup Script
-- Run this file in MySQL Workbench or phpMyAdmin
-- ============================================================

-- Step 1: Create and use the database
CREATE DATABASE IF NOT EXISTS Rugoma_Global_Tech_ltd;
USE Rugoma_Global_Tech_ltd;

-- Step 2: Create Products table
-- Stores the list of products the company sells
CREATE TABLE IF NOT EXISTS Products (
  ProductCode VARCHAR(50) PRIMARY KEY,
  ProductName VARCHAR(150) NOT NULL
);

-- Step 3: Create InventoryManager table
-- Stores login accounts for inventory managers
CREATE TABLE IF NOT EXISTS InventoryManager (
  InventoryManagerId INT PRIMARY KEY AUTO_INCREMENT,
  UserName VARCHAR(100) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL  -- Password is stored as a bcrypt hash (never plain text)
);

-- Step 4: Create IncomingProduct table
-- Records every time stock is purchased/added
CREATE TABLE IF NOT EXISTS IncomingProduct (
  Id INT PRIMARY KEY AUTO_INCREMENT,
  ProductCode VARCHAR(50) NOT NULL,
  DateTime DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Quantity INT NOT NULL,
  UnitPrice DECIMAL(10,2) NOT NULL,
  TotalPrice DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (ProductCode) REFERENCES Products(ProductCode) ON DELETE CASCADE
);

-- Step 5: Create OutgoingProduct table
-- Records every time stock is sold/removed
CREATE TABLE IF NOT EXISTS OutgoingProduct (
  Id INT PRIMARY KEY AUTO_INCREMENT,
  ProductCode VARCHAR(50) NOT NULL,
  DateTime DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Quantity INT NOT NULL,
  UnitPrice DECIMAL(10,2) NOT NULL,
  TotalPrice DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (ProductCode) REFERENCES Products(ProductCode) ON DELETE CASCADE
);

-- Step 6: Seed sample products
INSERT INTO Products (ProductCode, ProductName) VALUES
  ('PRD001', 'Laptop Dell Inspiron 15'),
  ('PRD002', 'HP Printer LaserJet Pro'),
  ('PRD003', 'USB Flash Drive 32GB'),
  ('PRD004', 'Wireless Mouse Logitech'),
  ('PRD005', 'HDMI Cable 2m');

-- ============================================================
-- IMPORTANT: Creating the Admin User
-- ============================================================
-- Do NOT insert a password directly here because it must be hashed.
-- Instead, after running this SQL file, start the backend server
-- and send this POST request once to create your admin account:
--
--   URL:  POST http://localhost:5000/api/auth/setup
--   Body: { "username": "admin", "password": "admin123" }
--
-- You can use a tool like Postman, Thunder Client, or just run:
--   curl -X POST http://localhost:5000/api/auth/setup \
--        -H "Content-Type: application/json" \
--        -d '{"username":"admin","password":"admin123"}'
--
-- After that, login with: admin / admin123
-- ============================================================
