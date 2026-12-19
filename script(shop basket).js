// ========== إدارة السلة ==========
function getCart() {
    const cart = localStorage.getItem("coffeeCart");
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem("coffeeCart", JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById("cartBadge");
    if (badge) {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? "inline-flex" : "none";
    }
}

function updateQuantity(productId, change) {
    let cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    saveCart(cart);
    renderCart();
}

function removeItem(productId) {
    let cart = getCart().filter(i => i.id !== productId);
    saveCart(cart);
    renderCart();
}

function clearCart() {
    if (confirm("هل أنت متأكد من تفريغ السلة؟")) {
        localStorage.removeItem("coffeeCart");
        updateCartBadge();
        renderCart();
    }
}

function calculateTotals(cart) {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    return { count, subtotal, total: subtotal };
}

function renderCart() {
    const cart = getCart();
    const emptyCart = document.getElementById("emptyCart");
    const cartContent = document.getElementById("cartContent");
    const successMessage = document.getElementById("successMessage");
    const cartItems = document.getElementById("cartItems");

    successMessage.style.display = "none";

    if (cart.length === 0) {
        emptyCart.style.display = "block";
        cartContent.style.display = "none";
        return;
    }

    emptyCart.style.display = "none";
    cartContent.style.display = "block";

    cartItems.innerHTML = "";
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <img class="cart-item-img" src="${item.image}" alt="${item.name}"
                 onerror="this.src='https://via.placeholder.com/90x90?text=Coffee'">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p class="category">${item.category}</p>
                <p class="price">${item.price} د.ر </p>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-control">
                    <button type="button" data-action="decrease" data-id="${item.id}">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-action="increase" data-id="${item.id}">+</button>
                </div>
                <span class="item-total">${itemTotal} د.ر </sapn>
                <button type="button" class="btn-remove" data-id="${item.id}">حذف</button>
            </div>
        `;
        cartItems.appendChild(div);
    });

    cartItems.querySelectorAll("[data-action]").forEach(btn => {
        btn.addEventListener("click", function () {
            const id = parseInt(this.dataset.id);
            const action = this.dataset.action;
            updateQuantity(id, action === "increase" ? 1 : -1);
        });
    });

    cartItems.querySelectorAll(".btn-remove").forEach(btn => {
        btn.addEventListener("click", function () {
            removeItem(parseInt(this.dataset.id));
        });
    });

    const { count, subtotal, total } = calculateTotals(cart);
    document.getElementById("summaryCount").textContent = count;
    document.getElementById("summarySubtotal").textContent = subtotal + "د.ر";
    document.getElementById("summaryTotal").textContent = total + "د.ر";
}

// ========== الدفع الوهمي ==========
function setupPayment() {
    const radios = document.querySelectorAll('input[name="payment"]');
    const cardForm = document.getElementById("cardForm");

    radios.forEach(radio => {
        radio.addEventListener("change", function () {
            if (this.value === "card") {
                cardForm.style.display = "flex";
            } else {
                cardForm.style.display = "none";
            }
        });
    });

    const cardNumber = document.getElementById("cardNumber");
    if (cardNumber) {
        cardNumber.addEventListener("input", function () {
            let value = this.value.replace(/\D/g, "").slice(0, 16);
            this.value = value.replace(/(\d{4})(?=\d)/g, "$1 ");
        });
    }

    const cardExpiry = document.getElementById("cardExpiry");
    if (cardExpiry) {
        cardExpiry.addEventListener("input", function () {
            let value = this.value.replace(/\D/g, "").slice(0, 4);
            if (value.length >= 3) {
                value = value.slice(0, 2) + "/" + value.slice(2);
            }
            this.value = value;
        });
    }

    const checkoutBtn = document.getElementById("checkoutBtn");
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", function () {
            const cart = getCart();
            if (cart.length === 0) return;

            localStorage.removeItem("coffeeCart");
            updateCartBadge();

            document.getElementById("cartContent").style.display = "none";
            document.getElementById("emptyCart").style.display = "none";
            document.getElementById("successMessage").style.display = "block";
        });
    }
}

// ========== التشغيل ==========
document.getElementById("clearCartBtn")?.addEventListener("click", clearCart);

renderCart();
updateCartBadge();
setupPayment();