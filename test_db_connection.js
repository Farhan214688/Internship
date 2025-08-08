import mysql from 'mysql2/promise';

async function testDatabaseConnection() {
    console.log('🔍 Testing database connection...\n');
    
    try {
        // Test connection
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'summer'
        });
        
        console.log(' Database connection successful!');
        
        // Test users table
        const [users] = await connection.execute('SELECT * FROM users');
        console.log(` Users table: ${users.length} records found`);
        
        // Test products table
        const [products] = await connection.execute('SELECT * FROM products');
        console.log(` Products table: ${products.length} records found`);
        
        // Test orders table
        const [orders] = await connection.execute('SELECT * FROM orders');
        console.log(` Orders table: ${orders.length} records found`);
        
        await connection.end();
        
    } catch (error) {
        console.error(' Database connection failed:', error.message);
    }
}

testDatabaseConnection(); 