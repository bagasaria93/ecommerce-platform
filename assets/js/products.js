let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const productsPerPage = 12;

function loadProducts() {
    allProducts = StorageManager.getProducts();
    applyFilters();
}

function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const selectedCategories = Array.from(document.querySelectorAll('.category-filter:checked'))
        .map(cb => cb.value)
        .filter(v => v !== '');
    const selectedPrice = document.querySelector('.price-filter:checked')?.value;
    const selectedRating = document.querySelector('.rating-filter:checked')?.value;
    const selectedBrands = Array.from(document.querySelectorAll('.brand-filter:checked'))
        .map(cb => cb.value);

    filteredProducts = allProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                            product.description.toLowerCase().includes(searchTerm);
        
        const matchesCategory = selectedCategories.length === 0 || 
                              selectedCategories.includes(product.category);
        
        let matchesPrice = true;
        if (selectedPrice) {
            const [min, max] = selectedPrice.split('-').map(Number);
            matchesPrice = product.price >= min && product.price <= max;
        }
        
        let matchesRating = true;
        if (selectedRating) {
            matchesRating = product.rating >= parseFloat(selectedRating);
        }
        
        const matchesBrand = selectedBrands.length === 0 || 
                           selectedBrands.includes(product.brand);
        
        return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesBrand;
    });

    applySorting();
    displayProducts();
}

function applySorting() {
    const sortValue = document.getElementById('sortSelect').value;
    
    switch(sortValue) {
        case 'newest':
            filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        default:
            break;
    }
}

function displayProducts() {
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;
    const productsToShow = filteredProducts.slice(start, end);
    
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = productsToShow.map(product => `
        <div class="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition group">
            <div class="relative overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-64 object-cover group-hover:scale-110 transition duration-300">
                ${product.stock < 10 ? 
                    '<span class="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">Limited</span>' : 
                    '<span class="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">In Stock</span>'
                }
                <button onclick="openQuickView(${product.id})" class="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                </button>
            </div>
            <div class="p-4">
                <h3 class="font-semibold text-lg mb-2 line-clamp-2 h-14">${product.name}</h3>
                <div class="flex items-center mb-2">
                    <div class="flex text-yellow-400 text-sm">
                        ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                    </div>
                    <span class="text-gray-500 text-xs ml-2">(${product.reviews})</span>
                </div>
                <div class="text-2xl font-bold text-primary-medium mb-4">${formatRupiah(product.price)}</div>
                <div class="flex gap-2">
                    <button onclick="addToCartFromList(${product.id})" class="flex-1 bg-primary-medium text-white px-4 py-2 rounded-full hover:bg-primary-deep transition font-semibold">
                        Add to Cart
                    </button>
                    <a href="product-detail.html?id=${product.id}" class="px-4 py-2 border-2 border-primary-medium text-primary-medium rounded-full hover:bg-primary-medium hover:text-white transition">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
    
    updateResultCount();
    displayPagination();
}

function updateResultCount() {
    const start = (currentPage - 1) * productsPerPage + 1;
    const end = Math.min(currentPage * productsPerPage, filteredProducts.length);
    document.getElementById('resultCount').textContent = 
        `Showing ${start}-${end} of ${filteredProducts.length} products`;
}

function displayPagination() {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    for (let i = 1; i <= totalPages; i++) {
        html += `
            <button onclick="goToPage(${i})" class="px-4 py-2 ${i === currentPage ? 'bg-primary-medium text-white' : 'bg-white text-gray-700 hover:bg-gray-100'} border rounded-lg mx-1">
                ${i}
            </button>
        `;
    }
    
    pagination.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    displayProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearFilters() {
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = false);
    document.querySelectorAll('.category-filter')[0].checked = true;
    document.querySelectorAll('.price-filter').forEach(rb => rb.checked = false);
    document.querySelectorAll('.rating-filter').forEach(rb => rb.checked = false);
    document.querySelectorAll('.brand-filter').forEach(cb => cb.checked = false);
    document.getElementById('searchInput').value = '';
    currentPage = 1;
    applyFilters();
}

function searchProducts() {
    currentPage = 1;
    applyFilters();
}

function addToCartFromList(productId) {
    CartManager.addItem(productId, 1);
    showNotification('Product added to cart!', 'success');
}

function openQuickView(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    const modal = document.getElementById('quickViewModal');
    const content = document.getElementById('quickViewContent');
    
    content.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <img src="${product.image}" alt="${product.name}" class="w-full rounded-lg">
            </div>
            <div>
                <h3 class="text-2xl font-bold mb-4">${product.name}</h3>
                <div class="flex items-center mb-4">
                    <div class="flex text-yellow-400">
                        ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                    </div>
                    <span class="ml-2 text-gray-600">(${product.reviews} reviews)</span>
                </div>
                <div class="text-3xl font-bold text-primary-medium mb-4">${formatRupiah(product.price)}</div>
                <p class="text-gray-700 mb-6">${product.description.substring(0, 200)}...</p>
                <div class="flex gap-4">
                    <button onclick="addToCartFromList(${product.id}); closeQuickView();" class="flex-1 bg-primary-medium text-white px-6 py-3 rounded-full hover:bg-primary-deep transition font-semibold">
                        Add to Cart
                    </button>
                    <a href="product-detail.html?id=${product.id}" class="flex-1 border-2 border-primary-medium text-primary-medium px-6 py-3 rounded-full hover:bg-primary-medium hover:text-white transition font-semibold text-center">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeQuickView() {
    const modal = document.getElementById('quickViewModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function loadBrandFilters() {
    const products = StorageManager.getProducts();
    const brands = [...new Set(products.map(p => p.brand))].sort();
    
    const container = document.getElementById('brandFilters');
    container.innerHTML = brands.map(brand => `
        <label class="flex items-center">
            <input type="checkbox" value="${brand}" class="brand-filter w-4 h-4 text-primary-medium rounded">
            <span class="ml-2 text-sm">${brand}</span>
        </label>
    `).join('');
    
    document.querySelectorAll('.brand-filter').forEach(cb => {
        cb.addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    StorageManager.initialize();
    loadProducts();
    loadBrandFilters();
    updateCartBadge();
    
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        const categoryMap = {
            'smartphone': 'Smartphone',
            'laptop': 'Laptop',
            'audio': 'Audio',
            'aksesoris': 'Aksesoris'
        };
        const categoryValue = categoryMap[category];
        if (categoryValue) {
            document.querySelectorAll('.category-filter').forEach(cb => {
                cb.checked = cb.value === categoryValue;
            });
            applyFilters();
        }
    }
    
    document.querySelectorAll('.category-filter, .price-filter, .rating-filter').forEach(input => {
        input.addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });
    
    document.getElementById('sortSelect').addEventListener('change', () => {
        currentPage = 1;
        applyFilters();
    });
    
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchProducts();
        }
    });
    
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.toggle('hidden');
    });
});