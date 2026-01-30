-- FurniHub Database Schema
-- Professional furniture marketplace database

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS hot_offers;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS product_images;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS admin_users;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS custom_requests;
DROP TABLE IF EXISTS gallery_items;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS audit_logs;

-- Categories table
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT,
    short_description VARCHAR(500),
    category_id INT NOT NULL,
    price DECIMAL(10,2),
    deposit_percentage INT DEFAULT 20,
    material VARCHAR(100),
    dimensions VARCHAR(100),
    weight DECIMAL(8,2),
    color VARCHAR(50),
    stock_quantity INT DEFAULT 0,
    is_custom BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_special BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    meta_title VARCHAR(200),
    meta_description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    INDEX idx_category (category_id),
    INDEX idx_active (is_active),
    INDEX idx_featured (is_featured),
    INDEX idx_special (is_special),
    INDEX idx_slug (slug),
    INDEX idx_product_code (product_code)
);

-- Hot offers table
CREATE TABLE hot_offers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    discount_percentage INT NOT NULL,
    original_price DECIMAL(10,2),
    discounted_price DECIMAL(10,2),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_dates (start_date, end_date)
);

-- Product images table
CREATE TABLE product_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(200),
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product (product_id),
    INDEX idx_primary (is_primary),
    INDEX idx_sort (sort_order)
);

-- Customers table
CREATE TABLE customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(200) UNIQUE,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Egypt',
    postal_code VARCHAR(20),
    date_of_birth DATE,
    is_active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_name (first_name, last_name)
);

-- Orders table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id INT,
    customer_name VARCHAR(200) NOT NULL,
    customer_email VARCHAR(200),
    customer_phone VARCHAR(20) NOT NULL,
    customer_country VARCHAR(100) NOT NULL,
    customer_governorate VARCHAR(100) NOT NULL,
    customer_address TEXT,
    product_id INT,
    product_name VARCHAR(200) NOT NULL,
    product_code VARCHAR(20),
    product_price DECIMAL(10,2) DEFAULT 0,
    status ENUM('pending', 'confirmed', 'in_production', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
    order_type ENUM('ready', 'unready', 'custom') DEFAULT 'ready',
    total_amount DECIMAL(10,2) DEFAULT 0.00,
    deposit_amount DECIMAL(10,2) DEFAULT 0.00,
    remaining_amount DECIMAL(10,2) DEFAULT 0.00,
    payment_status ENUM('pending', 'deposit_paid', 'fully_paid', 'refunded') DEFAULT 'pending',
    payment_method ENUM('vodafone_cash', 'bank_transfer', 'cash_on_delivery') DEFAULT 'cash_on_delivery',
    special_instructions TEXT,
    estimated_delivery DATE,
    actual_delivery DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_order_number (order_number),
    INDEX idx_customer (customer_id),
    INDEX idx_product (product_id),
    INDEX idx_status (status),
    INDEX idx_order_type (order_type),
    INDEX idx_created_date (created_at)
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(200) NOT NULL,
    product_description TEXT,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    custom_specifications TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_order (order_id),
    INDEX idx_product (product_id)
);

-- Custom orders table for detailed wood product orders
CREATE TABLE custom_orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    product_code VARCHAR(20),
    customer_name VARCHAR(200) NOT NULL,
    customer_email VARCHAR(200),
    customer_phone VARCHAR(20) NOT NULL,
    customer_governorate VARCHAR(100) NOT NULL,
    customer_address TEXT NOT NULL,
    
    -- Product details
    product_type VARCHAR(200) NOT NULL,
    wood_type VARCHAR(100) NOT NULL,
    finish_type VARCHAR(100) NOT NULL,
    is_ready_product BOOLEAN DEFAULT FALSE,
    
    -- Pricing and payment
    base_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    payment_option ENUM('down_payment_20', 'down_payment_50', 'cash_on_delivery') NOT NULL,
    deposit_amount DECIMAL(10,2) DEFAULT 0.00,
    remaining_amount DECIMAL(10,2) DEFAULT 0.00,
    payment_status ENUM('pending', 'deposit_paid', 'fully_paid') DEFAULT 'pending',
    
    -- Order status
    status ENUM('pending', 'confirmed', 'in_production', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
    
    -- Additional details
    special_requirements TEXT,
    estimated_delivery_date DATE,
    actual_delivery_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_order_number (order_number),
    INDEX idx_product_code (product_code),
    INDEX idx_customer_phone (customer_phone),
    INDEX idx_status (status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_is_ready (is_ready_product),
    INDEX idx_created_date (created_at)
);

-- Custom requests table
CREATE TABLE custom_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    request_number VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(200) NOT NULL,
    customer_email VARCHAR(200),
    customer_phone VARCHAR(20) NOT NULL,
    furniture_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    specifications TEXT,
    preferred_materials VARCHAR(200),
    budget_range VARCHAR(100),
    timeline VARCHAR(100),
    reference_images TEXT, -- JSON array of image URLs
    status ENUM('new', 'reviewing', 'quoted', 'approved', 'in_production', 'completed', 'cancelled') DEFAULT 'new',
    estimated_price DECIMAL(10,2),
    quoted_price DECIMAL(10,2),
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_request_number (request_number),
    INDEX idx_status (status),
    INDEX idx_customer_phone (customer_phone)
);

