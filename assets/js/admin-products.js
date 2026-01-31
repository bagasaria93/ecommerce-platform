let allProducts = [];
let editingProductId = null;

function loadProductsTable() {
    allProducts = StorageManager.getProducts();
    filterProducts();
}

function filterProducts() {
    const searchTerm = document.getElementById('searchProducts').value.toLowerCase();
    const category = document.getElementById('filterCategory').value;
    
    let filtered = allProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || product.category === category;
        return matchesSearch && matchesCategory;
    });
    
    displayProductsTable(filtered);
}

function displayProductsTable(products) {
    const tbody = document.getElementById('productsTableBody');
    
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-gray-500">No products found</td></tr>';
        return;
    }
    
    tbody.innerHTML = products.map(product => `
        <tr class="border-b hover:bg-gray-50">
            <td class="px-6 py-4">
                <img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg">
            </td>
            <td class="px-6 py-4">
                <div class="font-semibold">${product.name}</div>
                <div class="text-sm text-gray-600">${product.brand}</div>
            </td>
            <td class="px-6 py-4">${product.category}</td>
            <td class="px-6 py-4 font-semibold">${formatRupiah(product.price)}</td>
            <td class="px-6 py-4">
                <span class="${product.stock < 10 ? 'text-red-600' : 'text-green-600'} font-semibold">
                    ${product.stock}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                    ${product.status.toUpperCase()}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="flex justify-center gap-2">
                    <button onclick="editProduct(${product.id})" class="text-blue-600 hover:text-blue-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="text-red-600 hover:text-red-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function openProductModal(productId = null) {
    editingProductId = productId;
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    form.reset();
    
    if (productId) {
        const product = allProducts.find(p => p.id === productId);
        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productBrand').value = product.brand;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productSpecifications').value = product.specifications;
        document.querySelector(`input[name="productStatus"][value="${product.status}"]`).checked = true;
    } else {
        document.getElementById('modalTitle').textContent = 'Add Product';
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeProductModal() {
    document.getElementById('productModal').classList.add('hidden');
    document.getElementById('productModal').classList.remove('flex');
    editingProductId = null;
}

function editProduct(id) {
    openProductModal(id);
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        allProducts = allProducts.filter(p => p.id !== id);
        StorageManager.saveProducts(allProducts);
        loadProductsTable();
        showNotification('Product deleted successfully', 'success');
    }
}

document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const brand = document.getElementById('productBrand').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const description = document.getElementById('productDescription').value;
    const specifications = document.getElementById('productSpecifications').value;
    const status = document.querySelector('input[name="productStatus"]:checked').value;
    
    if (productId) {
        const index = allProducts.findIndex(p => p.id === parseInt(productId));
        allProducts[index] = {
            ...allProducts[index],
            name,
            slug: slugify(name),
            category,
            brand,
            price,
            stock,
            description,
            specifications,
            status
        };
        showNotification('Product updated successfully', 'success');
    } else {
        const newId = allProducts.length > 0 ? Math.max(...allProducts.map(p => p.id)) + 1 : 1;
        const newProduct = {
            id: newId,
            name,
            slug: slugify(name),
            category,
            brand,
            price,
            stock,
            image: `https://placehold.co/400x400/ea580c/ffffff?text=${encodeURIComponent(name.substring(0, 20))}`,
            description,
            specifications,
            rating: 4.5,
            reviews: 0,
            status,
            createdAt: new Date().toISOString()
        };
        allProducts.push(newProduct);
        showNotification('Product added successfully', 'success');
    }
    
    StorageManager.saveProducts(allProducts);
    loadProductsTable();
    closeProductModal();
});

document.addEventListener('DOMContentLoaded', () => {
    AdminAuth.checkAuth();
    StorageManager.initialize();
    
    const session = AdminAuth.getSession();
    if (session) {
        document.getElementById('adminName').textContent = session.fullName;
    }
    
    loadProductsTable();
    
    document.getElementById('searchProducts').addEventListener('input', filterProducts);
    document.getElementById('filterCategory').addEventListener('change', filterProducts);
});