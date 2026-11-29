const API_URL = 'https://fakestoreapi.com/products';
const TAX_RATE = 0.08;
const SHIPPING_COST = 5.99;
const FREE_SHIPPING_THRESHOLD = 100;

const categoryMap = {
    Electronics: ['electronics'],
    Jewelry: ['jewelery'],
    Clothing: ["men's clothing", "women's clothing"],
};

const productGrid = document.querySelector('.product_grid');
const searchField = document.getElementById('search_field');
const categoryContainer = document.querySelector('.category_container');

const cartButton = document.querySelector('.cart_button');
const cartBadge = document.getElementById('cart_badge');
const cartOverlay = document.querySelector('.cart_overlay');
const cartDrawer = document.querySelector('.cart_drawer');
const cartCloseButton = document.querySelector('.cart_close_button');
const cartItemsContainer = document.querySelector('.cart_items');
const cartFooter = document.querySelector('.cart_footer');
const cartItemCount = document.getElementById('cart_item_count');
const cartSubtotal = document.getElementById('cart_subtotal');
const cartTax = document.getElementById('cart_tax');
const cartShipping = document.getElementById('cart_shipping');
const cartTotal = document.getElementById('cart_total');
const shippingHint = document.getElementById('shipping_hint');
const checkoutButton = document.querySelector('.checkout_button');

const checkoutOverlay = document.querySelector('.checkout_overlay');
const checkoutCloseButton = document.querySelector('.checkout_close_button');
const checkoutStepOne = document.getElementById('checkout_step_one');
const checkoutStepTwo = document.getElementById('checkout_step_two');
const checkoutForm = document.getElementById('checkout_form');
const checkoutItemCount = document.getElementById('checkout_item_count');
const checkoutTotal = document.getElementById('checkout_total');
const placeOrderButton = document.getElementById('place_order_button');
const orderNumberText = document.getElementById('order_number');
const orderEmailText = document.getElementById('order_email_text');
const continueShoppingButton = document.getElementById(
    'continue_shopping_button',
);

const popupModalDiv = document.querySelector('.popup_modal');
const popupModalHeading = document.querySelector('.popup_modal h4');
const popupModalContent = document.querySelector('.popup_modal > p');
const popupModalCloseButton = document.querySelector('.popup_modal button');

let allProducts = [];
let activeCategory = 'All';

const saveToLocalStorage = (data) => {
    localStorage.setItem('cart', JSON.stringify(data));
};

const loadFromLocalStorage = () => {
    try {
        const data = JSON.parse(localStorage.getItem('cart'));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
};

const escapeHTML = (text) =>
    String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const formatPrice = (amount) => `$${amount.toFixed(2)}`;

const showModal = (heading, msg) => {
    popupModalHeading.innerHTML = heading;
    popupModalContent.innerHTML = msg;
    popupModalDiv.style.right = '1rem';

    setTimeout(() => {
        popupModalDiv.style.right = '-50%';
    }, 3000);
};

popupModalCloseButton.addEventListener('click', () => {
    popupModalDiv.style.right = '-50%';
});

const getBadge = (product) => {
    if (product.rating.rate >= 4.5) return 'Top rated';
    if (product.rating.count >= 400) return 'Best seller';

    return '';
};

const calculateTotal = (cart) => {
    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    const tax = subtotal * TAX_RATE;
    const shipping =
        subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
            ? 0
            : SHIPPING_COST;

    return { subtotal, tax, shipping, total: subtotal + tax + shipping };
};

const addToCart = (productId) => {
    const product = allProducts.find((item) => item.id === productId);

    if (!product) return;

    const cart = loadFromLocalStorage();
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1,
        });
    }

    saveToLocalStorage(cart);
    updateCartUI();
};

const removeFromCart = (productId) => {
    const cart = loadFromLocalStorage();
    const newCart = cart.filter((item) => item.id !== productId);

    saveToLocalStorage(newCart);
    updateCartUI();
};