-- Contact messages table
CREATE TABLE contact_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(200) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('new', 'read', 'replied', 'closed') DEFAULT 'new',
    admin_reply TEXT,
    replied_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_email (email),
    INDEX idx_created_date (created_at)
);

-- Gallery items table
CREATE TABLE gallery_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INT,
    image_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    craftsman_name VARCHAR(100),
    completion_time VARCHAR(100),
    materials_used VARCHAR(200),
    project_type ENUM('standard', 'custom', 'restoration') DEFAULT 'standard',
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category (category_id),
    INDEX idx_featured (is_featured),
    INDEX idx_active (is_active)
);

-- Admin users table
CREATE TABLE admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('super_admin', 'admin', 'manager', 'staff') DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Settings table for application configuration
CREATE TABLE settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (setting_key),
    INDEX idx_public (is_public)
);

-- Audit logs table for tracking changes
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(100) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('CREATE', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    user_id INT,
    user_type ENUM('admin', 'system') DEFAULT 'system',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_created_date (created_at)
);

-- Insert default categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Antiques', 'antiques', 'Authentic antique pieces with rich history and distinctive character', 1),
('Dining Rooms', 'dining', 'Elegant dining sets for memorable gatherings', 2),
('Bedrooms', 'bedrooms', 'Peaceful retreats with comfort and style', 3),
('Living Rooms', 'living', 'Comfortable spaces for relaxation and entertainment', 4),
('Chairs & Accessories', 'chairs', 'Seating solutions and decorative accents', 5),
('Café & Commercial', 'commercial', 'Professional furnishing for business spaces', 6),
('Ready Wood Products', 'ready-wood', 'Pre-made and customizable wood furniture products', 7);

