const { db, DatabaseUtils } = require('../database/config');

// Sample data for seeding
const sampleData = {
    categories: [
        {
            name: 'Living Room Furniture',
            slug: 'living-room',
            description: 'Comfortable and stylish furniture for your living space',
            sort_order: 1
        },
        {
            name: 'Bedroom Furniture',
            slug: 'bedroom',
            description: 'Complete bedroom sets and individual pieces',
            sort_order: 2
        },
        {
            name: 'Office Furniture',
            slug: 'office',
            description: 'Professional furniture for home and office spaces',
            sort_order: 3
        }
    ],
    
    products: [
        {
            name: 'Premium Leather Sectional Sofa',
            slug: 'premium-leather-sectional-sofa',
            description: 'Luxurious sectional sofa crafted from premium Italian leather with solid hardwood frame. Features deep seating, plush cushions, and contemporary design perfect for modern living spaces.',
            short_description: 'Premium Italian leather sectional with hardwood frame',
            category_id: 1,
            price: 3500.00,
            deposit_percentage: 25,
            material: 'Italian Leather, Hardwood',
            dimensions: '280cm x 180cm x 90cm',
            weight: 85.5,
            color: 'Cognac Brown',
            stock_quantity: 5,
            is_featured: true
        },
        {
            name: 'Solid Oak Dining Table Set',
            slug: 'solid-oak-dining-table-set',
            description: 'Handcrafted dining table set made from solid oak wood. Includes table and 6 matching chairs with comfortable upholstered seats. Perfect for family gatherings and dinner parties.',
            short_description: 'Handcrafted oak dining set for 6 people',
            category_id: 1,
            price: 2200.00,
            deposit_percentage: 20,
            material: 'Solid Oak Wood',
            dimensions: '200cm x 100cm x 75cm',
            weight: 120.0,
            color: 'Natural Oak',
            stock_quantity: 3,
            is_featured: true
        },
        {
            name: 'Executive Office Desk with Storage',
            slug: 'executive-office-desk-storage',
            description: 'Professional executive desk with built-in storage solutions. Features multiple drawers, cable management, and a spacious work surface. Perfect for home offices and corporate environments.',
            short_description: 'Executive desk with built-in storage and cable management',
            category_id: 3,
            price: 1800.00,
            deposit_percentage: 30,
            material: 'Walnut Veneer, Steel',
            dimensions: '180cm x 90cm x 75cm',
            weight: 65.0,
            color: 'Dark Walnut',
            stock_quantity: 8,
            is_featured: false
        },
        {
            name: 'King Size Platform Bed',
            slug: 'king-size-platform-bed',
            description: 'Modern platform bed with upholstered headboard and built-in nightstands. Features clean lines and minimalist design. Includes under-bed storage compartments.',
            short_description: 'Modern platform bed with upholstered headboard',
            category_id: 2,
            price: 2800.00,
            deposit_percentage: 25,
            material: 'Oak Wood, Fabric',
            dimensions: '200cm x 220cm x 120cm',
            weight: 95.0,
            color: 'Charcoal Gray',
            stock_quantity: 4,
            is_featured: true
        },
        {
            name: 'Vintage Leather Armchair',
            slug: 'vintage-leather-armchair',
            description: 'Classic vintage-style armchair with genuine leather upholstery and brass studs. Features traditional button tufting and solid wood legs. Perfect accent piece for any room.',
            short_description: 'Classic vintage armchair with genuine leather',
            category_id: 1,
            price: 1200.00,
            deposit_percentage: 20,
            material: 'Genuine Leather, Solid Wood',
            dimensions: '85cm x 90cm x 105cm',
            weight: 35.0,
            color: 'Vintage Brown',
            stock_quantity: 6,
            is_featured: false
        }
    ],
    
    customers: [
        {
            first_name: 'Ahmed',
            last_name: 'Hassan',
            email: 'ahmed.hassan@email.com',
            phone: '+201234567890',
            address: '123 Tahrir Square, Cairo',
            city: 'Cairo',
            country: 'Egypt',
            postal_code: '11511'
        },
        {
            first_name: 'Fatma',
            last_name: 'Ali',
            email: 'fatma.ali@email.com',
            phone: '+201987654321',
            address: '456 Nile Corniche, Alexandria',
            city: 'Alexandria',
            country: 'Egypt',
            postal_code: '21500'
        },
        {
            first_name: 'Mohamed',
            last_name: 'Ibrahim',
            email: 'mohamed.ibrahim@email.com',
            phone: '+201122334455',
            address: '789 New Capital, Cairo',
            city: 'New Administrative Capital',
            country: 'Egypt',
            postal_code: '12000'
        }
    ],
    
    galleryItems: [
        {
            title: 'Custom Mahogany Dining Room Set',
            description: 'Handcrafted 10-seater dining room set made from premium mahogany wood with intricate carved details',
            category_id: 1,
            image_url: '/images/gallery/mahogany-dining-set.jpg',
            craftsman_name: 'Master Craftsman Ahmed',
            completion_time: '6 weeks',
            materials_used: 'Premium Mahogany, Brass Hardware',
            project_type: 'custom',
            is_featured: true
        },
        {
            title: 'Restored Victorian Armchair',
            description: 'Beautifully restored Victorian-era armchair with original fabric patterns and gold leaf accents',
            category_id: 1,
            image_url: '/images/gallery/victorian-armchair.jpg',
            craftsman_name: 'Restoration Expert Fatma',
            completion_time: '3 weeks',
            materials_used: 'Original Mahogany, Silk Fabric, Gold Leaf',
            project_type: 'restoration',
            is_featured: true
        },
        {
            title: 'Modern Office Suite',
            description: 'Complete modern office suite including executive desk, bookshelf, and ergonomic chair',
            category_id: 3,
            image_url: '/images/gallery/modern-office-suite.jpg',
            craftsman_name: 'Designer Mohamed',
            completion_time: '4 weeks',
            materials_used: 'Walnut Veneer, Steel, Leather',
            project_type: 'custom',
            is_featured: false
        }
    ],
    
    settings: [
        { setting_key: 'business_name', setting_value: 'FurniHub', setting_type: 'string', description: 'Business name', is_public: true },
        { setting_key: 'business_email', setting_value: 'info@furnihub.com', setting_type: 'string', description: 'Business email', is_public: true },
        { setting_key: 'business_phone', setting_value: '+201234567890', setting_type: 'string', description: 'Business phone', is_public: true },
        { setting_key: 'business_address', setting_value: 'Cairo, Egypt', setting_type: 'string', description: 'Business address', is_public: true },
        { setting_key: 'whatsapp_number', setting_value: '201234567890', setting_type: 'string', description: 'WhatsApp business number', is_public: true },
        { setting_key: 'working_hours', setting_value: 'Sunday - Thursday: 9 AM - 6 PM', setting_type: 'string', description: 'Business working hours', is_public: true },
        { setting_key: 'delivery_fee', setting_value: '50', setting_type: 'number', description: 'Standard delivery fee', is_public: true },
        { setting_key: 'free_delivery_threshold', setting_value: '1000', setting_type: 'number', description: 'Free delivery threshold amount', is_public: true },
        { setting_key: 'tax_rate', setting_value: '14', setting_type: 'number', description: 'Tax rate percentage', is_public: false },
        { setting_key: 'currency_symbol', setting_value: 'EGP', setting_type: 'string', description: 'Currency symbol', is_public: true }
    ]
};

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');
        
        // Check if data already exists
        const existingCategories = await db.count('categories');
        if (existingCategories > 6) { // More than default categories
            console.log('📊 Database already contains data. Skipping seeding.');
            console.log('💡 Use --force flag to override existing data');
            return;
        }
        
        // Seed categories
        console.log('🔄 Seeding additional categories...');
        for (const category of sampleData.categories) {
            const existing = await db.findOne('categories', { slug: category.slug });
            if (!existing) {
                await db.insert('categories', category);
                console.log(`   ✅ Added category: ${category.name}`);
            }
        }
        
        // Seed products
        console.log('🔄 Seeding products...');
        for (const product of sampleData.products) {
            const existing = await db.findOne('products', { slug: product.slug });
            if (!existing) {
                await db.insert('products', product);
                console.log(`   ✅ Added product: ${product.name}`);
            }
        }
        
        // Seed customers
        console.log('🔄 Seeding sample customers...');
        for (const customer of sampleData.customers) {
            const existing = await db.findOne('customers', { email: customer.email });
            if (!existing) {
                await db.insert('customers', customer);
                console.log(`   ✅ Added customer: ${customer.first_name} ${customer.last_name}`);
            }
        }
        
        // Seed gallery items
        console.log('🔄 Seeding gallery items...');
        for (const item of sampleData.galleryItems) {
            const existing = await db.findOne('gallery_items', { title: item.title });
            if (!existing) {
                await db.insert('gallery_items', item);
                console.log(`   ✅ Added gallery item: ${item.title}`);
            }
        }
        
        // Seed additional settings
        console.log('🔄 Seeding additional settings...');
        for (const setting of sampleData.settings) {
            const existing = await db.findOne('settings', { setting_key: setting.setting_key });
            if (!existing) {
                await db.insert('settings', setting);
                console.log(`   ✅ Added setting: ${setting.setting_key}`);
            }
        }
        
        // Create sample orders
        console.log('🔄 Creating sample orders...');
        const customers = await db.findMany('customers', {}, { limit: 3 });
        const products = await db.findMany('products', {}, { limit: 3 });
        
        for (let i = 0; i < 3; i++) {
            const customer = customers[i];
            const product = products[i];
            
            if (customer && product) {
                const orderNumber = DatabaseUtils.generateOrderNumber();
                const totalAmount = product.price;
                const depositAmount = DatabaseUtils.calculateDeposit(totalAmount, product.deposit_percentage);
                
                const orderResult = await db.insert('orders', {
                    order_number: orderNumber,
                    customer_id: customer.id,
                    customer_name: `${customer.first_name} ${customer.last_name}`,
                    customer_email: customer.email,
                    customer_phone: customer.phone,
                    customer_address: customer.address,
                    order_type: 'standard',
                    total_amount: totalAmount,
                    deposit_amount: depositAmount,
                    remaining_amount: totalAmount - depositAmount,
                    status: i === 0 ? 'pending' : i === 1 ? 'confirmed' : 'in_production'
                });
                
                await db.insert('order_items', {
                    order_id: orderResult.insertId,
                    product_id: product.id,
                    product_name: product.name,
                    product_description: product.short_description,
                    quantity: 1,
                    unit_price: product.price,
                    total_price: product.price
                });
                
                console.log(`   ✅ Created sample order: ${orderNumber}`);
            }
        }
        
        // Create sample custom requests
        console.log('🔄 Creating sample custom requests...');
        const customRequests = [
            {
                request_number: DatabaseUtils.generateRequestNumber(),
                customer_name: 'Sarah Mohamed',
                customer_email: 'sarah.mohamed@email.com',
                customer_phone: '+201555666777',
                furniture_type: 'Custom Kitchen Cabinets',
                description: 'I need custom kitchen cabinets for a modern kitchen renovation. Looking for high-quality materials and contemporary design.',
                specifications: 'L-shaped layout, soft-close drawers, quartz countertops',
                preferred_materials: 'Solid wood, stainless steel hardware',
                budget_range: '15000 - 25000 EGP',
                timeline: '6-8 weeks'
            },
            {
                request_number: DatabaseUtils.generateRequestNumber(),
                customer_name: 'Omar Khaled',
                customer_email: 'omar.khaled@email.com',
                customer_phone: '+201888999000',
                furniture_type: 'Built-in Wardrobe',
                description: 'Need a built-in wardrobe for master bedroom with sliding doors and internal organization system.',
                specifications: 'Floor to ceiling, sliding mirror doors, LED lighting',
                preferred_materials: 'MDF with wood veneer finish',
                budget_range: '8000 - 12000 EGP',
                timeline: '4-5 weeks'
            }
        ];
        
        for (const request of customRequests) {
            await db.insert('custom_requests', request);
            console.log(`   ✅ Created custom request: ${request.request_number}`);
        }
        
        console.log('\n📊 Seeding completed! Database statistics:');
        
        // Show final counts
        const tables = ['categories', 'products', 'customers', 'orders', 'gallery_items', 'custom_requests'];
        for (const table of tables) {
            const count = await db.count(table);
            console.log(`   ${table}: ${count} records`);
        }
        
        console.log('\n✅ Database seeding completed successfully!');
        
    } catch (error) {
        console.error('❌ Database seeding failed:', error);
        throw error;
    }
}

// Run seeding if called directly
if (require.main === module) {
    console.log('🌱 FurniHub Database Seeding');
    console.log('============================\n');
    
    seedDatabase()
        .then(() => {
            console.log('\n🎉 Seeding completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Seeding failed:', error.message);
            process.exit(1);
        });
}

module.exports = { seedDatabase };