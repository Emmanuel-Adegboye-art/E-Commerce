
console.log('Script.js loaded');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded and parsed');
    
   
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Migrate old .jpg paths to .jpeg in the cart (for products)
    let migrated = false;
    cart = cart.map(item => {
        if (typeof item.image === 'string' && item.image.endsWith('.jpg') && item.image.includes('Images/products/')) {
            migrated = true;
            return { ...item, image: item.image.replace('.jpg', '.jpeg') };
        }
        return item;
    });
    
    if (migrated) {
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    
    function updateCartCount() {
        const cartIcon = document.querySelector('a[href="Cart.html"]');
        if (cartIcon) {
            const count = cart.reduce((total, item) => total + item.quantity, 0);
            
            let badge = cartIcon.querySelector('.cart-count');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'cart-count';
                cartIcon.style.position = 'relative';
                cartIcon.appendChild(badge);
            }
            badge.textContent = count;
            badge.style.display = count > 0 ? 'block' : 'none';
        }
    }
    
    // Image switching for sproduct.html
    const bigImage = document.getElementById('bigImage');
    const smallImages = document.getElementsByClassName('smallImage');
    
    if (bigImage && smallImages.length > 0) {
        console.log('Image switcher initialized');
        for (let i = 0; i < smallImages.length; i++) {
            smallImages[i].addEventListener('click', function() {
                console.log('Switching to:', this.getAttribute('src'));
                bigImage.src = this.src;
            });
        }
    }
    
    
    const addToCartForm = document.getElementById('addToCartForm');
    if (addToCartForm) {
        addToCartForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Add to Cart form submitted');
            
            // Specifically target elements within .displayText to be more precise
            const displayContainer = document.querySelector('.displayText');
            const productName = displayContainer.querySelector('h2').textContent.trim();
            const productPriceText = displayContainer.querySelector('h6').textContent;
            const productSize = document.getElementById('options').value;
            const productQuantity = parseInt(document.getElementById('fname').value) || 1;
            const productImage = document.getElementById('bigImage').getAttribute('src');
            
            // Clean price: remove $ and any non-numeric characters except decimal point
            const productPrice = parseFloat(productPriceText.replace(/[^0-9.]/g, ''));
            
            console.log('Captured Data:', { productName, productPrice, productSize, productQuantity, productImage });
            
            if (productSize === 'nill') {
                alert('Please select a size');
                return;
            }
            
            if (isNaN(productPrice)) {
                console.error('Failed to parse price:', productPriceText);
                return;
            }
            
            const product = {
                id: Date.now(),
                name: productName,
                price: productPrice,
                size: productSize,
                quantity: productQuantity,
                image: productImage
            };
            
            
            const existingProductIndex = cart.findIndex(item => 
                item.name === product.name && item.size === product.size
            );
            
            if (existingProductIndex > -1) {
                
                cart[existingProductIndex].quantity += productQuantity;
            } else {
                
                cart.push(product);
            }
            
          
            localStorage.setItem('cart', JSON.stringify(cart));
            
            // Update cart count
            updateCartCount();
            
           
            alert('Product added to cart!');
        });
    }
    
    
    function displayCart() {
        const cartTableBody = document.querySelector('.table1 tbody');
        if (!cartTableBody) return;
        
        
        cartTableBody.innerHTML = '';
        
        if (cart.length === 0) {
            cartTableBody.innerHTML = '<tr><td colspan="6">Your cart is empty</td></tr>';
            updateCartTotals(0, 0);
            return;
        }
        
       
        cart.forEach((item, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><i class="fa fa-times-circle remove-item" data-index="${index}" style="cursor: pointer; color: red;"></i></td>
                <td><img src="${item.image}" alt="${item.name}" class="cart-item-img"></td>
                <td>${item.name} (Size: ${item.size})</td>
                <td>$${item.price.toFixed(2)}</td>
                <td><input type="number" value="${item.quantity}" min="1" class="quantity-input" data-index="${index}"></td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
            `;
            cartTableBody.appendChild(row);
        });
        
        
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const shipping = subtotal > 0 ? 40.28 : 0;
        updateCartTotals(subtotal, shipping);
        
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removeFromCart(index);
            });
        });
        
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', function() {
                const index = parseInt(this.getAttribute('data-index'));
                const newQuantity = parseInt(this.value);
                if (newQuantity > 0) {
                    updateQuantity(index, newQuantity);
                }
            });
        });
    }
    
    
    function removeFromCart(index) {
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCart();
        updateCartCount();
    }
    
    
    function updateQuantity(index, newQuantity) {
        cart[index].quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCart();
        updateCartCount();
    }
    
    
    function updateCartTotals(subtotal, shipping) {
        const total = subtotal + shipping;
        
        const cartTotalSection = document.querySelector('.f1 table tbody');
        if (cartTotalSection) {
            cartTotalSection.innerHTML = `
                <tr>
                    <td>Cart Subtotal</td>
                    <td>$${subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                    <td>Shipping</td>
                    <td>$${shipping.toFixed(2)}</td>
                </tr>
            `;
        }
        
        const cartTotalFooter = document.querySelector('.f1 table tfoot');
        if (cartTotalFooter) {
            cartTotalFooter.innerHTML = `
                <tr>
                    <td><strong>Total</strong></td>
                    <td><strong>$${total.toFixed(2)}</strong></td>
                </tr>
            `;
        }
    }
    
  
    const couponForm = document.querySelector('.f2 form');
    if (couponForm) {
        couponForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const couponCode = this.querySelector('input[type="text"]').value;
            
           
            if (couponCode === 'SAVE10') {
                alert('Coupon applied! 10% discount');
                // Apply discount logic here
            } else {
                alert('Invalid coupon code');
            }
        });
    }
    

    if (window.location.pathname.toLowerCase().includes('cart.html')) {
        console.log('Detected Cart.html, initializing display');
        displayCart();
    }
    
    // Mobile Menu Toggle Logic
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mainNav = document.getElementById('mainNav');
    
    if (mobileMenuToggle && mainNav) {
        console.log('Mobile menu initialized');
        mobileMenuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('active');
            // Change icon from bars to X if active
            const icon = this.querySelector('i');
            if (mainNav.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
            console.log('Menu toggled:', mainNav.classList.contains('active'));
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInsideMenu = mainNav.contains(event.target);
            const isClickOnToggle = mobileMenuToggle.contains(event.target);
            
            if (!isClickInsideMenu && !isClickOnToggle && mainNav.classList.contains('active')) {
                mainNav.classList.remove('active');
                const icon = mobileMenuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
                console.log('Menu closed via outside click');
            }
        });
    }
    
  
    updateCartCount();
});