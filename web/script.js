// FurniHub JavaScript Functions - Optimized Version

// Configuration
const WHATSAPP_NUMBER = '1234567890'; // Replace with actual WhatsApp number
const API_BASE_URL = ''; // Empty for same domain, or set to your API URL
const ADMIN_CREDENTIALS = {
    username: 'adham',
    password: '2004'
};

// Local Storage Keys
const STORAGE_KEYS = {
    PRODUCTS: 'furnihub_products',
    ADMIN_SESSION: 'furnihub_admin_session',
    LANGUAGE: 'furnihub_language'
};

// Language Management - Disabled for English-only version
let currentLanguage = 'en';
let translations = {};

// Disabled language initialization
async function initializeLanguage() {
    // English only - no language switching
    currentLanguage = 'en';
}

// Disabled language setting
async function setLanguage(lang) {
    // English only - no language switching
    currentLanguage = 'en';
}

// Disabled translation function
function t(key, fallback = '') {
    // Return fallback or key for English-only version
    return fallback || key;
}

// Disabled page content update
function updatePageContent() {
    // No translation updates needed for English-only version
}

// Disabled language switcher creation
function createLanguageSwitcher() {
    // No language switcher needed for English-only version
}

// Disabled language switcher update
function updateLanguageSwitcher() {
    // No language switcher needed for English-only version
}

// Make setLanguage function globally accessible
window.setLanguage = setLanguage;

// Initialize sample data if not exists
function initializeSampleData() {
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
        const sampleProducts = [
            {
                id: 1,
                name: 'Classic Oak Dining Table',
                category: 'dining',
                deposit: 20,
                description: 'Handcrafted oak dining table for 6 people',
                price: '1200',
                material: 'Solid Oak',
                image: null
            },
            {
                id: 2,
                name: 'Modern Leather Sofa',
                category: 'living',
                deposit: 20,
                description: 'Contemporary 3-seater leather sofa',
                price: '2500',
                material: 'Premium Leather',
                image: null
            },
            {
                id: 3,
                name: 'Vintage Armchair',
                category: 'antiques',
                deposit: 50,
                description: 'Restored vintage armchair with original fabric',
                price: '800',
                material: 'Mahogany',
                image: null
            }
        ];
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(sampleProducts));
    }
}

// Product Management Functions
function getProducts() {
    const products = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return products ? JSON.parse(products) : [];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function addProduct(product) {
    const products = getProducts();
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    product.id = newId;
    products.push(product);
    saveProducts(products);
    return product;
}

function deleteProduct(productId) {
    const products = getProducts();
    const filteredProducts = products.filter(p => p.id !== productId);
    saveProducts(filteredProducts);
}

// Enhanced Category Display Names with new categories
function getCategoryDisplayName(category) {
    const categoryNames = {
        'antiques': 'Antiques',
        'dining': 'Dining Rooms',
        'bedrooms': 'Bedrooms',
        'living': 'Living Rooms',
        'chairs': 'Chairs & Accessories',
        'commercial': 'Café & Commercial',
        'cafe': 'Café & Commercial',
        'ready-wood': 'Ready Wood Products',
        'uncategorized': 'Other'
    };
    return categoryNames[category] || category;
}

// Remove WhatsApp ordering - Replace with site-based ordering
function orderProduct(productId, productName, productCode, orderType = 'ready') {
    // Redirect to order form with product details
    const params = new URLSearchParams({
        productId: productId,
        type: orderType
    });
    
    window.location.href = `order-form.html?${params.toString()}`;
}

function orderCustomProduct() {
    // Redirect to order form for custom products
    const params = new URLSearchParams({
        productId: 'custom',
        type: 'custom'
    });
    
    window.location.href = `order-form.html?${params.toString()}`;
}

function handleCustomRequest() {
    // Redirect to order form for custom products
    const params = new URLSearchParams({
        productId: 'custom',
        type: 'custom'
    });
    
    window.location.href = `order-form.html?${params.toString()}`;
}

// Contact form functionality
function handleContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    const formData = new FormData(form);
    
    const contactData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        newsletter: formData.get('newsletter') === 'on'
    };
    
    // Validate required fields
    if (!contactData.firstName || !contactData.lastName || !contactData.email || !contactData.subject || !contactData.message) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Create WhatsApp message
    const whatsappMessage = `Hello! I'm contacting you through the FurniHub website.

Name: ${contactData.firstName} ${contactData.lastName}
Email: ${contactData.email}
Phone: ${contactData.phone || 'Not provided'}
Subject: ${contactData.subject}

Message:
${contactData.message}

${contactData.newsletter ? 'I would like to receive updates about new products and offers.' : ''}

Please get back to me at your earliest convenience.

Thank you!`;
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(whatsappUrl, '_blank');
    
    // Reset form and show success message
    form.reset();
    showNotification('Your message has been sent via WhatsApp! We\'ll get back to you soon.', 'success');
}

