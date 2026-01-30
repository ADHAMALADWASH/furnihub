# FurniHub - Professional Furniture Marketplace

A comprehensive, professional furniture marketplace backend with complete database management, RESTful API, and admin panel functionality.

## 🚀 Features

### Core Functionality
- **Complete Product Management** - Categories, products, variants, and inventory
- **Order Management System** - Standard and custom orders with status tracking
- **Customer Management** - Customer profiles, order history, and communication
- **Custom Furniture Requests** - Quote system for bespoke furniture
- **Gallery Management** - Showcase completed projects and craftsmanship
- **Contact System** - Customer inquiries and support tickets
- **Admin Dashboard** - Comprehensive management interface

### Technical Features
- **Professional Database Schema** - Normalized MySQL database with relationships
- **RESTful API** - Complete API with authentication and validation
- **Security** - JWT authentication, rate limiting, input validation, SQL injection protection
- **File Upload** - Image upload with validation and optimization
- **Audit Logging** - Track all database changes and user actions
- **Database Utilities** - Backup, migration, and seeding tools
- **Performance** - Connection pooling, caching, and optimized queries

## 📋 Prerequisites

- **Node.js** (v16.0.0 or higher)
- **MySQL** (v8.0 or higher)
- **npm** (v8.0.0 or higher)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/furnihub/backend.git
cd furnihub-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

**Required Environment Variables:**
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=furnihub

# Security
JWT_SECRET=your_super_secret_jwt_key

# Server
PORT=3000
NODE_ENV=development
```

### 4. Database Setup
```bash
# Initialize database and create tables
npm run db:init

# Seed with sample data (optional)
npm run db:seed
```

### 5. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## 🗄️ Database Schema

### Core Tables
- **categories** - Product categories with hierarchical support
- **products** - Product catalog with variants and inventory
- **product_images** - Product image management
- **customers** - Customer profiles and information
- **orders** - Order management with status tracking
- **order_items** - Individual order line items
- **custom_requests** - Custom furniture quote requests
- **contact_messages** - Customer inquiries and support
- **gallery_items** - Project showcase and portfolio
- **admin_users** - Admin user management with roles
- **settings** - Application configuration
- **audit_logs** - Change tracking and audit trail

### Key Features
- **Referential Integrity** - Foreign key constraints and cascading
- **Indexing** - Optimized indexes for performance
- **Views** - Pre-built views for common queries
- **Stored Procedures** - Complex operations and reporting
- **Triggers** - Automatic audit logging
- **Full-Text Search** - Product and content search capabilities

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login          # Admin login
POST   /api/auth/logout         # Admin logout
GET    /api/auth/me             # Get current user info
```

### Products
```
GET    /api/products            # List products (with filters)
GET    /api/products/:id        # Get product details
POST   /api/products            # Create product (admin)
PUT    /api/products/:id        # Update product (admin)
DELETE /api/products/:id        # Delete product (admin)
```

### Categories
```
GET    /api/categories          # List all categories
GET    /api/categories/:slug    # Get category by slug
POST   /api/categories          # Create category (admin)
PUT    /api/categories/:id      # Update category (admin)
```

### Orders
```
GET    /api/orders              # List orders (admin)
GET    /api/orders/:number      # Get order by number
POST   /api/orders              # Create new order
PUT    /api/orders/:id          # Update order status (admin)
```

### Custom Requests
```
GET    /api/custom-requests     # List requests (admin)
POST   /api/custom-requests     # Submit custom request
PUT    /api/custom-requests/:id # Update request (admin)
```

### Contact & Support
```
GET    /api/contact             # List messages (admin)
POST   /api/contact             # Submit contact form
PUT    /api/contact/:id         # Update message status (admin)
```

### Gallery
```
GET    /api/gallery             # List gallery items
POST   /api/gallery             # Add gallery item (admin)
PUT    /api/gallery/:id         # Update gallery item (admin)
```

### Admin Dashboard
```
GET    /api/admin/dashboard/stats    # Dashboard statistics
GET    /api/admin/users              # Admin user management
GET    /api/admin/settings           # Application settings
```

### File Upload
```
POST   /api/upload              # Upload images (admin)
```

## 🔐 Admin Credentials

**Default Admin Account:**
- **Username:** `adham`
- **Password:** `2004`

> ⚠️ **Security Note:** Change the default password immediately in production!

## 🛡️ Security Features

### Authentication & Authorization
- **JWT Tokens** - Secure authentication with expiration
- **Role-Based Access** - Admin, manager, and staff roles
- **Password Hashing** - bcrypt with configurable rounds
- **Session Management** - Token blacklisting and refresh

### Input Validation & Security
- **Express Validator** - Comprehensive input validation
- **SQL Injection Protection** - Parameterized queries
- **XSS Protection** - Input sanitization
- **Rate Limiting** - API and authentication rate limits
- **CORS Configuration** - Cross-origin request security
- **Helmet.js** - Security headers and policies

