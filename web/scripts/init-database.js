const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
};

const databaseName = process.env.DB_NAME || 'furnihub';

async function initializeDatabase() {
    let connection;
    
    try {
        console.log('🔄 Connecting to MySQL server...');
        connection = await mysql.createConnection(dbConfig);
        
        // Create database if it doesn't exist
        console.log(`🔄 Creating database '${databaseName}' if it doesn't exist...`);
        await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        
        // Use the database
        await connection.execute(`USE \`${databaseName}\``);
        console.log(`✅ Connected to database '${databaseName}'`);
        
        // Read and execute the SQL initialization file
        console.log('🔄 Reading database schema...');
        const sqlPath = path.join(__dirname, '..', 'database', 'init.sql');
        const sqlContent = await fs.readFile(sqlPath, 'utf8');
        
        console.log('🔄 Executing database schema...');
        await connection.execute(sqlContent);
        
        // Hash the admin password properly
        console.log('🔄 Creating admin user with hashed password...');
        const hashedPassword = await bcrypt.hash('2004', 12);
        
        // Update admin user with properly hashed password
        await connection.execute(`
            UPDATE admin_users 
            SET password_hash = ? 
            WHERE username = 'adham'
        `, [hashedPassword]);
        
        console.log('✅ Database initialized successfully!');
        console.log('📊 Database Statistics:');
        
        // Show table counts
        const tables = [
            'categories', 'products', 'customers', 'orders', 
            'order_items', 'custom_requests', 'contact_messages', 
            'gallery_items', 'admin_users', 'settings'
        ];
        
        for (const table of tables) {
            try {
                const [rows] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
                console.log(`   ${table}: ${rows[0].count} records`);
            } catch (error) {
                console.log(`   ${table}: Error counting records`);
            }
        }
        
        console.log('\n🔐 Admin Credentials:');
        console.log('   Username: adham');
        console.log('   Password: 2004');
        
        console.log('\n🌐 API Endpoints:');
        console.log(`   Health Check: http://localhost:${process.env.PORT || 3000}/api/health`);
        console.log(`   Admin Login: http://localhost:${process.env.PORT || 3000}/api/auth/login`);
        console.log(`   Products: http://localhost:${process.env.PORT || 3000}/api/products`);
        console.log(`   Categories: http://localhost:${process.env.PORT || 3000}/api/categories`);
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('💡 Please check your database credentials in the .env file');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('💡 Please make sure MySQL server is running');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('💡 Database does not exist and could not be created');
        }
        
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run initialization
if (require.main === module) {
    console.log('🚀 FurniHub Database Initialization');
    console.log('=====================================\n');
    
    initializeDatabase()
        .then(() => {
            console.log('\n✅ Database initialization completed successfully!');
            console.log('🎉 You can now start the server with: npm start');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Initialization failed:', error.message);
            process.exit(1);
        });
}

module.exports = { initializeDatabase };