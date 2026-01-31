const StorageManager = {
    initialize() {
        if (!localStorage.getItem('products')) {
            localStorage.setItem('products', JSON.stringify(INITIAL_PRODUCTS));
        }
        if (!localStorage.getItem('categories')) {
            localStorage.setItem('categories', JSON.stringify(INITIAL_CATEGORIES));
        }
        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
    },

    getProducts() {
        return JSON.parse(localStorage.getItem('products')) || [];
    },

    saveProducts(products) {
        localStorage.setItem('products', JSON.stringify(products));
    },

    getProductById(id) {
        const products = this.getProducts();
        return products.find(p => p.id === id);
    },

    getCategories() {
        return JSON.parse(localStorage.getItem('categories')) || [];
    },

    saveCategories(categories) {
        localStorage.setItem('categories', JSON.stringify(categories));
    },

    getOrders() {
        return JSON.parse(localStorage.getItem('orders')) || [];
    },

    saveOrders(orders) {
        localStorage.setItem('orders', JSON.stringify(orders));
    },

    addOrder(order) {
        const orders = this.getOrders();
        orders.push(order);
        this.saveOrders(orders);
    },

    updateOrder(orderId, updatedOrder) {
        const orders = this.getOrders();
        const index = orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
            orders[index] = { ...orders[index], ...updatedOrder };
            this.saveOrders(orders);
        }
    }
};