### File Upload Security
- **File Type Validation** - Allowed file extensions
- **File Size Limits** - Configurable upload limits
- **Path Traversal Protection** - Secure file naming
- **Image Optimization** - Automatic image processing

## 📊 Performance Features

### Database Optimization
- **Connection Pooling** - Efficient database connections
- **Query Optimization** - Indexed queries and views
- **Caching Strategy** - Redis integration ready
- **Pagination** - Efficient data loading

### API Performance
- **Compression** - Gzip response compression
- **Request Logging** - Morgan HTTP request logger
- **Error Handling** - Comprehensive error management
- **Health Checks** - System monitoring endpoints

## 🔧 Development Tools

### Available Scripts
```bash
npm start              # Start production server
npm run dev            # Start development server with nodemon
npm test               # Run test suite
npm run test:watch     # Run tests in watch mode
npm run lint           # Run ESLint
npm run lint:fix       # Fix ESLint issues
npm run format         # Format code with Prettier
npm run build          # Build and validate project
```

### Database Scripts
```bash
npm run db:init        # Initialize database schema
npm run db:seed        # Seed with sample data
npm run db:migrate     # Run database migrations
npm run db:backup      # Create database backup
```

### Docker Support
```bash
npm run docker:build   # Build Docker image
npm run docker:run     # Run Docker container
```

## 📁 Project Structure

```
furnihub-backend/
├── database/
│   ├── config.js           # Database configuration and utilities
│   └── init.sql           # Database schema and initial data
├── scripts/
│   ├── init-database.js   # Database initialization script
│   ├── seed-database.js   # Sample data seeding
│   └── backup-database.js # Database backup utility
├── public/
│   └── uploads/           # File upload directory
├── logs/                  # Application logs
├── tests/                 # Test files
├── server.js              # Main application server
├── package.json           # Dependencies and scripts
├── .env.example          # Environment template
└── README.md             # This file
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Categories
- **Unit Tests** - Database utilities and helpers
- **Integration Tests** - API endpoint testing
- **Authentication Tests** - Login and authorization
- **Database Tests** - Schema and data integrity

## 🚀 Deployment

### Production Setup
1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   DEBUG=false
   DB_SSL=true
   ```

2. **Database Setup**
   ```bash
   npm run db:init
   npm run db:seed
   ```

3. **SSL Configuration**
   - Configure SSL certificates
   - Update CORS settings
   - Set up reverse proxy (nginx)

4. **Process Management**
   ```bash
   # Using PM2
   npm install -g pm2
   pm2 start server.js --name furnihub-backend
   ```

### Docker Deployment
```bash
# Build image
docker build -t furnihub-backend .

# Run container
docker run -d -p 3000:3000 --env-file .env furnihub-backend
```

## 📈 Monitoring & Logging

### Application Monitoring
- **Health Check Endpoint** - `/api/health`
- **Database Health** - Connection and query monitoring
- **Performance Metrics** - Response times and throughput
- **Error Tracking** - Comprehensive error logging

### Logging Configuration
- **Winston Logger** - Structured logging with levels
- **Request Logging** - HTTP request/response logging
- **Error Logging** - Detailed error tracking
- **Audit Logging** - Database change tracking

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

### Code Standards
- **ESLint** - JavaScript linting
- **Prettier** - Code formatting
- **Husky** - Git hooks for quality checks
- **Conventional Commits** - Commit message standards

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- **API Documentation** - Available at `/api/docs` (when running)
- **Database Schema** - See `database/init.sql`
- **Environment Variables** - See `.env.example`

### Getting Help
- **Issues** - Report bugs and feature requests
- **Discussions** - Community support and questions
- **Email** - Technical support at support@furnihub.com

### Common Issues

**Database Connection Issues:**
```bash
# Check MySQL service
sudo systemctl status mysql

# Test connection
mysql -u root -p -h localhost
```

**Permission Issues:**
```bash
# Fix upload directory permissions
chmod 755 public/uploads
```

**Port Already in Use:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

## 🔄 Changelog

### Version 1.0.0 (Current)
- Initial release with complete functionality
- Professional database schema
- RESTful API with authentication
- Admin dashboard integration
- File upload system
- Comprehensive documentation

---

**Built with ❤️ by the FurniHub Team**

## 🆕 Latest Updates (v2.1) - Advanced Filtering & Product Codes

### New Features Added

#### Advanced Product Filtering System
- **Multi-criteria filtering**: Filter by categories, wood types, product types, and price range
- **Interactive price sliders**: Smooth range selection with real-time updates  
- **Smart checkbox filters**: "All" options with intelligent toggling
- **Real-time results**: Instant filtering with live result count
- **Mobile responsive**: Collapsible filter panel for mobile devices

#### Product Code Management System
- **Unique product codes**: Standardized format FH-XXX-000 (e.g., FH-DIN-001)
- **Auto-generation**: Smart code suggestions based on category and product name
- **Admin validation**: Real-time format checking and uniqueness validation
- **Order integration**: Product codes displayed in all order management interfaces
- **Easy identification**: Helps admins quickly identify products in customer orders

