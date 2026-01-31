let allOrders = [];
let currentStatusFilter = '';

function loadOrdersTable() {
    allOrders = StorageManager.getOrders();
    filterOrdersByStatus();
}

function filterByStatus(status) {
    currentStatusFilter = status;
    
    document.querySelectorAll('.status-filter').forEach(btn => {
        btn.classList.remove('bg-primary-medium', 'text-white');
        btn.classList.add('bg-gray-200', 'text-gray-700');
    });
    
    event.target.classList.remove('bg-gray-200', 'text-gray-700');
    event.target.classList.add('bg-primary-medium', 'text-white');
    
    filterOrdersByStatus();
}

function filterOrdersByStatus() {
    const searchTerm = document.getElementById('searchOrders').value.toLowerCase();
    
    let filtered = allOrders.filter(order => {
        const matchesStatus = !currentStatusFilter || order.status === currentStatusFilter;
        const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm) ||
                            order.customerName.toLowerCase().includes(searchTerm);
        return matchesStatus && matchesSearch;
    });
    
    displayOrdersTable(filtered);
}

function displayOrdersTable(orders) {
    const tbody = document.getElementById('ordersTableBody');
    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        processing: 'bg-blue-100 text-blue-800',
        shipped: 'bg-purple-100 text-purple-800',
        delivered: 'bg-green-100 text-green-800'
    };
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="px-6 py-8 text-center text-gray-500">No orders found</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr class="border-b hover:bg-gray-50">
            <td class="px-6 py-4 font-mono text-sm">${order.orderNumber}</td>
            <td class="px-6 py-4">
                <div class="font-semibold">${order.customerName}</div>
            </td>
            <td class="px-6 py-4 text-sm">
                <div>${order.email}</div>
                <div class="text-gray-600">${order.phone}</div>
            </td>
            <td class="px-6 py-4 font-semibold">${formatRupiah(order.total)}</td>
            <td class="px-6 py-4 text-sm">${order.paymentMethod}</td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.status]}">
                    ${order.status.toUpperCase()}
                </span>
            </td>
            <td class="px-6 py-4 text-sm">${new Date(order.orderDate).toLocaleDateString('id-ID')}</td>
            <td class="px-6 py-4">
                <div class="flex justify-center gap-2">
                    <button onclick="viewOrder(${order.id})" class="text-blue-600 hover:text-blue-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;
    
    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        processing: 'bg-blue-100 text-blue-800',
        shipped: 'bg-purple-100 text-purple-800',
        delivered: 'bg-green-100 text-green-800'
    };
    
    const content = `
        <div class="mb-6">
            <div class="grid grid-cols-2 gap-6 mb-6">
                <div>
                    <h3 class="font-semibold mb-2">Order Information</h3>
                    <p class="text-sm mb-1">Order Number: <span class="font-mono">${order.orderNumber}</span></p>
                    <p class="text-sm mb-1">Order Date: ${new Date(order.orderDate).toLocaleString('id-ID')}</p>
                    <p class="text-sm">Payment: ${order.paymentMethod}</p>
                </div>
                <div>
                    <h3 class="font-semibold mb-2">Customer Information</h3>
                    <p class="text-sm mb-1">${order.customerName}</p>
                    <p class="text-sm mb-1">${order.email}</p>
                    <p class="text-sm">${order.phone}</p>
                </div>
            </div>
            
            <div class="mb-6">
                <h3 class="font-semibold mb-2">Shipping Address</h3>
                <p class="text-sm">${order.address}, ${order.city}, ${order.province} ${order.postalCode}</p>
            </div>
            
            <div class="mb-6">
                <h3 class="font-semibold mb-4">Order Items</h3>
                <table class="w-full border">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="text-left px-4 py-2 text-sm">Product</th>
                            <th class="text-center px-4 py-2 text-sm">Qty</th>
                            <th class="text-right px-4 py-2 text-sm">Price</th>
                            <th class="text-right px-4 py-2 text-sm">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr class="border-t">
                                <td class="px-4 py-2 text-sm">${item.name}</td>
                                <td class="px-4 py-2 text-sm text-center">${item.quantity}</td>
                                <td class="px-4 py-2 text-sm text-right">${formatRupiah(item.price)}</td>
                                <td class="px-4 py-2 text-sm text-right font-semibold">${formatRupiah(item.price * item.quantity)}</td>
                            </tr>
                        `).join('')}
                        <tr class="border-t font-semibold">
                            <td colspan="3" class="px-4 py-2 text-right">Total:</td>
                            <td class="px-4 py-2 text-right text-primary-medium">${formatRupiah(order.total)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="mb-6">
                <h3 class="font-semibold mb-2">Update Order Status</h3>
                <div class="flex gap-4">
                    <select id="orderStatus" class="flex-1 border border-gray-300 rounded-lg px-4 py-2">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                        <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    </select>
                    <button onclick="updateOrderStatus(${order.id})" class="bg-primary-medium text-white px-6 py-2 rounded-lg hover:bg-primary-deep transition font-semibold">
                        Update Status
                    </button>
                </div>
            </div>
            
            <div class="flex gap-4">
                <button onclick="printInvoice()" class="flex-1 border-2 border-primary-medium text-primary-medium px-6 py-2 rounded-lg hover:bg-primary-medium hover:text-white transition font-semibold">
                    Print Invoice
                </button>
                <button onclick="closeOrderModal()" class="flex-1 border-2 border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition font-semibold">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('orderModalContent').innerHTML = content;
    document.getElementById('orderModal').classList.remove('hidden');
    document.getElementById('orderModal').classList.add('flex');
}

function closeOrderModal() {
    document.getElementById('orderModal').classList.add('hidden');
    document.getElementById('orderModal').classList.remove('flex');
}

function updateOrderStatus(orderId) {
    const newStatus = document.getElementById('orderStatus').value;
    const orders = StorageManager.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    
    if (index !== -1) {
        orders[index].status = newStatus;
        StorageManager.saveOrders(orders);
        showNotification('Order status updated successfully', 'success');
        loadOrdersTable();
        closeOrderModal();
    }
}

function printInvoice() {
    window.print();
}

document.addEventListener('DOMContentLoaded', () => {
    AdminAuth.checkAuth();
    StorageManager.initialize();
    
    const session = AdminAuth.getSession();
    if (session) {
        document.getElementById('adminName').textContent = session.fullName;
    }
    
    loadOrdersTable();
    
    document.getElementById('searchOrders').addEventListener('input', filterOrdersByStatus);
});