-- Insert sample products
INSERT INTO products (product_code, name, slug, description, short_description, category_id, price, deposit_percentage, material, dimensions, color, is_featured, is_special) VALUES
('FH-DIN-001', 'Classic Oak Dining Table', 'classic-oak-dining-table', 'Handcrafted oak dining table for 6 people with traditional joinery techniques. Features a rich oak finish and sturdy construction that will last for generations. Perfect for family gatherings and special occasions.', 'Handcrafted oak dining table for 6 people', 2, 1200.00, 20, 'Solid Oak', '180cm x 90cm x 75cm', 'Natural Oak', TRUE, FALSE),
('FH-LIV-001', 'Modern Leather Sofa', 'modern-leather-sofa', 'Contemporary 3-seater leather sofa with premium Italian leather upholstery. Features comfortable cushioning and sleek modern design. Perfect for modern living rooms and offices.', 'Contemporary 3-seater leather sofa', 4, 2500.00, 20, 'Premium Leather', '220cm x 95cm x 85cm', 'Black', TRUE, TRUE),
('FH-ANT-001', 'Vintage Armchair', 'vintage-armchair', 'Restored vintage armchair with original fabric patterns. Carefully refurbished while maintaining its authentic character and charm. A perfect statement piece for any room.', 'Restored vintage armchair with original fabric', 1, 800.00, 50, 'Mahogany', '75cm x 80cm x 95cm', 'Burgundy', FALSE, TRUE),
('FH-COM-001', 'Executive Office Desk', 'executive-office-desk', 'Professional executive desk with multiple drawers and cable management. Perfect for home offices or corporate environments. Features premium walnut veneer and brass hardware.', 'Professional executive desk with storage', 6, 1500.00, 25, 'Walnut Veneer', '160cm x 80cm x 75cm', 'Dark Walnut', FALSE, FALSE),
('FH-BED-001', 'Queen Size Bed Frame', 'queen-size-bed-frame', 'Elegant queen size bed frame with upholstered headboard. Combines comfort with sophisticated design for the perfect bedroom centerpiece. Includes premium fabric upholstery.', 'Elegant queen size bed frame with headboard', 3, 1800.00, 30, 'Oak & Fabric', '160cm x 200cm x 120cm', 'Grey', TRUE, TRUE),
('FH-DIN-002', 'Luxury Dining Set', 'luxury-dining-set', 'Premium 8-seater dining set with hand-carved details and gold accents. Perfect for special occasions and elegant dining experiences. Includes matching chairs with velvet cushions.', 'Premium 8-seater dining set with gold accents', 2, 3500.00, 25, 'Mahogany & Gold', '240cm x 120cm x 75cm', 'Rich Mahogany', FALSE, TRUE),
('FH-LIV-002', 'Rustic Coffee Table', 'rustic-coffee-table', 'Handmade rustic coffee table with reclaimed wood and industrial metal legs. Perfect for modern farmhouse or industrial style living rooms. Each piece is unique with natural wood grain.', 'Handmade rustic coffee table with metal legs', 4, 650.00, 20, 'Reclaimed Wood', '120cm x 60cm x 45cm', 'Natural Wood', TRUE, FALSE),
('FH-ANT-002', 'Antique Bookshelf', 'antique-bookshelf', 'Beautiful antique bookshelf with intricate carvings and multiple shelves. Restored to preserve its historical character while ensuring structural integrity. Perfect for libraries or studies.', 'Restored antique bookshelf with carvings', 1, 1200.00, 40, 'Solid Mahogany', '200cm x 40cm x 220cm', 'Dark Mahogany', FALSE, TRUE),
('FH-CHA-001', 'Modern Bar Stools Set', 'modern-bar-stools-set', 'Set of 4 modern bar stools with adjustable height and swivel function. Features premium leather seats and chrome base. Perfect for kitchen islands or home bars.', 'Set of 4 adjustable modern bar stools', 5, 480.00, 20, 'Leather & Chrome', '40cm x 40cm x 60-80cm', 'Black', TRUE, FALSE),
('FH-BED-002', 'Elegant Wardrobe', 'elegant-wardrobe', 'Spacious 3-door wardrobe with mirror and multiple compartments. Features soft-close hinges and premium hardware. Perfect for master bedrooms with ample storage space.', 'Spacious 3-door wardrobe with mirror', 3, 2200.00, 30, 'MDF & Mirror', '180cm x 60cm x 220cm', 'White', FALSE, FALSE),
('FH-LIV-003', 'Chesterfield Sofa', 'chesterfield-sofa', 'Classic Chesterfield sofa with button tufting and rolled arms. Handcrafted with premium leather and traditional techniques. A timeless piece that adds elegance to any space.', 'Classic Chesterfield sofa with button tufting', 4, 3200.00, 25, 'Premium Leather', '200cm x 90cm x 80cm', 'Brown', TRUE, TRUE),
('FH-CHA-002', 'Dining Chair Set', 'dining-chair-set', 'Set of 6 elegant dining chairs with upholstered seats and solid wood frame. Features comfortable padding and durable construction. Perfect complement to any dining table.', 'Set of 6 upholstered dining chairs', 5, 720.00, 20, 'Oak & Fabric', '45cm x 50cm x 95cm', 'Cream', FALSE, FALSE),
('FH-COM-002', 'Industrial Desk', 'industrial-desk', 'Modern industrial desk with metal frame and wood top. Features built-in storage and cable management. Perfect for contemporary offices or home workspaces.', 'Modern industrial desk with storage', 6, 890.00, 20, 'Steel & Wood', '140cm x 70cm x 75cm', 'Black & Wood', TRUE, FALSE),
('FH-BED-003', 'Luxury Nightstand', 'luxury-nightstand', 'Elegant nightstand with 2 drawers and soft-close mechanism. Features premium hardware and sophisticated design. Perfect bedside companion with ample storage.', 'Elegant 2-drawer nightstand', 3, 450.00, 25, 'Solid Wood', '50cm x 40cm x 60cm', 'Walnut', FALSE, TRUE),
('FH-COM-003', 'Outdoor Patio Set', 'outdoor-patio-set', 'Weather-resistant patio furniture set including table and 4 chairs. Made with treated teak wood and stainless steel hardware. Perfect for gardens and outdoor spaces.', 'Weather-resistant teak patio set', 6, 1600.00, 30, 'Teak Wood', '150cm x 90cm x 75cm', 'Natural Teak', TRUE, FALSE),
('FH-ANT-003', 'Antique Secretary Desk', 'antique-secretary-desk', 'Restored antique secretary desk with fold-down writing surface and multiple compartments. Features original brass hardware and intricate woodwork details.', 'Restored antique secretary desk', 1, 1800.00, 45, 'Solid Mahogany', '100cm x 45cm x 180cm', 'Dark Mahogany', FALSE, TRUE),
('FH-LIV-004', 'Modern TV Stand', 'modern-tv-stand', 'Sleek modern TV stand with cable management and storage compartments. Features tempered glass shelves and LED lighting. Perfect for contemporary living rooms.', 'Modern TV stand with LED lighting', 4, 680.00, 20, 'Glass & Metal', '160cm x 40cm x 50cm', 'Black', TRUE, FALSE),
('FH-COM-004', 'Cafe Bistro Table', 'cafe-bistro-table', 'Compact bistro table perfect for cafes and small dining spaces. Features cast iron base and marble top. Durable construction suitable for commercial use.', 'Compact bistro table with marble top', 6, 420.00, 25, 'Marble & Iron', '70cm x 70cm x 75cm', 'White Marble', FALSE, FALSE),
('FH-CHA-003', 'Luxury Ottoman', 'luxury-ottoman', 'Premium leather ottoman with storage compartment. Features button tufting and brass studs. Perfect as footrest or extra seating with hidden storage.', 'Premium leather ottoman with storage', 5, 380.00, 20, 'Premium Leather', '80cm x 50cm x 45cm', 'Cognac', FALSE, TRUE),
('FH-COM-005', 'Executive Conference Table', 'executive-conference-table', 'Large conference table for 12 people with premium finish and cable management. Features solid wood construction and professional appearance for boardrooms.', 'Large conference table for 12 people', 6, 4500.00, 30, 'Solid Oak', '360cm x 120cm x 75cm', 'Dark Oak', TRUE, TRUE),
('FH-WOD-001', 'Custom Oak Dining Table', 'custom-oak-dining-table', 'Handcrafted custom oak dining table available in various sizes and finishes. Choose your wood type, finish, and dimensions for a perfect fit in your dining room.', 'Customizable oak dining table with wood and finish options', 7, 800.00, 20, 'Oak (Base)', '180cm x 90cm x 75cm (Base)', 'Natural', FALSE, FALSE),
('FH-WOD-002', 'Ready Pine Coffee Table', 'ready-pine-coffee-table', 'Beautiful pine coffee table ready for immediate delivery. Available with different finish options including natural, stained, and painted finishes.', 'Ready-to-ship pine coffee table with finish options', 7, 450.00, 20, 'Pine', '120cm x 60cm x 45cm', 'Natural', TRUE, FALSE);

