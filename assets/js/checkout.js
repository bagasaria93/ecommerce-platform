function loadCheckoutItems() {
    const cart = CartManager.getCart();
    const products = StorageManager.getProducts();
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    const itemsHtml = cart.map(item => {
        const product = products.find(p => p.id === item.productId);
        return `
            <div class="flex items-center justify-between py-3 border-b">
                <div class="flex items-center space-x-3">
                    <img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg">
                    <div>
                        <div class="font-semibold text-sm">${product.name}</div>
                        <div class="text-sm text-gray-600">${item.quantity} x ${formatRupiah(item.price)}</div>
                    </div>
                </div>
                <div class="font-semibold">${formatRupiah(item.price * item.quantity)}</div>
            </div>
        `;
    }).join('');
    
    document.getElementById('orderItems').innerHTML = itemsHtml;
    
    const summary = CartManager.getCartSummary();
    document.getElementById('checkoutSubtotal').textContent = formatRupiah(summary.subtotal);
    document.getElementById('checkoutShipping').textContent = summary.shipping === 0 ? 'Free' : formatRupiah(summary.shipping);
    document.getElementById('checkoutTotal').textContent = formatRupiah(summary.total);
}

document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const cart = CartManager.getCart();
    const summary = CartManager.getCartSummary();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    const order = {
        id: Date.now(),
        orderNumber: generateOrderNumber(),
        customerName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address1').value + (document.getElementById('address2').value ? ', ' + document.getElementById('address2').value : ''),
        city: document.getElementById('city').value,
        province: document.getElementById('province').value,
        postalCode: document.getElementById('postalCode').value,
        items: cart,
        subtotal: summary.subtotal,
        shipping: summary.shipping,
        total: summary.total,
        paymentMethod: paymentMethod,
        status: 'pending',
        orderDate: new Date().toISOString(),
        createdAt: new Date().toISOString()
    };
    
    StorageManager.addOrder(order);
    CartManager.clearCart();
    
    showOrderConfirmation(order);
});

function showOrderConfirmation(order) {
    document.getElementById('orderNumber').textContent = order.orderNumber;
    
    let instructions = '';
    if (order.paymentMethod.includes('Bank Transfer')) {
        const bank = order.paymentMethod.split(' - ')[1];
        instructions = `
            <p class="font-semibold mb-2">Bank Transfer Instructions:</p>
            <p class="mb-1">Bank: ${bank}</p>
            <p class="mb-1">Account: 1234567890</p>
            <p class="mb-1">Name: PT Belanja Elektronik</p>
            <p class="mb-2">Amount: ${formatRupiah(order.total)}</p>
            <p class="text-sm">Please complete payment within 24 hours.</p>
        `;
    } else if (order.paymentMethod.includes('E-Wallet')) {
        instructions = `
            <p class="font-semibold mb-2">E-Wallet Instructions:</p>
            <p class="mb-2">Scan QR code in your ${order.paymentMethod.split(' - ')[1]} app</p>
            <p class="text-sm">Payment will be confirmed automatically.</p>
        `;
    } else if (order.paymentMethod === 'COD') {
        instructions = `
            <p class="font-semibold mb-2">Cash on Delivery:</p>
            <p class="mb-2">Pay ${formatRupiah(order.total)} when you receive the package.</p>
            <p class="text-sm">Please prepare exact amount.</p>
        `;
    }
    
    document.getElementById('paymentInstructions').innerHTML = instructions;
    
    const modal = document.getElementById('confirmationModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

document.addEventListener('DOMContentLoaded', () => {
    StorageManager.initialize();
    loadCheckoutItems();
});