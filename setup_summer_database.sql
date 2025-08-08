-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS summer;
USE summer;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(10) PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(10) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(10) PRIMARY KEY,
    orderNumber VARCHAR(50) UNIQUE NOT NULL,
    customerInfo JSON NOT NULL,
    paymentInfo JSON NOT NULL,
    items JSON NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    shippingStatus ENUM('processing', 'packed', 'shipped', 'out-for-delivery', 'delivered') DEFAULT 'processing'
);

-- Insert sample users
INSERT INTO users (id, username, email, password) VALUES
('user1', 'Admin', 'admin@summer.com', 'admin123'),
('user2', 'Farhan', 'farhan@summer.com', 'user123'),
('user3', 'Hanaa', 'hanaa@summer.com', 'user123');

-- Insert sample products
INSERT INTO products (id, name, price, image) VALUES
('prod1', 'Pizza', 10.00, 'pexels-beqa-tefnadze-264627-803290.jpg'),
('prod2', 'Burger', 5.00, 'pexels-valeriya-1639565.jpg'),
('prod3', 'Fries', 3.00, 'pexels-barfisch-pix-115740.jpg'),
('prod4', 'Dumpling', 20.00, 'Dumpling.jpg'),
('prod5', 'Momos', 40.00, 'Momos.jpg');

-- Insert sample orders
INSERT INTO orders (id, orderNumber, customerInfo, paymentInfo, items, total, status, orderDate, shippingStatus) VALUES
('order1', 'ORD-001', 
 '{"firstName": "John", "lastName": "Doe", "email": "john@example.com", "phone": "123-456-7890", "address": {"street": "123 Main St", "city": "New York", "zipCode": "10001"}}',
 '{"cardNumber": "1234567890123456", "cardName": "John Doe", "expiryDate": "12/25", "lastFourDigits": "3456"}',
 '[{"id": "prod1", "name": "Pizza", "price": 10, "quantity": 1, "total": 10}, {"id": "prod3", "name": "Fries", "price": 3, "quantity": 1, "total": 3}]',
 13.00, 'pending', NOW(), 'processing'),
('order2', 'ORD-002',
 '{"firstName": "Jane", "lastName": "Smith", "email": "jane@example.com", "phone": "098-765-4321", "address": {"street": "456 Oak Ave", "city": "Los Angeles", "zipCode": "90210"}}',
 '{"cardNumber": "9876543210987654", "cardName": "Jane Smith", "expiryDate": "06/26", "lastFourDigits": "7654"}',
 '[{"id": "prod2", "name": "Burger", "price": 5, "quantity": 2, "total": 10}, {"id": "prod3", "name": "Fries", "price": 3, "quantity": 1, "total": 3}]',
 13.00, 'processing', NOW(), 'packed');

-- Show the created data
SELECT 'Users:' as table_name;
SELECT * FROM users;

SELECT 'Products:' as table_name;
SELECT * FROM products;

SELECT 'Orders:' as table_name;
SELECT id, orderNumber, total, status, shippingStatus FROM orders; 