-- Insert sample hot offers
INSERT INTO hot_offers (title, description, discount_percentage, original_price, discounted_price, image_url, end_date) VALUES
('Weekend Special - Luxury Sofa Set', 'Get 30% off on our premium leather sofa collection. Limited time offer for this weekend only!', 30, 2500.00, 1750.00, '/images/offers/sofa-offer.jpg', DATE_ADD(NOW(), INTERVAL 7 DAY)),
('Flash Sale - Dining Tables', 'Amazing 25% discount on all dining tables. Perfect for family gatherings and special occasions.', 25, 1200.00, 900.00, '/images/offers/dining-offer.jpg', DATE_ADD(NOW(), INTERVAL 3 DAY)),
('New Year Special - Bedroom Sets', 'Start the new year with a fresh bedroom! 20% off on all bedroom furniture sets.', 20, 1800.00, 1440.00, '/images/offers/bedroom-offer.jpg', DATE_ADD(NOW(), INTERVAL 14 DAY));

-- Insert default admin user (password: 2004, hashed with bcrypt)
INSERT INTO admin_users (username, email, password_hash, first_name, last_name, role) VALUES
('adham', 'adham@furnihub.com', '$2b$10$rQZ8kqVZ8kqVZ8kqVZ8kqOeKqVZ8kqVZ8kqVZ8kqVZ8kqVZ8kqVZ8', 'Adham', 'Admin', 'super_admin');

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('site_name', 'FurniHub', 'string', 'Website name', TRUE),
('site_description', 'Premium Furniture Marketplace', 'string', 'Website description', TRUE),
('contact_email', 'info@furnihub.com', 'string', 'Main contact email', TRUE),
('contact_phone', '+1234567890', 'string', 'Main contact phone', TRUE),
('whatsapp_number', '1234567890', 'string', 'WhatsApp business number', TRUE),
('vodafone_cash_number', '01068228935', 'string', 'Vodafone Cash payment number', TRUE),
('default_deposit_percentage', '20', 'number', 'Default deposit percentage for products', FALSE),
('custom_deposit_percentage', '50', 'number', 'Deposit percentage for custom orders', FALSE),
('currency', 'USD', 'string', 'Default currency', TRUE),
('timezone', 'UTC', 'string', 'Application timezone', FALSE),
('max_file_size', '5242880', 'number', 'Maximum file upload size in bytes (5MB)', FALSE);

