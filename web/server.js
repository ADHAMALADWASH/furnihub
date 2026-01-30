const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { body, validationResult, param, query } = require('express-validator');
require('dotenv').config();

const { db, DatabaseUtils } = require('./database/config');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'furnihub_secret_key_2024';

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://unpkg.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://unpkg.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            connectSrc: ["'self'"]
        }
    }
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.'
    }
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 login attempts per windowMs
    message: {
        error: 'Too many login attempts, please try again later.'
    }
});

app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// File upload configuration
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadPath = path.join(__dirname, 'public', 'uploads');
        try {
            await fs.mkdir(uploadPath, { recursive: true });
            cb(null, uploadPath);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Authentication middleware
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await db.findOne('admin_users', { id: decoded.userId, is_active: true });
        
        if (!user) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Invalid or expired token' });
    }
};

// Error handling middleware
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array()
        });
    }
    next();
};

// API Routes

// Health check
app.get('/api/health', async (req, res) => {
    try {
        const dbHealth = await db.healthCheck();
        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            database: dbHealth,
            version: '1.0.0'
        });
    } catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Authentication routes
app.post('/api/auth/login', [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 4 }).withMessage('Password must be at least 4 characters'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await db.findOne('admin_users', { username, is_active: true });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isValidPassword = await DatabaseUtils.verifyPassword(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Update last login
        await db.update('admin_users', { last_login: new Date() }, { id: user.id });

        const token = jwt.sign(
            { userId: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
    res.json({
        user: {
            id: req.user.id,
            username: req.user.username,
            email: req.user.email,
            firstName: req.user.first_name,
            lastName: req.user.last_name,
            role: req.user.role
        }
    });
});

// Categories routes
app.get('/api/categories', async (req, res) => {
    try {
        const categories = await db.findMany('categories', { is_active: true }, {
            orderBy: 'sort_order ASC, name ASC'
        });
        res.json(categories);
    } catch (error) {
        console.error('Categories fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

app.get('/api/categories/:slug', [
    param('slug').isSlug().withMessage('Invalid category slug'),
    handleValidationErrors
], async (req, res) => {
    try {
        const category = await db.findOne('categories', { 
            slug: req.params.slug, 
            is_active: true 
        });
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json(category);
    } catch (error) {
        console.error('Category fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
});

// Products routes
app.get('/api/products', [
    query('category').optional().isSlug(),
    query('featured').optional().isBoolean(),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    query('search').optional().isLength({ min: 2, max: 100 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const { category, featured, limit = 20, offset = 0, search } = req.query;
        
        let sql = `
            SELECT p.*, c.name as category_name, c.slug as category_slug,
                   (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as primary_image
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE AND c.is_active = TRUE
        `;
        
        const params = [];
        
        if (category) {
            sql += ' AND c.slug = ?';
            params.push(category);
        }
        
        if (featured === 'true') {
            sql += ' AND p.is_featured = TRUE';
        }
        
        if (search) {
            sql += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.short_description LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }
        
        sql += ' ORDER BY p.is_featured DESC, p.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const products = await db.query(sql, params);
        
        // Get total count for pagination
        let countSql = `
            SELECT COUNT(*) as total
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE AND c.is_active = TRUE
        `;
        
        const countParams = [];
        if (category) {
            countSql += ' AND c.slug = ?';
            countParams.push(category);
        }
        if (featured === 'true') {
            countSql += ' AND p.is_featured = TRUE';
        }
        if (search) {
            countSql += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.short_description LIKE ?)';
            const searchTerm = `%${search}%`;
            countParams.push(searchTerm, searchTerm, searchTerm);
        }
        
        const [{ total }] = await db.query(countSql, countParams);
        
        res.json({
            products,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + parseInt(limit) < total
            }
        });
    } catch (error) {
        console.error('Products fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Advanced products filtering endpoint
app.get('/api/products/filter', [
    query('categories').optional().isString(),
    query('woodTypes').optional().isString(),
    query('productTypes').optional().isString(),
    query('minPrice').optional().isFloat({ min: 0 }),
    query('maxPrice').optional().isFloat({ min: 0 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const { categories, woodTypes, productTypes, minPrice, maxPrice, limit = 20, offset = 0 } = req.query;
        
        let sql = `
            SELECT p.*, c.name as category_name, c.slug as category_slug,
                   (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as primary_image
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE AND c.is_active = TRUE
        `;
        
        const params = [];
        
        // Category filter
        if (categories) {
            const categoryList = categories.split(',').map(c => c.trim()).filter(c => c);
            if (categoryList.length > 0) {
                sql += ` AND p.category_id IN (${categoryList.map(() => '?').join(',')})`;
                params.push(...categoryList);
            }
        }
        
        // Wood type filter (search in material field)
        if (woodTypes) {
            const woodList = woodTypes.split(',').map(w => w.trim()).filter(w => w);
            if (woodList.length > 0) {
                const woodConditions = woodList.map(() => 'p.material LIKE ?').join(' OR ');
                sql += ` AND (${woodConditions})`;
                woodList.forEach(wood => params.push(`%${wood}%`));
            }
        }
        
        // Product type filter (search in name, product_type, and category fields)
        if (productTypes) {
            const typeList = productTypes.split(',').map(t => t.trim()).filter(t => t);
            if (typeList.length > 0) {
                const typeConditions = [];
                const typeParams = [];
                
                typeList.forEach(type => {
                    if (type === 'antique') {
                        // Special handling for antiques
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ? OR c.name LIKE ? OR p.name LIKE ?)');
                        typeParams.push(`%antique%`, `%antique%`, `%antique%`, `%vintage%`);
                    } else if (type === 'cafe') {
                        // Special handling for cafe furniture
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ? OR c.name LIKE ? OR c.name LIKE ?)');
                        typeParams.push(`%cafe%`, `%cafe%`, `%cafe%`, `%commercial%`);
                    } else {
                        // Regular product type matching
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ?)');
                        typeParams.push(`%${type}%`, `%${type}%`);
                    }
                });
                
                sql += ` AND (${typeConditions.join(' OR ')})`;
                params.push(...typeParams);
            }
        }
        
        // Price range filter
        if (minPrice !== undefined) {
            sql += ' AND p.price >= ?';
            params.push(parseFloat(minPrice));
        }
        
        if (maxPrice !== undefined) {
            sql += ' AND p.price <= ?';
            params.push(parseFloat(maxPrice));
        }
        
        sql += ' ORDER BY p.is_featured DESC, p.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const products = await db.query(sql, params);
        
        // Get total count for pagination
        let countSql = `
            SELECT COUNT(*) as total
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE AND c.is_active = TRUE
        `;
        
        const countParams = [];
        let countParamIndex = 0;
        
        // Rebuild count query with same filters
        if (categories) {
            const categoryList = categories.split(',').map(c => c.trim()).filter(c => c);
            if (categoryList.length > 0) {
                countSql += ` AND p.category_id IN (${categoryList.map(() => '?').join(',')})`;
                countParams.push(...categoryList);
            }
        }
        
        if (woodTypes) {
            const woodList = woodTypes.split(',').map(w => w.trim()).filter(w => w);
            if (woodList.length > 0) {
                const woodConditions = woodList.map(() => 'p.material LIKE ?').join(' OR ');
                countSql += ` AND (${woodConditions})`;
                woodList.forEach(wood => countParams.push(`%${wood}%`));
            }
        }
        
        if (productTypes) {
            const typeList = productTypes.split(',').map(t => t.trim()).filter(t => t);
            if (typeList.length > 0) {
                const typeConditions = [];
                const typeParams = [];
                
                typeList.forEach(type => {
                    if (type === 'antique') {
                        // Special handling for antiques
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ? OR c.name LIKE ? OR p.name LIKE ?)');
                        typeParams.push(`%antique%`, `%antique%`, `%antique%`, `%vintage%`);
                    } else if (type === 'cafe') {
                        // Special handling for cafe furniture
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ? OR c.name LIKE ? OR c.name LIKE ?)');
                        typeParams.push(`%cafe%`, `%cafe%`, `%cafe%`, `%commercial%`);
                    } else {
                        // Regular product type matching
                        typeConditions.push('(p.name LIKE ? OR p.product_type LIKE ?)');
                        typeParams.push(`%${type}%`, `%${type}%`);
                    }
                });
                
                countSql += ` AND (${typeConditions.join(' OR ')})`;
                countParams.push(...typeParams);
            }
        }
        
        if (minPrice !== undefined) {
            countSql += ' AND p.price >= ?';
            countParams.push(parseFloat(minPrice));
        }
        
        if (maxPrice !== undefined) {
            countSql += ' AND p.price <= ?';
            countParams.push(parseFloat(maxPrice));
        }
        
        const [{ total }] = await db.query(countSql, countParams);
        
        res.json({
            products,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + parseInt(limit) < total
            }
        });
    } catch (error) {
        console.error('Products filter error:', error);
        res.status(500).json({ error: 'Failed to filter products' });
    }
});

app.get('/api/products/:id', [
    param('id').isInt({ min: 1 }).withMessage('Invalid product ID'),
    handleValidationErrors
], async (req, res) => {
    try {
        const productId = req.params.id;
        
        const product = await db.query(`
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.id = ? AND p.is_active = TRUE AND c.is_active = TRUE
        `, [productId]);
        
        if (product.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        // Get product images
        const images = await db.findMany('product_images', { product_id: productId }, {
            orderBy: 'is_primary DESC, sort_order ASC'
        });
        
        res.json({
            ...product[0],
            images
        });
    } catch (error) {
        console.error('Product fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Orders routes - Updated for new system
app.post('/api/orders', [
    body('customerName').trim().isLength({ min: 2, max: 200 }).withMessage('Customer name is required'),
    body('customerPhone').trim().isMobilePhone().withMessage('Valid phone number is required'),
    body('customerEmail').optional().isEmail().withMessage('Valid email is required'),
    body('customerCountry').trim().isLength({ min: 2, max: 100 }).withMessage('Country is required'),
    body('customerGovernorate').trim().isLength({ min: 2, max: 100 }).withMessage('Governorate is required'),
    body('customerAddress').trim().isLength({ min: 10, max: 500 }).withMessage('Address is required'),
    body('productId').isInt({ min: 1 }).withMessage('Valid product ID is required'),
    body('orderType').isIn(['ready', 'unready', 'custom']).withMessage('Invalid order type'),
    body('paymentMethod').optional().isIn(['vodafone_cash', 'bank_transfer', 'cash_on_delivery']),
    body('specialInstructions').optional().isLength({ max: 1000 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const {
            customerName,
            customerPhone,
            customerEmail,
            customerCountry,
            customerGovernorate,
            customerAddress,
            productId,
            orderType,
            paymentMethod,
            specialInstructions
        } = req.body;

        // Get product details
        const [productRows] = await db.execute(
            'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
            [productId]
        );

        if (productRows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const product = productRows[0];

        // Generate order number with AD1 prefix
        const orderCount = await db.query('SELECT COUNT(*) as count FROM orders');
        const orderNumber = `AD1${String(orderCount[0].count + 1).padStart(3, '0')}`;
        
        // Calculate amounts based on order type
        let totalAmount = 0;
        let depositAmount = 0;
        let remainingAmount = 0;
        let paymentStatus = 'pending';

        if (orderType === 'custom') {
            // Custom orders have no price initially
            totalAmount = 0;
            depositAmount = 0;
            remainingAmount = 0;
        } else {
            totalAmount = parseFloat(product.price);
            if (orderType === 'unready') {
                // Unready products require 20% deposit
                depositAmount = totalAmount * 0.2;
                remainingAmount = totalAmount - depositAmount;
                if (paymentMethod) {
                    paymentStatus = 'deposit_paid'; // Assume payment is processed
                }
            } else {
                // Ready products - no deposit required
                depositAmount = 0;
                remainingAmount = totalAmount;
            }
        }

        // Set estimated delivery
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + (orderType === 'ready' ? 7 : 14));

        // Insert order
        const [result] = await db.execute(`
            INSERT INTO orders (
                order_number, customer_name, customer_email, customer_phone, 
                customer_country, customer_governorate, customer_address,
                product_id, product_name, product_code, product_price,
                order_type, payment_method, total_amount, deposit_amount, 
                remaining_amount, payment_status, special_instructions, estimated_delivery
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            orderNumber, customerName, customerEmail, customerPhone,
            customerCountry, customerGovernorate, customerAddress,
            productId, product.name, product.product_code, product.price,
            orderType, paymentMethod || 'cash_on_delivery', totalAmount, 
            depositAmount, remainingAmount, paymentStatus, specialInstructions, 
            estimatedDelivery.toISOString().split('T')[0]
        ]);

        res.status(201).json({
            success: true,
            orderNumber,
            orderId: result.insertId,
            totalAmount,
            depositAmount,
            remainingAmount,
            paymentStatus,
            estimatedDelivery: estimatedDelivery.toISOString().split('T')[0]
        });
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

app.get('/api/orders', authenticateToken, [
    query('status').optional().isIn(['pending', 'confirmed', 'in_production', 'ready', 'delivered', 'cancelled']),
    query('orderType').optional().isIn(['ready', 'unready', 'custom']),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const { status, orderType, limit = 20, offset = 0 } = req.query;
        
        let sql = `
            SELECT o.*, p.name as product_name, p.product_code
            FROM orders o
            LEFT JOIN products p ON o.product_id = p.id
            WHERE 1=1
        `;
        
        const params = [];
        
        if (status) {
            sql += ' AND o.status = ?';
            params.push(status);
        }
        
        if (orderType) {
            sql += ' AND o.order_type = ?';
            params.push(orderType);
        }
        
        sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const [orders] = await db.execute(sql, params);
        
        // Get total count
        let countSql = 'SELECT COUNT(*) as total FROM orders o WHERE 1=1';
        const countParams = [];
        
        if (status) {
            countSql += ' AND o.status = ?';
            countParams.push(status);
        }
        
        if (orderType) {
            countSql += ' AND o.order_type = ?';
            countParams.push(orderType);
        }
        
        const [countResult] = await db.execute(countSql, countParams);
        const total = countResult[0].total;
        
        res.json({
            orders,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + parseInt(limit) < total
            }
        });
    } catch (error) {
        console.error('Orders fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

app.get('/api/orders/:orderNumber', [
    param('orderNumber').matches(/^FH\d{12}$/).withMessage('Invalid order number format'),
    handleValidationErrors
], async (req, res) => {
    try {
        const order = await db.query(`
            SELECT o.*, 
                   (SELECT JSON_ARRAYAGG(JSON_OBJECT(
                       'id', oi.id,
                       'productName', oi.product_name,
                       'quantity', oi.quantity,
                       'unitPrice', oi.unit_price,
                       'totalPrice', oi.total_price,
                       'customSpecifications', oi.custom_specifications
                   )) FROM order_items oi WHERE oi.order_id = o.id) as items
            FROM orders o
            WHERE o.order_number = ?
        `, [req.params.orderNumber]);
        
        if (order.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        res.json(order[0]);
    } catch (error) {
        console.error('Order fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Custom requests routes
app.post('/api/custom-requests', [
    body('customerName').trim().isLength({ min: 2, max: 200 }).withMessage('Customer name is required'),
    body('customerPhone').trim().isMobilePhone().withMessage('Valid phone number is required'),
    body('customerEmail').optional().isEmail().withMessage('Valid email is required'),
    body('furnitureType').trim().isLength({ min: 2, max: 100 }).withMessage('Furniture type is required'),
    body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10-2000 characters'),
    body('specifications').optional().isLength({ max: 1000 }),
    body('preferredMaterials').optional().isLength({ max: 200 }),
    body('budgetRange').optional().isLength({ max: 100 }),
    body('timeline').optional().isLength({ max: 100 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const {
            customerName,
            customerPhone,
            customerEmail,
            furnitureType,
            description,
            specifications,
            preferredMaterials,
            budgetRange,
            timeline
        } = req.body;

        const requestNumber = DatabaseUtils.generateRequestNumber();
        
        const result = await db.insert('custom_requests', {
            request_number: requestNumber,
            customer_name: customerName,
            customer_phone: customerPhone,
            customer_email: customerEmail,
            furniture_type: furnitureType,
            description,
            specifications,
            preferred_materials: preferredMaterials,
            budget_range: budgetRange,
            timeline
        });

        res.status(201).json({
            success: true,
            request: {
                id: result.insertId,
                requestNumber
            }
        });
    } catch (error) {
        console.error('Custom request creation error:', error);
        res.status(500).json({ error: 'Failed to create custom request' });
    }
});

// Contact messages routes
app.post('/api/contact', [
    body('firstName').trim().isLength({ min: 2, max: 100 }).withMessage('First name is required'),
    body('lastName').trim().isLength({ min: 2, max: 100 }).withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').optional().isMobilePhone(),
    body('subject').trim().isLength({ min: 5, max: 200 }).withMessage('Subject must be 5-200 characters'),
    body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { firstName, lastName, email, phone, subject, message } = req.body;
        
        const result = await db.insert('contact_messages', {
            first_name: firstName,
            last_name: lastName,
            email,
            phone,
            subject,
            message
        });

        res.status(201).json({
            success: true,
            message: 'Your message has been sent successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Contact message creation error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Gallery routes
app.get('/api/gallery', [
    query('category').optional().isSlug(),
    query('featured').optional().isBoolean(),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const { category, featured, limit = 20, offset = 0 } = req.query;
        
        let sql = `
            SELECT g.*, c.name as category_name, c.slug as category_slug
            FROM gallery_items g
            LEFT JOIN categories c ON g.category_id = c.id
            WHERE g.is_active = TRUE
        `;
        
        const params = [];
        
        if (category) {
            sql += ' AND c.slug = ?';
            params.push(category);
        }
        
        if (featured === 'true') {
            sql += ' AND g.is_featured = TRUE';
        }
        
        sql += ' ORDER BY g.is_featured DESC, g.sort_order ASC, g.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const items = await db.query(sql, params);
        
        res.json(items);
    } catch (error) {
        console.error('Gallery fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch gallery items' });
    }
});

// Dashboard statistics (admin only)
app.get('/api/admin/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const stats = await db.query('CALL GetDashboardStats()');
        res.json(stats[0][0]);
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }
});

// Settings routes (admin only)
app.get('/api/settings', async (req, res) => {
    try {
        const settings = await db.findMany('settings', { is_public: true });
        const settingsObj = {};
        settings.forEach(setting => {
            settingsObj[setting.setting_key] = setting.setting_value;
        });
        res.json(settingsObj);
    } catch (error) {
        console.error('Settings fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

// Hot Offers Routes
app.get('/api/hot-offers', async (req, res) => {
    try {
        const [offers] = await db.execute(`
            SELECT * FROM hot_offers 
            WHERE is_active = TRUE 
            AND (end_date IS NULL OR end_date > NOW())
            ORDER BY created_at DESC
        `);
        res.json(offers);
    } catch (error) {
        console.error('Error fetching hot offers:', error);
        res.status(500).json({ error: 'Failed to fetch hot offers' });
    }
});

app.post('/api/hot-offers', authenticateToken, [
    body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
    body('description').optional().isLength({ max: 1000 }),
    body('discount_percentage').isInt({ min: 1, max: 90 }).withMessage('Discount must be 1-90%'),
    body('original_price').isFloat({ min: 0 }).withMessage('Original price must be positive'),
    body('discounted_price').isFloat({ min: 0 }).withMessage('Discounted price must be positive'),
    body('end_date').optional().isISO8601(),
    handleValidationErrors
], async (req, res) => {
    try {
        const { title, description, discount_percentage, original_price, discounted_price, image_url, end_date } = req.body;
        
        const [result] = await db.execute(`
            INSERT INTO hot_offers (title, description, discount_percentage, original_price, discounted_price, image_url, end_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [title, description, discount_percentage, original_price, discounted_price, image_url, end_date]);
        
        res.status(201).json({ id: result.insertId, message: 'Hot offer created successfully' });
    } catch (error) {
        console.error('Error creating hot offer:', error);
        res.status(500).json({ error: 'Failed to create hot offer' });
    }
});

app.put('/api/hot-offers/:id', authenticateToken, [
    param('id').isInt({ min: 1 }).withMessage('Invalid offer ID'),
    body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
    body('discount_percentage').isInt({ min: 1, max: 90 }).withMessage('Discount must be 1-90%'),
    body('original_price').isFloat({ min: 0 }).withMessage('Original price must be positive'),
    body('discounted_price').isFloat({ min: 0 }).withMessage('Discounted price must be positive'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, discount_percentage, original_price, discounted_price, image_url, end_date, is_active } = req.body;
        
        await db.execute(`
            UPDATE hot_offers 
            SET title = ?, description = ?, discount_percentage = ?, original_price = ?, 
                discounted_price = ?, image_url = ?, end_date = ?, is_active = ?
            WHERE id = ?
        `, [title, description, discount_percentage, original_price, discounted_price, image_url, end_date, is_active, id]);
        
        res.json({ message: 'Hot offer updated successfully' });
    } catch (error) {
        console.error('Error updating hot offer:', error);
        res.status(500).json({ error: 'Failed to update hot offer' });
    }
});

app.delete('/api/hot-offers/:id', authenticateToken, [
    param('id').isInt({ min: 1 }).withMessage('Invalid offer ID'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        await db.execute('DELETE FROM hot_offers WHERE id = ?', [id]);
        res.json({ message: 'Hot offer deleted successfully' });
    } catch (error) {
        console.error('Error deleting hot offer:', error);
        res.status(500).json({ error: 'Failed to delete hot offer' });
    }
});

// Special Products Route
app.get('/api/products/special', async (req, res) => {
    try {
        const [products] = await db.execute(`
            SELECT p.*, c.name as category_name,
                   (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as primary_image
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_special = TRUE AND p.is_active = TRUE AND c.is_active = TRUE
            ORDER BY p.created_at DESC
            LIMIT 6
        `);
        res.json(products);
    } catch (error) {
        console.error('Error fetching special products:', error);
        res.status(500).json({ error: 'Failed to fetch special products' });
    }
});

// Get single product with images
app.get('/api/products/:id', [
    param('id').isInt({ min: 1 }).withMessage('Invalid product ID'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get product details
        const [productRows] = await db.execute(`
            SELECT p.*, c.name as category_name
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.id = ? AND p.is_active = TRUE AND c.is_active = TRUE
        `, [id]);
        
        if (productRows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const product = productRows[0];
        
        // Get product images
        const [imageRows] = await db.execute(`
            SELECT image_url, alt_text, is_primary, sort_order
            FROM product_images
            WHERE product_id = ?
            ORDER BY is_primary DESC, sort_order ASC
        `, [id]);
        
        product.images = imageRows;
        product.primary_image = imageRows.find(img => img.is_primary)?.image_url || imageRows[0]?.image_url || null;
        
        res.json(product);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});
app.post('/api/products', authenticateToken, [
    body('name').trim().isLength({ min: 3, max: 200 }).withMessage('Product name must be 3-200 characters'),
    body('product_code').trim().isLength({ min: 3, max: 50 }).withMessage('Product code must be 3-50 characters'),
    body('description').optional().isLength({ max: 2000 }),
    body('short_description').optional().isLength({ max: 500 }),
    body('category_id').isInt({ min: 1 }).withMessage('Valid category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
    body('deposit_percentage').optional().isInt({ min: 1, max: 100 }),
    body('material').optional().isLength({ max: 100 }),
    body('product_type').optional().isLength({ max: 100 }),
    body('dimensions').optional().isLength({ max: 100 }),
    body('color').optional().isLength({ max: 50 }),
    body('stock_quantity').optional().isInt({ min: 0 }),
    body('is_featured').optional().isBoolean(),
    body('is_special').optional().isBoolean(),
    handleValidationErrors
], async (req, res) => {
    try {
        const { 
            name, product_code, description, short_description, category_id, price, 
            deposit_percentage, material, product_type, dimensions, color, stock_quantity,
            is_featured, is_special, images 
        } = req.body;
        
        // Check if product code already exists
        const existingProduct = await db.query('SELECT id FROM products WHERE product_code = ?', [product_code]);
        if (existingProduct.length > 0) {
            return res.status(400).json({ error: 'Product code already exists. Please use a unique code.' });
        }
        
        // Generate slug from name
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        
        const [result] = await db.execute(`
            INSERT INTO products (name, product_code, slug, description, short_description, category_id, price, 
                                deposit_percentage, material, product_type, dimensions, color, stock_quantity, 
                                is_featured, is_special)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [name, product_code, slug, description, short_description, category_id, price, 
            deposit_percentage || 20, material, product_type, dimensions, color, stock_quantity || 0, 
            is_featured || false, is_special || false]);
        
        const productId = result.insertId;
        
        // Add images if provided
        if (images && Array.isArray(images) && images.length > 0) {
            for (const image of images) {
                await db.execute(`
                    INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
                    VALUES (?, ?, ?, ?)
                `, [productId, image.url, image.is_primary || false, image.sort_order || 0]);
            }
        }
        
        res.status(201).json({ id: productId, product_code, message: 'Product created successfully' });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

app.put('/api/products/:id', authenticateToken, [
    param('id').isInt({ min: 1 }).withMessage('Invalid product ID'),
    body('name').trim().isLength({ min: 3, max: 200 }).withMessage('Product name must be 3-200 characters'),
    body('category_id').isInt({ min: 1 }).withMessage('Valid category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            name, description, short_description, category_id, price, 
            deposit_percentage, material, dimensions, color, stock_quantity,
            is_featured, is_special, is_active 
        } = req.body;
        
        await db.execute(`
            UPDATE products 
            SET name = ?, description = ?, short_description = ?, category_id = ?, price = ?, 
                deposit_percentage = ?, material = ?, dimensions = ?, color = ?, stock_quantity = ?, 
                is_featured = ?, is_special = ?, is_active = ?
            WHERE id = ?
        `, [name, description, short_description, category_id, price, 
            deposit_percentage, material, dimensions, color, stock_quantity, 
            is_featured, is_special, is_active, id]);
        
        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Custom orders routes
app.post('/api/custom-orders', [
    body('customerName').trim().isLength({ min: 2, max: 200 }).withMessage('Customer name is required'),
    body('customerPhone').trim().isMobilePhone().withMessage('Valid phone number is required'),
    body('customerEmail').optional().isEmail().withMessage('Valid email is required'),
    body('customerGovernorate').trim().isLength({ min: 2, max: 100 }).withMessage('Governorate is required'),
    body('customerAddress').trim().isLength({ min: 10, max: 500 }).withMessage('Address is required'),
    body('productType').trim().isLength({ min: 2, max: 200 }).withMessage('Product type is required'),
    body('woodType').trim().isLength({ min: 2, max: 100 }).withMessage('Wood type is required'),
    body('finishType').trim().isLength({ min: 2, max: 100 }).withMessage('Finish type is required'),
    body('isReadyProduct').isBoolean().withMessage('Product availability is required'),
    body('basePrice').isFloat({ min: 0 }).withMessage('Base price must be positive'),
    body('totalPrice').isFloat({ min: 0 }).withMessage('Total price must be positive'),
    body('paymentOption').isIn(['down_payment_20', 'down_payment_50', 'cash_on_delivery']).withMessage('Invalid payment option'),
    handleValidationErrors
], async (req, res) => {
    try {
        const {
            customerName,
            customerPhone,
            customerEmail,
            customerGovernorate,
            customerAddress,
            productType,
            woodType,
            finishType,
            isReadyProduct,
            basePrice,
            totalPrice,
            paymentOption,
            specialRequirements
        } = req.body;

        // Generate order number
        const orderNumber = `CW${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        
        // Calculate deposit and remaining amounts
        let depositAmount = 0;
        let remainingAmount = totalPrice;
        
        if (paymentOption === 'down_payment_20') {
            depositAmount = totalPrice * 0.2;
            remainingAmount = totalPrice - depositAmount;
        } else if (paymentOption === 'down_payment_50') {
            depositAmount = totalPrice * 0.5;
            remainingAmount = totalPrice - depositAmount;
        }

        const [result] = await db.execute(`
            INSERT INTO custom_orders (
                order_number, customer_name, customer_email, customer_phone, 
                customer_governorate, customer_address, product_type, wood_type, 
                finish_type, is_ready_product, base_price, total_price, 
                payment_option, deposit_amount, remaining_amount, special_requirements
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            orderNumber, customerName, customerEmail, customerPhone,
            customerGovernorate, customerAddress, productType, woodType,
            finishType, isReadyProduct, basePrice, totalPrice,
            paymentOption, depositAmount, remainingAmount, specialRequirements
        ]);

        res.status(201).json({
            success: true,
            order: {
                id: result.insertId,
                orderNumber,
                totalPrice,
                depositAmount,
                remainingAmount
            }
        });
    } catch (error) {
        console.error('Custom order creation error:', error);
        res.status(500).json({ error: 'Failed to create custom order' });
    }
});

app.get('/api/custom-orders', authenticateToken, [
    query('status').optional().isIn(['pending', 'confirmed', 'in_production', 'ready', 'delivered', 'cancelled']),
    query('availability').optional().isIn(['ready', 'custom']),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('offset').optional().isInt({ min: 0 }),
    handleValidationErrors
], async (req, res) => {
    try {
        const { status, availability, limit = 20, offset = 0 } = req.query;
        
        let sql = 'SELECT * FROM custom_orders WHERE 1=1';
        const params = [];
        
        if (status) {
            sql += ' AND status = ?';
            params.push(status);
        }
        
        if (availability) {
            sql += ' AND is_ready_product = ?';
            params.push(availability === 'ready');
        }
        
        sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const [orders] = await db.execute(sql, params);
        
        // Get total count
        let countSql = 'SELECT COUNT(*) as total FROM custom_orders WHERE 1=1';
        const countParams = [];
        
        if (status) {
            countSql += ' AND status = ?';
            countParams.push(status);
        }
        
        if (availability) {
            countSql += ' AND is_ready_product = ?';
            countParams.push(availability === 'ready');
        }
        
        const [countResult] = await db.execute(countSql, countParams);
        const total = countResult[0].total;
        
        res.json({
            orders,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + parseInt(limit) < total
            }
        });
    } catch (error) {
        console.error('Custom orders fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch custom orders' });
    }
});

app.get('/api/custom-orders/:orderNumber', [
    param('orderNumber').matches(/^CW\d+$/).withMessage('Invalid custom order number format'),
    handleValidationErrors
], async (req, res) => {
    try {
        const [orders] = await db.execute(`
            SELECT * FROM custom_orders WHERE order_number = ?
        `, [req.params.orderNumber]);
        
        if (orders.length === 0) {
            return res.status(404).json({ error: 'Custom order not found' });
        }
        
        res.json(orders[0]);
    } catch (error) {
        console.error('Custom order fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch custom order' });
    }
});

app.put('/api/custom-orders/:id/status', authenticateToken, [
    param('id').isInt({ min: 1 }).withMessage('Invalid custom order ID'),
    body('status').isIn(['pending', 'confirmed', 'in_production', 'ready', 'delivered', 'cancelled']).withMessage('Invalid status'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        await db.execute(`
            UPDATE custom_orders 
            SET status = ?, updated_at = NOW()
            WHERE id = ?
        `, [status, id]);
        
        res.json({ message: 'Custom order status updated successfully' });
    } catch (error) {
        console.error('Error updating custom order status:', error);
        res.status(500).json({ error: 'Failed to update custom order status' });
    }
});

app.put('/api/custom-orders/:id/payment', authenticateToken, [
    param('id').isInt({ min: 1 }).withMessage('Invalid custom order ID'),
    body('payment_status').isIn(['pending', 'deposit_paid', 'fully_paid']).withMessage('Invalid payment status'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_status } = req.body;
        
        await db.execute(`
            UPDATE custom_orders 
            SET payment_status = ?, updated_at = NOW()
            WHERE id = ?
        `, [payment_status, id]);
        
        res.json({ message: 'Custom order payment status updated successfully' });
    } catch (error) {
        console.error('Error updating custom order payment status:', error);
        res.status(500).json({ error: 'Failed to update custom order payment status' });
    }
});

// Payment confirmation route
app.post('/api/orders/:id/payment', [
    param('id').isInt({ min: 1 }).withMessage('Invalid order ID'),
    body('payment_method').isIn(['vodafone_cash', 'bank_transfer', 'cash']).withMessage('Invalid payment method'),
    body('payment_reference').optional().isLength({ min: 3, max: 100 }),
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be positive'),
    handleValidationErrors
], async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_method, payment_reference, amount } = req.body;
        
        await db.execute(`
            UPDATE orders 
            SET payment_status = 'deposit_paid', payment_method = ?, 
                deposit_amount = ?, updated_at = NOW()
            WHERE id = ?
        `, [payment_method, amount, id]);
        
        res.json({ message: 'Payment confirmed successfully' });
    } catch (error) {
        console.error('Error confirming payment:', error);
        res.status(500).json({ error: 'Failed to confirm payment' });
    }
});

// File upload route
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileUrl = `/uploads/${req.file.filename}`;
        res.json({
            success: true,
            url: fileUrl,
            filename: req.file.filename
        });
    } catch (error) {
        console.error('File upload error:', error);
        res.status(500).json({ error: 'Failed to upload file' });
    }
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-login.html'));
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Global error:', error);
    
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large' });
        }
    }
    
    res.status(500).json({ 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 FurniHub server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
    console.log(`🏠 Frontend URL: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});

module.exports = app;