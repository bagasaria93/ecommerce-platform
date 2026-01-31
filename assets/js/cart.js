const CartManager = {
    getCart() {
        return JSON.parse(localStorage.getItem('cart')) || [];
    },

    saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
    },

    addItem(productId, quantity = 1) {
        const cart = this.getCart();
        const products = StorageManager.getProducts();
        const product = products.find(p => p.id === productId);
        
        if (!product) return;

        const existingItem = cart.find(item => item.productId === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                image: product.image
            });
        }
        
        this.saveCart(cart);
        updateCartBadge();
    },

    removeItem(productId) {
        const cart = this.getCart();
        const filteredCart = cart.filter(item => item.productId !== productId);
        this.saveCart(filteredCart);
        updateCartBadge();
    },

    updateQuantity(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.productId === productId);
        
        if (item) {
            item.quantity = quantity;
            this.saveCart(cart);
        }
    },

    clearCart() {
        this.saveCart([]);
        updateCartBadge();
    },

    getCartSummary() {
        const cart = this.getCart();
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = subtotal >= 1000000 ? 0 : 0;
        const total = subtotal + shipping;
        
        return { subtotal, shipping, total };
    }
};