const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'furnihub',
    port: process.env.DB_PORT || 3306,
    charset: 'utf8mb4',
    timezone: '+00:00',
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: process.env.DB_SSL === 'true' ? {
        rejectUnauthorized: false
    } : false
};

// Connection pool for better performance
const pool = mysql.createPool(dbConfig);

// Database connection class
class Database {
    constructor() {
        this.pool = pool;
    }

    // Execute query with error handling
    async query(sql, params = []) {
        try {
            const [rows] = await this.pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error('Database query error:', error);
            throw new Error(`Database query failed: ${error.message}`);
        }
    }

    // Execute transaction
    async transaction(queries) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            
            const results = [];
            for (const { sql, params } of queries) {
                const [result] = await connection.execute(sql, params);
                results.push(result);
            }
            
            await connection.commit();
            return results;
        } catch (error) {
            await connection.rollback();
            console.error('Transaction error:', error);
            throw new Error(`Transaction failed: ${error.message}`);
        } finally {
            connection.release();
        }
    }

    // Get single record
    async findOne(table, conditions = {}, fields = '*') {
        const whereClause = Object.keys(conditions).length > 0 
            ? 'WHERE ' + Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
            : '';
        
        const sql = `SELECT ${fields} FROM ${table} ${whereClause} LIMIT 1`;
        const params = Object.values(conditions);
        
        const rows = await this.query(sql, params);
        return rows[0] || null;
    }

    // Get multiple records
    async findMany(table, conditions = {}, options = {}) {
        const {
            fields = '*',
            orderBy = 'id DESC',
            limit = null,
            offset = 0
        } = options;

        const whereClause = Object.keys(conditions).length > 0 
            ? 'WHERE ' + Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
            : '';
        
        const limitClause = limit ? `LIMIT ${limit} OFFSET ${offset}` : '';
        
        const sql = `SELECT ${fields} FROM ${table} ${whereClause} ORDER BY ${orderBy} ${limitClause}`;
        const params = Object.values(conditions);
        
        return await this.query(sql, params);
    }

    // Insert record
    async insert(table, data) {
        const fields = Object.keys(data).join(', ');
        const placeholders = Object.keys(data).map(() => '?').join(', ');
        const values = Object.values(data);
        
        const sql = `INSERT INTO ${table} (${fields}) VALUES (${placeholders})`;
        const result = await this.query(sql, values);
        
        return {
            insertId: result.insertId,
            affectedRows: result.affectedRows
        };
    }

    // Update record
    async update(table, data, conditions) {
        const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
        const whereClause = Object.keys(conditions).map(key => `${key} = ?`).join(' AND ');
        
        const sql = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`;
        const params = [...Object.values(data), ...Object.values(conditions)];
        
        const result = await this.query(sql, params);
        return result.affectedRows;
    }

    // Delete record
    async delete(table, conditions) {
        const whereClause = Object.keys(conditions).map(key => `${key} = ?`).join(' AND ');
        const sql = `DELETE FROM ${table} WHERE ${whereClause}`;
        const params = Object.values(conditions);
        
        const result = await this.query(sql, params);
        return result.affectedRows;
    }

    // Count records
    async count(table, conditions = {}) {
        const whereClause = Object.keys(conditions).length > 0 
            ? 'WHERE ' + Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
            : '';
        
        const sql = `SELECT COUNT(*) as count FROM ${table} ${whereClause}`;
        const params = Object.values(conditions);
        
        const result = await this.query(sql, params);
        return result[0].count;
    }

    // Search with pagination
    async search(table, searchFields, searchTerm, options = {}) {
        const {
            conditions = {},
            fields = '*',
            orderBy = 'id DESC',
            limit = 20,
            offset = 0
        } = options;

        const searchClause = searchFields.map(field => `${field} LIKE ?`).join(' OR ');
        const searchParams = searchFields.map(() => `%${searchTerm}%`);
        
        const whereConditions = Object.keys(conditions).length > 0 
            ? Object.keys(conditions).map(key => `${key} = ?`).join(' AND ')
            : '';
        
        const whereClause = [searchClause, whereConditions].filter(Boolean).join(' AND ');
        const finalWhereClause = whereClause ? `WHERE ${whereClause}` : '';
        
        const sql = `SELECT ${fields} FROM ${table} ${finalWhereClause} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${offset}`;
        const params = [...searchParams, ...Object.values(conditions)];
        
        return await this.query(sql, params);
    }

    // Get connection for complex operations
    async getConnection() {
        return await this.pool.getConnection();
    }

    // Close all connections
    async close() {
        await this.pool.end();
    }

    // Health check
    async healthCheck() {
        try {
            await this.query('SELECT 1');
            return { status: 'healthy', timestamp: new Date().toISOString() };
        } catch (error) {
            return { status: 'unhealthy', error: error.message, timestamp: new Date().toISOString() };
        }
    }
}

// Utility functions
class DatabaseUtils {
    // Hash password
    static async hashPassword(password) {
        const saltRounds = 12;
        return await bcrypt.hash(password, saltRounds);
    }

    // Verify password
    static async verifyPassword(password, hash) {
        return await bcrypt.compare(password, hash);
    }

    // Generate unique slug
    static generateSlug(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    // Generate order number
    static generateOrderNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `FH${year}${month}${day}${random}`;
    }

    // Generate request number
    static generateRequestNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `CR${year}${month}${day}${random}`;
    }

    // Sanitize input
    static sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        return input
            .trim()
            .replace(/[<>]/g, '')
            .substring(0, 1000); // Limit length
    }

    // Validate email
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validate phone
    static isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    // Format currency
    static formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    // Calculate deposit
    static calculateDeposit(amount, percentage) {
        return Math.round((amount * percentage / 100) * 100) / 100;
    }
}

// Initialize database connection
const db = new Database();

// Export database instance and utilities
module.exports = {
    db,
    Database,
    DatabaseUtils,
    dbConfig
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('Closing database connections...');
    await db.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Closing database connections...');
    await db.close();
    process.exit(0);
});