// Enhanced notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification fixed top-20 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl transform translate-x-full transition-all duration-300 ${
        type === 'success' ? 'bg-green-600/90 text-white border border-green-500/30' :
        type === 'error' ? 'bg-red-600/90 text-white border border-red-500/30' :
        'bg-primary/90 text-white border border-primary/30'
    } backdrop-blur-lg`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                'fa-info-circle'
            } mr-3"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Optimized display products function with performance improvements
function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    const noProducts = document.getElementById('noProducts');
    
    if (!productsGrid) return;
    
    if (!products || products.length === 0) {
        productsGrid.innerHTML = '';
        if (noProducts) {
            noProducts.classList.remove('hidden');
            noProducts.textContent = 'No products found matching your criteria';
        }
        return;
    }
    
    if (noProducts) noProducts.classList.add('hidden');
    
    // Use DocumentFragment for better performance
    const fragment = document.createDocumentFragment();
    
    products.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'group bg-black/30 backdrop-blur-lg border border-primary/20 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20';
        productCard.setAttribute('data-aos', 'fade-up');
        productCard.setAttribute('data-aos-delay', index * 100);
        
        // Safely handle product data
        const productName = product.name || 'Unnamed Product';
        const productPrice = parseFloat(product.price || 0);
        const depositPercentage = product.deposit_percentage || product.deposit || 20;
        const categoryName = getCategoryDisplayName(product.category_name || product.category || 'uncategorized');
        const productCode = product.product_code || product.id || 'N/A';
        const productId = product.id || 0;
        const primaryImage = product.primary_image || product.image;
        const description = product.short_description || product.description || '';
        
        productCard.innerHTML = `
            <div class="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
                ${primaryImage ? 
                    `<img src="${primaryImage}" alt="${productName}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy">` :
                    `<div class="text-center text-gray-500">
                        <i class="fas fa-image text-4xl mb-2"></i>
                        <p class="text-sm">No Image Available</p>
                    </div>`
                }
                <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                ${product.is_special ? `
                    <div class="absolute top-4 left-4 bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold flex items-center">
                        <i class="fas fa-star mr-1"></i>Special
                    </div>
                ` : ''}
                ${productCode !== 'N/A' ? `
                    <div class="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-xs font-mono">
                        ${productCode}
                    </div>
                ` : ''}
            </div>
            <div class="p-6">
                <div class="flex items-start justify-between mb-3">
                    <h3 class="text-xl font-bold text-white group-hover:text-primary transition-colors duration-300 line-clamp-2">${productName}</h3>
                    <span class="px-3 py-1 bg-primary/20 text-primary text-sm rounded-full font-medium whitespace-nowrap ml-2">${depositPercentage}%</span>
                </div>
                <p class="text-primary font-medium text-sm mb-2 uppercase tracking-wide">${categoryName}</p>
                ${description ? `<p class="text-gray-400 text-sm mb-4 line-clamp-2">${description}</p>` : ''}
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm text-gray-400">
                        <i class="fas fa-coins mr-1 text-primary"></i>
                        Deposit: ${depositPercentage}%
                    </div>
                    <div class="text-lg font-bold text-white">
                        $${productPrice.toFixed(2)}
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="orderProduct(${productId}, '${productName.replace(/'/g, "\\'")}', '${productCode}', 'ready')" 
                        class="flex-1 group/btn relative px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <span class="relative z-10 flex items-center justify-center">
                            <i class="fas fa-shopping-cart mr-2"></i>
                            Order
                        </span>
                        <div class="absolute inset-0 bg-gradient-to-r from-secondary to-primary rounded-full opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                    </button>
                    <a href="product-details.html?id=${productId}" class="px-4 py-2 bg-black/50 border border-primary/30 text-primary font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:bg-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <i class="fas fa-eye"></i>
                    </a>
                </div>
            </div>
        `;
        
        fragment.appendChild(productCard);
    });
    
    // Clear and append all at once for better performance
    productsGrid.innerHTML = '';
    productsGrid.appendChild(fragment);
    
    // Reinitialize AOS for new elements
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// Enhanced filtering functions
async function loadProductsWithFilters(filters) {
    try {
        // Build query parameters
        const params = new URLSearchParams();
        
        if (filters.categories && filters.categories.length > 0) {
            params.append('categories', filters.categories.join(','));
        }
        if (filters.woodTypes && filters.woodTypes.length > 0) {
            params.append('woodTypes', filters.woodTypes.join(','));
        }
        if (filters.productTypes && filters.productTypes.length > 0) {
            params.append('productTypes', filters.productTypes.join(','));
        }
        if (filters.minPrice > 0) {
            params.append('minPrice', filters.minPrice);
        }
        if (filters.maxPrice < 5000) {
            params.append('maxPrice', filters.maxPrice);
        }
        
        const response = await fetch(`${API_BASE_URL}/api/products/filter?${params.toString()}`);
        
        if (response.ok) {
            const data = await response.json();
            displayProducts(data.products || data);
            updateResultsCount(data.products ? data.products.length : data.length);
        } else {
            // Fallback to local filtering
            const allProducts = getProducts();
            const filteredProducts = filterProductsLocally(allProducts, filters);
            displayProducts(filteredProducts);
            updateResultsCount(filteredProducts.length);
        }
    } catch (error) {
        console.error('Error loading filtered products:', error);
        // Fallback to local filtering
        const allProducts = getProducts();
        const filteredProducts = filterProductsLocally(allProducts, filters);
        displayProducts(filteredProducts);
        updateResultsCount(filteredProducts.length);
    }
}

function filterProductsLocally(products, filters) {
    return products.filter(product => {
        // Category filter
        if (filters.categories && filters.categories.length > 0) {
            const categoryMatch = filters.categories.some(cat => 
                product.category_id == cat || product.category === cat
            );
            if (!categoryMatch) return false;
        }
        
        // Wood type filter
        if (filters.woodTypes && filters.woodTypes.length > 0) {
            const woodMatch = filters.woodTypes.some(wood => 
                product.material && product.material.toLowerCase().includes(wood.toLowerCase())
            );
            if (!woodMatch) return false;
        }
        
        // Enhanced product type filter with antiques and cafe support
        if (filters.productTypes && filters.productTypes.length > 0) {
            const typeMatch = filters.productTypes.some(type => {
                const productName = product.name.toLowerCase();
                const productType = (product.product_type || '').toLowerCase();
                const category = (product.category || '').toLowerCase();
                
                // Enhanced matching logic for antiques and cafe
                if (type === 'antique') {
                    return category.includes('antique') || 
                           productName.includes('antique') || 
                           productName.includes('vintage') ||
                           productName.includes('classic') ||
                           category.includes('vintage');
                }
                if (type === 'cafe') {
                    return category.includes('cafe') || 
                           category.includes('commercial') || 
                           productName.includes('cafe') || 
                           productName.includes('restaurant') ||
                           productName.includes('commercial');
                }
                
                return productName.includes(type) || productType.includes(type);
            });
            if (!typeMatch) return false;
        }
        
        // Price filter
        const price = parseFloat(product.price || 0);
        if (price < filters.minPrice || price > filters.maxPrice) {
            return false;
        }
        
        return true;
    });
}

function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = count;
    }
}

// Load and Display Products
function loadProducts(categoryFilter = '') {
    const products = getProducts();
    const filteredProducts = categoryFilter ? 
        products.filter(p => p.category === categoryFilter) : products;
    
    displayProducts(filteredProducts);
}

// Category Navigation
function navigateToCategory(category) {
    window.location.href = `products.html?category=${category}`;
}

// Gallery functionality
function filterGallery(category) {
    // Update active filter button
    document.querySelectorAll('.gallery-filter').forEach(btn => {
        btn.classList.remove('active');
        btn.classList.add('bg-wood-dark/30', 'text-wood');
        btn.classList.remove('bg-primary', 'text-wood-light');
    });
    
    if (event && event.target) {
        event.target.classList.add('active');
        event.target.classList.remove('bg-wood-dark/30', 'text-wood');
        event.target.classList.add('bg-primary', 'text-wood-light');
    }
    
    // Filter gallery items (implementation depends on gallery structure)
    console.log('Filtering gallery by category:', category);
}

// FAQ Toggle Function
function toggleFAQ(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (content.classList.contains('hidden')) {
        content.classList.remove('hidden');
        icon.style.transform = 'rotate(180deg)';
    } else {
        content.classList.add('hidden');
        icon.style.transform = 'rotate(0deg)';
    }
}

// Backend Integration Functions
async function loadProductsFromBackend(categoryFilter = '') {
    try {
        const url = categoryFilter ? 
            `${API_BASE_URL}/api/products?category=${categoryFilter}&lang=${currentLanguage}` :
            `${API_BASE_URL}/api/products?lang=${currentLanguage}`;
        
        const response = await fetch(url);
        
        if (response.ok) {
            const data = await response.json();
            const products = data.products || data;
            displayProducts(products);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error loading products from backend:', error);
        return false;
    }
}

// Enhanced loadProducts function with backend integration
async function loadProductsEnhanced(categoryFilter = '') {
    const backendSuccess = await loadProductsFromBackend(categoryFilter);
    if (!backendSuccess) {
        // Fallback to local storage
        loadProducts(categoryFilter);
    }
}

// Load Hot Offers
async function loadHotOffers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/hot-offers`);
        const offers = await response.json();
        
        const container = document.getElementById('hotOffersContainer');
        if (!container) return;
        
        if (offers.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-center py-8 col-span-full">No hot offers available at the moment.</p>';
            return;
        }
        
        container.innerHTML = offers.map((offer, index) => `
            <div class="group bg-black/40 backdrop-blur-lg border border-primary/20 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
                    ${offer.image_url ? 
                        `<img src="${offer.image_url}" alt="${offer.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">` :
                        `<div class="text-center text-gray-500">
                            <i class="fas fa-fire text-4xl mb-2 text-primary"></i>
                            <p class="text-sm">Hot Offer</p>
                        </div>`
                    }
                    <div class="absolute top-4 right-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold">
                        ${offer.discount_percentage}% OFF
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div class="p-6">
                    <h3 class="text-xl font-bold text-white group-hover:text-primary transition-colors duration-300 mb-2">${offer.title}</h3>
                    ${offer.description ? `<p class="text-gray-400 text-sm mb-4 line-clamp-2">${offer.description}</p>` : ''}
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <p class="text-gray-400 text-sm line-through">$${parseFloat(offer.original_price).toFixed(2)}</p>
                            <p class="text-primary font-bold text-xl">$${parseFloat(offer.discounted_price).toFixed(2)}</p>
                        </div>
                        ${offer.end_date ? `<div class="text-right">
                            <p class="text-gray-400 text-xs">Ends:</p>
                            <p class="text-white text-sm">${new Date(offer.end_date).toLocaleDateString()}</p>
                        </div>` : ''}
                    </div>
                    <button onclick="orderHotOffer('${offer.title}', ${offer.discounted_price})" 
                        class="w-full group/btn relative px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <span class="relative z-10 flex items-center justify-center">
                            <i class="fas fa-shopping-cart mr-2"></i>
                            Order Now
                        </span>
                        <div class="absolute inset-0 bg-gradient-to-r from-secondary to-primary rounded-full opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading hot offers:', error);
        const container = document.getElementById('hotOffersContainer');
        if (container) {
            container.innerHTML = '<p class="text-gray-400 text-center py-8 col-span-full">Failed to load hot offers.</p>';
        }
    }
}

// Load Special Products
async function loadSpecialProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/products/special`);
        const products = await response.json();
        
        const container = document.getElementById('specialProductsContainer');
        if (!container) return;
        
        if (products.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-center py-8 col-span-full">No special products available at the moment.</p>';
            return;
        }
        
        container.innerHTML = products.map((product, index) => `
            <div class="group bg-black/30 backdrop-blur-lg border border-primary/20 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
                    ${product.primary_image ? 
                        `<img src="${product.primary_image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">` :
                        `<div class="text-center text-gray-500">
                            <i class="fas fa-image text-4xl mb-2"></i>
                            <p class="text-sm">No Image Available</p>
                        </div>`
                    }
                    <div class="absolute top-4 left-4 bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold flex items-center">
                        <i class="fas fa-star mr-1"></i>
                        Special
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div class="p-6">
                    <div class="flex items-start justify-between mb-3">
                        <h3 class="text-xl font-bold text-white group-hover:text-primary transition-colors duration-300">${product.name}</h3>
                        <span class="px-3 py-1 bg-primary/20 text-primary text-sm rounded-full font-medium">${product.deposit_percentage}%</span>
                    </div>
                    <p class="text-primary font-medium text-sm mb-2 uppercase tracking-wide">${product.category_name}</p>
                    ${product.short_description ? `<p class="text-gray-400 text-sm mb-4 line-clamp-2">${product.short_description}</p>` : ''}
                    <div class="flex items-center justify-between">
                        <div class="text-sm text-gray-400">
                            <i class="fas fa-coins mr-1 text-primary"></i>
                            Deposit: ${product.deposit_percentage}%
                        </div>
                        <button onclick="orderProduct(${product.id}, '${product.name}', '${product.product_code}', 'ready')" 
                            class="group/btn relative px-6 py-2 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-primary/25 focus:outline-none focus:ring-2 focus:ring-primary/50">
                            <span class="relative z-10 flex items-center">
                                <i class="fas fa-shopping-cart mr-2"></i>
                                Order
                            </span>
                            <div class="absolute inset-0 bg-gradient-to-r from-secondary to-primary rounded-full opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                        </button>
                        <a href="product-details.html?id=${product.id}" class="group/btn relative px-4 py-2 bg-black/50 border border-primary/30 text-primary font-semibold rounded-full transition-all duration-300 transform hover:scale-105 hover:bg-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/50 ml-2">
                            <span class="relative z-10 flex items-center">
                                <i class="fas fa-eye mr-2"></i>
                                Details
                            </span>
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading special products:', error);
        const container = document.getElementById('specialProductsContainer');
        if (container) {
            container.innerHTML = '<p class="text-gray-400 text-center py-8 col-span-full">Failed to load special products.</p>';
        }
    }
}

// Order Hot Offer function
function orderHotOffer(offerTitle, discountedPrice) {
    const message = `Hello! I'm interested in this hot offer from FurniHub:

Offer: ${offerTitle}
Special Price: $${discountedPrice.toFixed(2)}

Please provide more details about availability and delivery.

Thank you!`;
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Show payment modal
    showPaymentModal(discountedPrice, discountedPrice * 0.2); // 20% deposit
    
    // Show notification and redirect to confirmation page
    showNotification('Hot offer order submitted! Redirecting to confirmation page...', 'success');
    setTimeout(() => {
        window.location.href = 'order-confirmation.html';
    }, 2000);
}

// Initialize app
document.addEventListener('DOMContentLoaded', async function() {
    initializeSampleData();
    
    // Load hot offers and special products on home page
    if (document.getElementById('hotOffersContainer')) {
        await loadHotOffers();
    }
    if (document.getElementById('specialProductsContainer')) {
        await loadSpecialProducts();
    }
    
    // Handle category cards on home page
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.dataset.category;
            if (category) {
                navigateToCategory(category);
            }
        });
    });
    
    // Handle URL parameters for category filtering
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam && document.getElementById('categoryFilter')) {
        document.getElementById('categoryFilter').value = categoryParam;
        loadProducts(categoryParam);
    } else if (document.getElementById('productsGrid')) {
        // Try to load from backend first, fallback to local
        const backendSuccess = await loadProductsFromBackend();
        if (!backendSuccess) {
            loadProducts();
        }
    }
    
    // Setup custom form handler
    const customForm = document.getElementById('customForm');
    if (customForm) {
        customForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleCustomRequest();
        });
    }
    
    // Setup contact form handler
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactForm();
        });
    }
    
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }
});

// Admin Authentication Functions
function handleAdminLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
        window.location.href = 'admin-dashboard.html';
    } else {
        if (errorDiv) errorDiv.classList.remove('hidden');
    }
}

function isAdminLoggedIn() {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'true';
}

function logout() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    window.location.href = 'admin-login.html';
}

// Payment Modal Functions
function showPaymentModal(total, deposit) {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        document.getElementById('paymentTotal').textContent = '$' + total.toFixed(2);
        document.getElementById('paymentDeposit').textContent = '$' + deposit.toFixed(2);
        modal.classList.remove('hidden');
    }
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Admin Dashboard Functions
function switchAdminTab(tabName) {
    // Hide all content
    document.querySelectorAll('.admin-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active', 'bg-primary', 'text-white');
        tab.classList.add('bg-black/30', 'text-gray-300');
    });
    
    // Show selected content
    const selectedContent = document.getElementById(tabName + '-tab');
    if (selectedContent) {
        selectedContent.classList.remove('hidden');
    }
    
    // Add active class to selected tab
    if (event && event.target) {
        event.target.classList.add('active', 'bg-primary', 'text-white');
        event.target.classList.remove('bg-black/30', 'text-gray-300');
    }
    
    // Load content based on tab
    if (tabName === 'hot-offers') {
        loadAdminHotOffers();
    } else if (tabName === 'products') {
        loadAdminProducts();
    }
}

// Admin Hot Offers Management
function showAddOfferModal() {
    const modal = document.getElementById('addOfferModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeAddOfferModal() {
    const modal = document.getElementById('addOfferModal');
    if (modal) {
        modal.classList.add('hidden');
        const form = document.getElementById('addOfferForm');
        if (form) form.reset();
    }
}

function showAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.classList.add('hidden');
        const form = document.getElementById('addProductForm');
        if (form) form.reset();
    }
}

// Load admin hot offers
async function loadAdminHotOffers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/hot-offers`);
        const offers = await response.json();
        
        const container = document.getElementById('hotOffersList');
        if (!container) return;
        
        if (offers.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-center py-8">No hot offers found. Create your first offer!</p>';
            return;
        }
        
        container.innerHTML = offers.map(offer => `
            <div class="p-4 bg-dark/50 rounded-lg border border-gray-700">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="text-white font-medium">${offer.title}</h4>
                        <p class="text-gray-400 text-sm">${offer.description || ''}</p>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="px-3 py-1 bg-primary/20 text-primary text-sm rounded-full">${offer.discount_percentage}% OFF</span>
                        <button onclick="deleteOffer(${offer.id})" class="text-red-400 hover:text-red-300">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <p class="text-gray-400">Original Price:</p>
                        <p class="text-white">$${parseFloat(offer.original_price).toFixed(2)}</p>
                    </div>
                    <div>
                        <p class="text-gray-400">Discounted Price:</p>
                        <p class="text-primary font-semibold">$${parseFloat(offer.discounted_price).toFixed(2)}</p>
                    </div>
                    <div>
                        <p class="text-gray-400">End Date:</p>
                        <p class="text-white">${offer.end_date ? new Date(offer.end_date).toLocaleDateString() : 'No end date'}</p>
                    </div>
                    <div>
                        <p class="text-gray-400">Status:</p>
                        <p class="text-${offer.is_active ? 'green' : 'red'}-400">${offer.is_active ? 'Active' : 'Inactive'}</p>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading admin hot offers:', error);
        const container = document.getElementById('hotOffersList');
        if (container) {
            container.innerHTML = '<p class="text-red-400 text-center py-8">Failed to load hot offers.</p>';
        }
    }
}

// Load admin products
async function loadAdminProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/products`);
        const data = await response.json();
        const products = data.products || data;
        
        // Update products table if it exists
        const tbody = document.querySelector('#products-tab tbody');
        if (tbody && products.length > 0) {
            tbody.innerHTML = products.slice(0, 10).map(product => `
                <tr class="border-b border-gray-800">
                    <td class="py-4">
                        <div class="flex items-center">
                            <div class="w-12 h-12 bg-gray-700 rounded-lg mr-3"></div>
                            <div>
                                <p class="font-medium">${product.name}</p>
                                <p class="text-gray-400 text-sm">${product.short_description || 'No description'}</p>
                            </div>
                        </div>
                    </td>
                    <td class="py-4 text-gray-300">${product.category_name || 'Unknown'}</td>
                    <td class="py-4 text-gray-300">$${parseFloat(product.price || 0).toFixed(2)}</td>
                    <td class="py-4 text-gray-300">${product.stock_quantity || 0}</td>
                    <td class="py-4">
                        <span class="px-3 py-1 bg-${product.is_active ? 'green' : 'red'}-600/20 text-${product.is_active ? 'green' : 'red'}-400 text-sm rounded-full">
                            ${product.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="py-4">
                        <button class="text-primary hover:text-secondary mr-3">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="deleteProduct(${product.id})" class="text-red-400 hover:text-red-300">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading admin products:', error);
    }
}

// Delete offer function
async function deleteOffer(offerId) {
    if (!confirm('Are you sure you want to delete this offer?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/hot-offers/${offerId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });
        
        if (response.ok) {
            loadAdminHotOffers();
            showNotification('Offer deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete offer', 'error');
        }
    } catch (error) {
        console.error('Error deleting offer:', error);
        showNotification('Failed to delete offer', 'error');
    }
}

// Delete product function
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });
        
        if (response.ok) {
            loadAdminProducts();
            showNotification('Product deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete product', 'error');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Failed to delete product', 'error');
    }
}

// Order Management Functions (Admin Only)
function updateOrderStatus(orderId, newStatus) {
    // Update order status
    showNotification(`Order status updated to ${newStatus}`, 'success');
    
    // In a real implementation, this would make an API call to update the database
    console.log(`Updating order ${orderId} to status: ${newStatus}`);
}

function viewOrderDetails(orderId) {
    // Show order details modal or navigate to details page
    showNotification('Opening order details...', 'info');
    
    // In a real implementation, this would show a detailed modal or navigate to order details page
    console.log(`Viewing details for order ${orderId}`);
}

function contactCustomer(phoneNumber, orderNumber) {
    const message = `Hello! This is regarding your FurniHub order ${orderNumber}. 

We wanted to update you on your order status. Please let us know if you have any questions.

Thank you for choosing FurniHub!`;
    
    const whatsappUrl = `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

function closeOrder(orderId) {
    if (!confirm('Are you sure you want to close this order? This action cannot be undone.')) return;
    
    // Only admin can close orders
    showNotification('Order closed successfully. Customer will be notified.', 'success');
    
    // In a real implementation, this would update the database and send notification
    console.log(`Closing order ${orderId}`);
}

function filterOrders() {
    const statusFilter = document.getElementById('orderStatusFilter')?.value;
    const dateFilter = document.getElementById('orderDateFilter')?.value;
    
    showNotification(`Filtering orders by status: ${statusFilter || 'All'} and date: ${dateFilter || 'All'}`, 'info');
    
    // In a real implementation, this would filter the orders list
    console.log(`Filtering orders: status=${statusFilter}, date=${dateFilter}`);
}

// Calculate discounted price automatically
function calculateDiscountedPrice() {
    const originalPriceInput = document.getElementById('offerOriginalPrice');
    const discountInput = document.getElementById('offerDiscount');
    const discountedPriceInput = document.getElementById('offerDiscountedPrice');
    
    if (originalPriceInput && discountInput && discountedPriceInput) {
        const originalPrice = parseFloat(originalPriceInput.value) || 0;
        const discount = parseFloat(discountInput.value) || 0;
        const discountedPrice = originalPrice * (1 - discount / 100);
        discountedPriceInput.value = discountedPrice.toFixed(2);
    }
}

// Make functions globally accessible
window.showPaymentModal = showPaymentModal;
window.closePaymentModal = closePaymentModal;
window.switchAdminTab = switchAdminTab;
window.showAddOfferModal = showAddOfferModal;
window.closeAddOfferModal = closeAddOfferModal;
window.showAddProductModal = showAddProductModal;
window.closeAddProductModal = closeAddProductModal;
window.deleteOffer = deleteOffer;
window.deleteProduct = deleteProduct;
window.calculateDiscountedPrice = calculateDiscountedPrice;
window.updateOrderStatus = updateOrderStatus;
window.viewOrderDetails = viewOrderDetails;
window.contactCustomer = contactCustomer;
window.closeOrder = closeOrder;
window.filterOrders = filterOrders;
window.loadProductsWithFilters = loadProductsWithFilters;
window.updateResultsCount = updateResultsCount;
window.filterProductsLocally = filterProductsLocally;