// ZAIKA Shopping Cart System
(function () {
    let cart = JSON.parse(localStorage.getItem('zaika_cart')) || [];

    function saveCart() {
        localStorage.setItem('zaika_cart', JSON.stringify(cart));
        updateCartBadge();
        renderCartDrawer();
    }

    function getCartCount() {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function getCartTotal() {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    function updateCartBadge() {
        const badge = document.getElementById('cart-count-badge');
        if (badge) {
            badge.textContent = getCartCount();
        }
    }

    function addToCart(name, price, image) {
        price = parseFloat(price);
        const existing = cart.find(item => item.name === name);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ name: name.trim(), price: price, image: image || 'restaurant.jpg', quantity: 1 });
        }
        saveCart();
        showToast(`Added "${name.trim()}" to cart!`);
    }

    function updateQuantity(name, delta) {
        const item = cart.find(i => i.name === name);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.name !== name);
            }
        }
        saveCart();
    }

    function clearCart() {
        cart = [];
        saveCart();
    }

    function showToast(message) {
        let toast = document.getElementById('zaika-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'zaika-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background-color: #C5561A;
                color: #fff;
                padding: 12px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                font-family: sans-serif;
                font-size: 14px;
                font-weight: bold;
                z-index: 9999;
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.style.opacity = '1';
        setTimeout(() => {
            toast.style.opacity = '0';
        }, 2500);
    }

    function renderCartDrawer() {
        let drawer = document.getElementById('cart-drawer');
        if (!drawer) return;

        const listContainer = document.getElementById('cart-drawer-items');
        const totalContainer = document.getElementById('cart-drawer-total');

        if (!listContainer || !totalContainer) return;

        if (cart.length === 0) {
            listContainer.innerHTML = '<p class="empty-cart-msg" style="text-align:center; padding:30px; color:#aaa;">Your cart is currently empty.</p>';
            totalContainer.textContent = '0 PKR';
            return;
        }

        let html = '';
        cart.forEach(item => {
            html += `
                <div class="cart-item-row" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:15px; background:rgba(255,255,255,0.05); padding:10px; border-radius:8px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${item.image}" alt="${item.name}" style="width:45px; height:45px; object-fit:cover; border-radius:6px;">
                        <div>
                            <div style="font-weight:bold; color:#fff;">${item.name}</div>
                            <div style="color:#FFA07A; font-size:0.9em;">${item.price} PKR</div>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button class="cart-qty-btn" data-action="minus" data-name="${item.name}" style="width:28px; height:28px; background:#444; color:#fff; border:none; border-radius:4px; cursor:pointer;">-</button>
                        <span style="font-weight:bold; color:#fff;">${item.quantity}</span>
                        <button class="cart-qty-btn" data-action="plus" data-name="${item.name}" style="width:28px; height:28px; background:#C5561A; color:#fff; border:none; border-radius:4px; cursor:pointer;">+</button>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = html;
        totalContainer.textContent = `${getCartTotal()} PKR`;
    }

    function initCartUI() {
        // Create Cart Drawer Modal if not present
        if (!document.getElementById('cart-drawer-modal')) {
            const modal = document.createElement('div');
            modal.id = 'cart-drawer-modal';
            modal.style.cssText = `
                display: none;
                position: fixed;
                top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.7);
                z-index: 9998;
                justify-content: flex-end;
            `;
            modal.innerHTML = `
                <div id="cart-drawer" style="width: 100%; max-width: 400px; height: 100%; background: #1a1a1a; color: #fff; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: -4px 0 15px rgba(0,0,0,0.5); font-family: sans-serif;">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #333; padding-bottom:15px; margin-bottom:20px;">
                            <h2 style="margin:0; color:#FFA07A; font-size:1.4rem;">🛒 Your Cart</h2>
                            <button id="close-cart-btn" style="background:none; border:none; color:#fff; font-size:1.8rem; cursor:pointer;">&times;</button>
                        </div>
                        <div id="cart-drawer-items" style="max-height: calc(100vh - 250px); overflow-y: auto;"></div>
                    </div>
                    <div style="border-top:1px solid #333; padding-top:15px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:15px; font-size:1.2rem; font-weight:bold;">
                            <span>Total:</span>
                            <span id="cart-drawer-total" style="color:#FFA07A;">0 PKR</span>
                        </div>
                        <button id="checkout-btn" style="width:100%; padding:14px; background:#C5561A; color:#fff; font-weight:bold; border:none; border-radius:8px; font-size:1.1rem; cursor:pointer; margin-bottom:10px;">Proceed to Checkout</button>
                        <button id="clear-cart-btn" style="width:100%; padding:10px; background:transparent; color:#aaa; border:1px solid #444; border-radius:8px; cursor:pointer;">Clear Cart</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            // Close button
            document.getElementById('close-cart-btn').addEventListener('click', () => {
                modal.style.display = 'none';
            });
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.style.display = 'none';
            });

            // Clear Cart
            document.getElementById('clear-cart-btn').addEventListener('click', () => {
                clearCart();
            });

            // Checkout
            document.getElementById('checkout-btn').addEventListener('click', () => {
                if (cart.length === 0) {
                    alert('Your cart is empty! Add some delicious dishes first.');
                    return;
                }
                modal.style.display = 'none';
                showCheckoutModal();
            });

            // Delegate Quantity Buttons
            document.getElementById('cart-drawer-items').addEventListener('click', (e) => {
                const target = e.target.closest('.cart-qty-btn');
                if (target) {
                    const action = target.getAttribute('data-action');
                    const name = target.getAttribute('data-name');
                    if (action === 'plus') updateQuantity(name, 1);
                    if (action === 'minus') updateQuantity(name, -1);
                }
            });
        }

        // Add event listeners to "Add to Cart" buttons across the page
        document.querySelectorAll('.add-to-cart, button[data-item]').forEach(button => {
            button.addEventListener('click', function () {
                const itemBox = this.closest('.menu-item') || this.closest('.item');
                let name = this.getAttribute('data-item');
                let price = this.getAttribute('data-price');
                let img = '';

                if (!name && itemBox) {
                    const h3 = itemBox.querySelector('h3');
                    if (h3) name = h3.textContent.trim();
                }

                if (!price && itemBox) {
                    const priceSpan = itemBox.querySelector('.price');
                    if (priceSpan) {
                        price = priceSpan.textContent.replace(/[^0-9.]/g, '');
                    }
                }

                if (itemBox) {
                    const imgEl = itemBox.querySelector('img');
                    if (imgEl) img = imgEl.getAttribute('src');
                }

                if (name && price) {
                    addToCart(name, price, img);
                }
            });
        });

        // Add listener to header Cart Icon button
        const cartToggle = document.getElementById('cart-toggle-btn');
        if (cartToggle) {
            cartToggle.addEventListener('click', (e) => {
                e.preventDefault();
                renderCartDrawer();
                document.getElementById('cart-drawer-modal').style.display = 'flex';
            });
        }

        updateCartBadge();
    }

    function showCheckoutModal() {
        let checkoutModal = document.getElementById('checkout-modal');
        if (!checkoutModal) {
            checkoutModal = document.createElement('div');
            checkoutModal.id = 'checkout-modal';
            checkoutModal.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.8); z-index: 9999; display: flex;
                align-items: center; justify-content: center; font-family: sans-serif;
            `;
            checkoutModal.innerHTML = `
                <div style="background:#222; color:#fff; width:90%; max-width:450px; padding:25px; border-radius:12px; box-shadow:0 8px 25px rgba(0,0,0,0.6);">
                    <h2 style="color:#FFA07A; margin-top:0; border-bottom:1px solid #444; padding-bottom:10px;">Place Your Order</h2>
                    <form id="checkout-form">
                        <div style="margin-bottom:12px;">
                            <label style="display:block; margin-bottom:5px; color:#ddd;">Full Name</label>
                            <input type="text" id="cust-name" required style="width:100%; padding:10px; border-radius:6px; border:1px solid #444; background:#333; color:#fff; box-sizing:border-box;">
                        </div>
                        <div style="margin-bottom:12px;">
                            <label style="display:block; margin-bottom:5px; color:#ddd;">Phone Number</label>
                            <input type="tel" id="cust-phone" required style="width:100%; padding:10px; border-radius:6px; border:1px solid #444; background:#333; color:#fff; box-sizing:border-box;">
                        </div>
                        <div style="margin-bottom:12px;">
                            <label style="display:block; margin-bottom:5px; color:#ddd;">Delivery Address</label>
                            <textarea id="cust-address" rows="3" required style="width:100%; padding:10px; border-radius:6px; border:1px solid #444; background:#333; color:#fff; box-sizing:border-box;"></textarea>
                        </div>
                        <div style="margin-bottom:15px;">
                            <label style="display:block; margin-bottom:5px; color:#ddd;">Payment Method</label>
                            <select id="cust-payment" style="width:100%; padding:10px; border-radius:6px; border:1px solid #444; background:#333; color:#fff; box-sizing:border-box;">
                                <option value="Cash on Delivery">Cash on Delivery</option>
                                <option value="JazzCash / EasyPaisa">JazzCash / EasyPaisa</option>
                                <option value="Credit Card">Credit Card</option>
                            </select>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px;">
                            <button type="button" id="cancel-checkout-btn" style="padding:10px 20px; background:#444; color:#fff; border:none; border-radius:6px; cursor:pointer;">Cancel</button>
                            <button type="submit" style="padding:10px 24px; background:#C5561A; color:#fff; border:none; border-radius:6px; font-weight:bold; cursor:pointer;">Confirm Order</button>
                        </div>
                    </form>
                </div>
            `;
            document.body.appendChild(checkoutModal);

            document.getElementById('cancel-checkout-btn').addEventListener('click', () => {
                checkoutModal.style.display = 'none';
            });

            document.getElementById('checkout-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('cust-name').value;
                const total = getCartTotal();
                checkoutModal.style.display = 'none';
                clearCart();

                alert(`🎉 Thank you, ${name}!\n\nYour order of ${total} PKR has been placed successfully.\nWe will deliver it to your address shortly!`);
            });
        } else {
            checkoutModal.style.display = 'flex';
        }
    }

    document.addEventListener('DOMContentLoaded', initCartUI);
})();