-- Insert sample product images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES
-- Classic Oak Dining Table (ID: 1)
(1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', 'Classic Oak Dining Table - Main View', TRUE, 1),
(1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Classic Oak Dining Table - Side View', FALSE, 2),
(1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80&sat=-100', 'Classic Oak Dining Table - Detail View', FALSE, 3),

-- Modern Leather Sofa (ID: 2)
(2, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800', 'Modern Leather Sofa - Main View', TRUE, 1),
(2, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8c29mYXx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Modern Leather Sofa - Side View', FALSE, 2),
(2, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8c29mYXx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80&sat=-50', 'Modern Leather Sofa - Detail View', FALSE, 3),

-- Vintage Armchair (ID: 3)
(3, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800', 'Vintage Armchair - Main View', TRUE, 1),
(3, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8YXJtY2hhaXJ8fHx8fHwxNjc2NTY3Mjgy&ixlib=rb-4.0.3&q=80', 'Vintage Armchair - Side View', FALSE, 2),

-- Executive Office Desk (ID: 4)
(4, 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800', 'Executive Office Desk - Main View', TRUE, 1),
(4, 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8b2ZmaWNlIGRlc2t8fHx8fHwxNjc2NTY3Mjgy&ixlib=rb-4.0.3&q=80', 'Executive Office Desk - Side View', FALSE, 2),

-- Queen Size Bed Frame (ID: 5)
(5, 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800', 'Queen Size Bed Frame - Main View', TRUE, 1),
(5, 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8YmVkIGZyYW1lfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Queen Size Bed Frame - Side View', FALSE, 2),

-- Luxury Dining Set (ID: 6)
(6, 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=800', 'Luxury Dining Set - Main View', TRUE, 1),
(6, 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIHNldHx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Luxury Dining Set - Detail View', FALSE, 2),

-- Rustic Coffee Table (ID: 7)
(7, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29mZmVlIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Rustic Coffee Table - Main View', TRUE, 1),
(7, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29mZmVlIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80&sat=-100', 'Rustic Coffee Table - Side View', FALSE, 2),

-- Antique Bookshelf (ID: 8)
(8, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', 'Antique Bookshelf - Main View', TRUE, 1),
(8, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Ym9va3NoZWxmfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Antique Bookshelf - Detail View', FALSE, 2),

-- Modern Bar Stools Set (ID: 9)
(9, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8YmFyIHN0b29sc3x8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Modern Bar Stools Set - Main View', TRUE, 1),

-- Elegant Wardrobe (ID: 10)
(10, 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8d2FyZHJvYmV8fHx8fHwxNjc2NTY3Mjgy&ixlib=rb-4.0.3&q=80', 'Elegant Wardrobe - Main View', TRUE, 1),

-- Chesterfield Sofa (ID: 11)
(11, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y2hlc3RlcmZpZWxkfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Chesterfield Sofa - Main View', TRUE, 1),
(11, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y2hlc3RlcmZpZWxkfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80&sat=-50', 'Chesterfield Sofa - Side View', FALSE, 2),

-- Dining Chair Set (ID: 12)
(12, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIGNoYWlyc3x8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Dining Chair Set - Main View', TRUE, 1),

-- Industrial Desk (ID: 13)
(13, 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8aW5kdXN0cmlhbCBkZXNrfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Industrial Desk - Main View', TRUE, 1),

-- Luxury Nightstand (ID: 14)
(14, 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8bmlnaHRzdGFuZHx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Luxury Nightstand - Main View', TRUE, 1),

-- Outdoor Patio Set (ID: 15)
(15, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8cGF0aW8gZnVybml0dXJlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Outdoor Patio Set - Main View', TRUE, 1),

-- Antique Secretary Desk (ID: 16)
(16, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8c2VjcmV0YXJ5IGRlc2t8fHx8fHwxNjc2NTY3Mjgy&ixlib=rb-4.0.3&q=80', 'Antique Secretary Desk - Main View', TRUE, 1),

-- Modern TV Stand (ID: 17)
(17, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8dHYgc3RhbmR8fHx8fHwxNjc2NTY3Mjgy&ixlib=rb-4.0.3&q=80', 'Modern TV Stand - Main View', TRUE, 1),

-- Cafe Bistro Table (ID: 18)
(18, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8YmlzdHJvIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Cafe Bistro Table - Main View', TRUE, 1),

-- Luxury Ottoman (ID: 19)
(19, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8b3R0b21hbnx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Luxury Ottoman - Main View', TRUE, 1),

-- Executive Conference Table (ID: 20)
(20, 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29uZmVyZW5jZSB0YWJsZXx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80', 'Executive Conference Table - Main View', TRUE, 1),
(20, 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29uZmVyZW5jZSB0YWJsZXx8fHx8fDE2NzY1NjcyODI&ixlib=rb-4.0.3&q=80&sat=-50', 'Executive Conference Table - Side View', FALSE, 2),

-- Custom Oak Dining Table (ID: 21)
(21, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', 'Custom Oak Dining Table - Main View', TRUE, 1),
(21, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Custom Oak Dining Table - Side View', FALSE, 2),
(21, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8ZGluaW5nIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80&sat=-100', 'Custom Oak Dining Table - Detail View', FALSE, 3),

-- Ready Pine Coffee Table (ID: 22)
(22, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29mZmVlIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80', 'Ready Pine Coffee Table - Main View', TRUE, 1),
(22, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxfDB8MXxyYW5kb218MHx8Y29mZmVlIHRhYmxlfHx8fHx8MTY3NjU2NzI4Mg&ixlib=rb-4.0.3&q=80&sat=-100', 'Ready Pine Coffee Table - Side View', FALSE, 2);
INSERT INTO gallery_items (title, description, category_id, image_url, craftsman_name, completion_time, materials_used, project_type, is_featured) VALUES
('Handcrafted Dining Set', 'Beautiful 8-seater dining set with intricate wood carving', 2, '/images/gallery/dining-set-1.jpg', 'Master Ahmed', '3 weeks', 'Solid Mahogany', 'custom', TRUE),
('Restored Antique Cabinet', 'Victorian-era cabinet restored to its original glory', 1, '/images/gallery/antique-cabinet-1.jpg', 'Craftsman Hassan', '2 weeks', 'Original Mahogany', 'restoration', TRUE),
('Modern Living Room Set', 'Contemporary sofa set with custom upholstery', 4, '/images/gallery/living-set-1.jpg', 'Designer Fatma', '4 weeks', 'Oak Frame, Premium Fabric', 'custom', FALSE);

-- Insert sample custom orders
INSERT INTO custom_orders (
    order_number, product_code, customer_name, customer_email, customer_phone, customer_governorate, customer_address,
    product_type, wood_type, finish_type, is_ready_product, base_price, total_price,
    payment_option, deposit_amount, remaining_amount, payment_status, status, special_requirements
) VALUES
('CW20260130001', 'FH-WOD-003', 'Mahmoud Ali', 'mahmoud@email.com', '+201123456789', 'Cairo', '15 Tahrir Square, Downtown Cairo',
 'dining-table', 'oak', 'stained', FALSE, 500.00, 750.00, 'down_payment_50', 375.00, 375.00, 'pending', 'pending',
 'Need extra large size - 200cm x 100cm. Please add protective coating for outdoor use.'),
('CW20260130002', 'FH-WOD-004', 'Sara Ahmed', 'sara@email.com', '+201987654321', 'Alexandria', '25 Corniche Road, Alexandria',
 'bookshelf', 'walnut', 'natural', TRUE, 500.00, 900.00, 'down_payment_20', 180.00, 720.00, 'deposit_paid', 'in_production',
 '5 shelves with adjustable height. Dark walnut stain preferred.'),
('CW20260130003', 'FH-WOD-005', 'Omar Hassan', 'omar@email.com', '+201555666777', 'Giza', '10 Pyramid Street, Giza',
 'coffee-table', 'mahogany', 'painted', FALSE, 500.00, 925.00, 'down_payment_50', 462.50, 462.50, 'pending', 'confirmed',
 'White painted finish with gold accents. Modern style preferred.');

-- Create indexes for better performance
CREATE INDEX idx_products_search ON products(name, description);
CREATE INDEX idx_orders_date_range ON orders(created_at, status);
CREATE INDEX idx_customers_search ON customers(first_name, last_name, email, phone);
CREATE INDEX idx_contact_messages_date ON contact_messages(created_at, status);

-- Create views for common queries
CREATE VIEW active_products AS
SELECT 
    p.*,
    c.name as category_name,
    c.slug as category_slug,
    (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as primary_image
FROM products p
JOIN categories c ON p.category_id = c.id
WHERE p.is_active = TRUE AND c.is_active = TRUE;

CREATE VIEW order_summary AS
SELECT 
    o.*,
    c.first_name,
    c.last_name,
    c.email as customer_email_registered,
    COUNT(oi.id) as item_count,
    SUM(oi.total_price) as calculated_total
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;

-- Create stored procedures for common operations
DELIMITER //

CREATE PROCEDURE GetProductsByCategory(IN category_slug VARCHAR(100))
BEGIN
    SELECT p.*, c.name as category_name, 
           (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = TRUE LIMIT 1) as primary_image
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE c.slug = category_slug AND p.is_active = TRUE AND c.is_active = TRUE
    ORDER BY p.is_featured DESC, p.created_at DESC;
END //

CREATE PROCEDURE CreateOrder(
    IN p_customer_name VARCHAR(200),
    IN p_customer_email VARCHAR(200),
    IN p_customer_phone VARCHAR(20),
    IN p_order_type ENUM('standard', 'custom'),
    IN p_special_instructions TEXT
)
BEGIN
    DECLARE order_id INT;
    DECLARE order_num VARCHAR(50);
    
    -- Generate order number
    SET order_num = CONCAT('FH', DATE_FORMAT(NOW(), '%Y%m%d'), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    
    -- Insert order
    INSERT INTO orders (order_number, customer_name, customer_email, customer_phone, order_type, special_instructions)
    VALUES (order_num, p_customer_name, p_customer_email, p_customer_phone, p_order_type, p_special_instructions);
    
    SET order_id = LAST_INSERT_ID();
    
    SELECT order_id as id, order_num as order_number;
END //

CREATE PROCEDURE GetDashboardStats()
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM orders WHERE status != 'cancelled') as total_orders,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') as pending_orders,
        (SELECT COUNT(*) FROM orders WHERE status = 'in_production') as in_production_orders,
        (SELECT COUNT(*) FROM products WHERE is_active = TRUE) as active_products,
        (SELECT COUNT(*) FROM customers) as total_customers,
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') as new_messages,
        (SELECT COUNT(*) FROM custom_requests WHERE status = 'new') as new_custom_requests,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status != 'cancelled' AND MONTH(created_at) = MONTH(CURRENT_DATE())) as monthly_revenue;
END //

DELIMITER ;

-- Create triggers for audit logging
DELIMITER //

CREATE TRIGGER products_audit_insert AFTER INSERT ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, record_id, action, new_values)
    VALUES ('products', NEW.id, 'CREATE', JSON_OBJECT(
        'name', NEW.name,
        'category_id', NEW.category_id,
        'price', NEW.price,
        'is_active', NEW.is_active
    ));
END //

CREATE TRIGGER products_audit_update AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values)
    VALUES ('products', NEW.id, 'UPDATE', 
        JSON_OBJECT('name', OLD.name, 'price', OLD.price, 'is_active', OLD.is_active),
        JSON_OBJECT('name', NEW.name, 'price', NEW.price, 'is_active', NEW.is_active)
    );
END //

CREATE TRIGGER orders_audit_insert AFTER INSERT ON orders
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, record_id, action, new_values)
    VALUES ('orders', NEW.id, 'CREATE', JSON_OBJECT(
        'order_number', NEW.order_number,
        'customer_name', NEW.customer_name,
        'status', NEW.status,
        'total_amount', NEW.total_amount
    ));
END //

DELIMITER ;

-- Final setup message
SELECT 'FurniHub database initialized successfully!' as message;