#### Enhanced Admin Dashboard
- **Product creation form**: Complete form with product codes, materials, and product types
- **Advanced order display**: Product codes shown in all order management screens
- **Custom order tracking**: Specialized interface for wood product orders
- **Image management**: Multiple image upload with preview functionality
- **Validation feedback**: Real-time form validation with helpful error messages

### Technical Implementation Details

#### Database Schema Updates
```sql
-- Added product code field to products table
ALTER TABLE products ADD COLUMN product_code VARCHAR(20) NOT NULL UNIQUE;
ALTER TABLE products ADD COLUMN product_type VARCHAR(100);

-- Sample product codes following FH-XXX-000 format
UPDATE products SET product_code = 'FH-DIN-001' WHERE id = 1; -- Dining table
UPDATE products SET product_code = 'FH-LIV-002' WHERE id = 2; -- Living room sofa
-- ... etc for all existing products
```

#### New API Endpoints

**Advanced Product Filtering**
```
GET /api/products/filter
Query Parameters:
- categories: Comma-separated category IDs (e.g., "1,2,3")
- woodTypes: Comma-separated wood types (e.g., "oak,mahogany")
- productTypes: Comma-separated product types (e.g., "table,chair")
- minPrice: Minimum price filter (e.g., 100)
- maxPrice: Maximum price filter (e.g., 2000)
- limit: Results per page (default: 20)
- offset: Pagination offset (default: 0)

Response:
{
  "products": [...],
  "pagination": {
    "total": 45,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

**Enhanced Product Creation**
```
POST /api/products
Body: {
  "name": "Classic Oak Dining Table",
  "product_code": "FH-DIN-001",
  "category_id": 2,
  "price": 1200.00,
  "material": "oak",
  "product_type": "table",
  "dimensions": "180cm x 90cm x 75cm",
  "description": "Handcrafted oak dining table...",
  "is_featured": true,
  "is_special": false
}

Response:
{
  "id": 123,
  "product_code": "FH-DIN-001",
  "message": "Product created successfully"
}
```

#### Frontend Enhancements

**Advanced Filtering Interface (products.html)**
- Collapsible filter panel with toggle button for mobile
- Multi-select checkboxes for categories, wood types, and product types
- Dual-range price sliders with real-time value display
- Apply/Clear filter buttons with results counter
- Smart checkbox logic (selecting specific options unchecks "All")

**Admin Product Management (admin-dashboard.html)**
- Product code input field with auto-formatting (XX-XXX-000)
- Real-time validation with visual feedback
- Smart code generation based on category selection
- Material and product type dropdown selections
- Enhanced order displays showing product codes

### Product Code System

#### Format: FH-XXX-000
- **FH**: FurniHub brand prefix
- **XXX**: Three-letter category code
- **000**: Three-digit sequential number

#### Category Codes
- **ANT**: Antiques
- **DIN**: Dining Rooms
- **BED**: Bedrooms  
- **LIV**: Living Rooms
- **CHA**: Chairs & Accessories
- **COM**: Café & Commercial
- **WOD**: Ready Wood Products

#### Benefits
- **Quick Identification**: Admins can instantly identify products in orders
- **Inventory Management**: Systematic organization of product catalog
- **Customer Service**: Faster order resolution using product codes
- **Reporting**: Better analytics and inventory tracking
- **Professional Appearance**: Standardized product identification system

### Usage Examples

#### Customer Experience
1. **Visit Products Page**: Browse furniture with advanced filtering
2. **Apply Filters**: Select categories, wood types, price range
3. **View Results**: See filtered products with live count
4. **Product Details**: Click to view individual product pages
5. **Place Order**: Use WhatsApp integration or step-by-step forms

#### Admin Workflow
1. **Login to Dashboard**: Access admin panel with credentials
2. **Add New Product**: Use enhanced form with product code generation
3. **Manage Orders**: View orders with product codes for easy identification
4. **Track Custom Orders**: Monitor wood product customization requests
5. **Update Inventory**: Manage stock levels and product information

### Performance Optimizations
- **Database Indexing**: Added indexes on product_code and filtering fields
- **Query Optimization**: Efficient filtering queries with proper joins
- **Frontend Caching**: Local storage for filter preferences
- **Lazy Loading**: Progressive loading of product images
- **Responsive Design**: Optimized for all device sizes

### Security Enhancements
- **Product Code Validation**: Server-side uniqueness checking
- **Input Sanitization**: Enhanced validation for all form inputs
- **Rate Limiting**: API endpoint protection against abuse
- **Authentication**: Secure admin access with JWT tokens

---

This update significantly enhances the FurniHub platform with professional-grade filtering capabilities and systematic product management through unique product codes. The system is now more scalable, user-friendly, and administratively efficient.