const updateQuantity = (productId, change) => {
    const cart = loadFromLocalStorage();
    const item = cart.find((cartItem) => cartItem.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveToLocalStorage(cart);
    updateCartUI();
};

const updateCartUI = () => {
    const cart = loadFromLocalStorage();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    cartBadge.textContent = totalItems;
    cartBadge.style.display = totalItems > 0 ? 'inline-flex' : 'none';
    cartItemCount.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="cart_empty">
                <p>Your cart is empty</p>
                <button class="keep_shopping_button">Keep shopping</button>
            </div>`;
        cartFooter.style.display = 'none';
        return;
    }

    cartItemsContainer.innerHTML = cart
        .map(
            (item) => `<div class="cart_item" data-id="${item.id}">
                <img src="${item.image}" alt="${escapeHTML(item.title)}" />
                <div class="cart_item_details">
                    <h4>${escapeHTML(item.title)}</h4>
                    <p>${formatPrice(item.price)}</p>
                    <div class="quantity_controls">
                        <button class="decrease_quantity_button">−</button>
                        <span>${item.quantity}</span>
                        <button class="increase_quantity_button">+</button>
                    </div>
                </div>
                <button class="remove_item_button">Remove</button>
            </div>`,
        )
        .join('');

    const { subtotal, tax, shipping, total } = calculateTotal(cart);

    cartSubtotal.textContent = formatPrice(subtotal);
    cartTax.textContent = formatPrice(tax);
    cartShipping.textContent = shipping === 0 ? 'Free' : formatPrice(shipping);
    cartTotal.textContent = formatPrice(total);

    shippingHint.textContent =
        subtotal >= FREE_SHIPPING_THRESHOLD
            ? 'You got free shipping'
            : `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping`;

    cartFooter.style.display = 'block';
};

const openCart = () => {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
};

const closeCart = () => {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
    document.body.style.overflow = '';
};

const showSkeletons = () => {
    productGrid.innerHTML = Array.from(
        { length: 8 },
        () => `<div class="product_card">
                <div class="skeleton_block skeleton_image"></div>
                <div class="skeleton_block skeleton_line short"></div>
                <div class="skeleton_block skeleton_line"></div>
                <div class="skeleton_block skeleton_line short"></div>
            </div>`,
    ).join('');
};

const showMessage = (message, withRetry) => {
    productGrid.innerHTML = `<div class="products_message">
            <p>${message}</p>
            ${withRetry ? '<button class="retry_button">Retry</button>' : ''}
        </div>`;
};

const getVisibleProducts = () => {
    const query = searchField.value.trim().toLowerCase();

    return allProducts.filter((product) => {
        const matchesCategory =
            activeCategory === 'All' ||
            categoryMap[activeCategory].includes(product.category);
        const matchesSearch = product.title.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });
};

const showProducts = () => {
    const visibleProducts = getVisibleProducts();

    if (visibleProducts.length === 0) {
        showMessage(
            'Nothing matches your search. Try another word or category.',
            false,
        );
        return;
    }

    productGrid.innerHTML = visibleProducts
        .map((product) => {
            const badge = getBadge(product);

            return `<div class="product_card">
                <div class="product_image">
                    ${badge ? `<span class="product_badge">${badge}</span>` : ''}
                    <img src="${product.image}" alt="${escapeHTML(product.title)}" />
                </div>
                <div class="product_rating">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                    </svg>
                    ${product.rating.rate.toFixed(1)}
                    <span>(${product.rating.count})</span>
                </div>
                <h3 class="product_title">${escapeHTML(product.title)}</h3>
                <h4 class="product_price">${formatPrice(product.price)}</h4>
                <button class="add_to_cart_button" data-id="${product.id}">Add to cart</button>
            </div>`;
        })
        .join('');
};

const fetchProducts = async () => {
    showSkeletons();

    try {
        const response = await fetch(API_URL);

        if (!response.ok) throw new Error('SERVER_ERROR');

        allProducts = await response.json();
        showProducts();
    } catch {
        allProducts = [];
        showMessage(
            "We couldn't load the products. Check your connection and try again.",
            true,
        );
    }
};

productGrid.addEventListener('click', (event) => {
    const addButton = event.target.closest('.add_to_cart_button');

    if (addButton) {
        addToCart(Number(addButton.dataset.id));

        addButton.textContent = 'Added';
        addButton.classList.add('added');

        setTimeout(() => {
            addButton.textContent = 'Add to cart';
            addButton.classList.remove('added');
        }, 1000);
        return;
    }

    if (event.target.closest('.retry_button')) {
        fetchProducts();
    }
});

categoryContainer.addEventListener('click', (event) => {
    const button = event.target.closest('.category_button');

    if (!button || allProducts.length === 0) return;

    document
        .querySelectorAll('.category_button')
        .forEach((element) => (element.id = ''));
    button.id = 'category_button_active';

    activeCategory = button.dataset.category;
    showProducts();
});

searchField.addEventListener('input', () => {
    if (allProducts.length === 0) return;

    showProducts();
});

cartButton.addEventListener('click', openCart);
cartCloseButton.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

cartItemsContainer.addEventListener('click', (event) => {
    if (event.target.closest('.keep_shopping_button')) {
        closeCart();
        return;
    }

    const cartItem = event.target.closest('.cart_item');

    if (!cartItem) return;

    const productId = Number(cartItem.dataset.id);

    if (event.target.closest('.increase_quantity_button')) {
        updateQuantity(productId, 1);
    } else if (event.target.closest('.decrease_quantity_button')) {
        updateQuantity(productId, -1);
    } else if (event.target.closest('.remove_item_button')) {
        removeFromCart(productId);
    }
});

const openCheckout = () => {
    const cart = loadFromLocalStorage();

    if (cart.length === 0) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    checkoutItemCount.textContent = totalItems;
    checkoutTotal.textContent = formatPrice(calculateTotal(cart).total);

    checkoutStepOne.style.display = 'block';
    checkoutStepTwo.style.display = 'none';
    checkoutOverlay.classList.add('open');
};

const closeCheckout = () => {
    checkoutOverlay.classList.remove('open');
};

checkoutButton.addEventListener('click', openCheckout);
checkoutCloseButton.addEventListener('click', closeCheckout);

checkoutOverlay.addEventListener('click', (event) => {
    if (event.target === checkoutOverlay) closeCheckout();
});

checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const customerName = document.getElementById('customer_name').value.trim();
    const customerEmail = document
        .getElementById('customer_email')
        .value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!customerName) {
        showModal('Error while placing order', "Name field can't be empty");
        return;
    } else if (!emailPattern.test(customerEmail)) {
        showModal(
            'Error while placing order',
            'Please enter a valid email address',
        );
        return;
    }

    placeOrderButton.disabled = true;
    placeOrderButton.textContent = 'Placing order...';

    // simulated order, nothing is sent to a server
    setTimeout(() => {
        const orderNumber = Math.floor(10000 + Math.random() * 90000);

        orderNumberText.textContent = `Order #SR-${orderNumber}`;
        orderEmailText.textContent = `A receipt will be sent to ${customerEmail}`;

        saveToLocalStorage([]);
        updateCartUI();

        checkoutStepOne.style.display = 'none';
        checkoutStepTwo.style.display = 'block';
    }, 1000);
});

continueShoppingButton.addEventListener('click', () => {
    closeCheckout();
    closeCart();

    checkoutForm.reset();
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = 'Place order';
});

updateCartUI();
fetchProducts();
