// قائمة المنتجات (أضفنا السعر لكل منتج)
const products = [
    {
        id: 1,
        name: "بن سيف",
        category: "منتوج سعودي",
        description: "قهوة سعودية فاخرة من بن سيف",
        image: "https://imgs.search.brave.com/gxqGtztUMxJsBVJ895oZ0TDvSqouPbMYriuSG2Mojr4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jZG4u/ZmlsZXMuc2FsbGEu/bmV0d29yay9ob21l/cGFnZS81MDg3NDI5/NjYvMzcwNTRlNzQt/Y2ZiOC00ZjAxLTk2/OTEtZmY2ODE3NGYz/NjdmLndlYnA",
        price: 350,
        inStock: true
    },
    {
        id: 2,
        name: "محمصة هاون",
        category: "منتوج اثيوبي",
        description: "قهوة إثيوبية محمصة من هاون",
        image: "https://imgs.search.brave.com/fOAE-JgRcpzEtg6zgW7rku2ZCJ76yHymYrc7mmc4ip8/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jZG4u/c2FsbGEuc2EvbVFL/eUtxL2VjM2EwOGM2/LTJiYTUtNGIxZC04/NWMwLTRjN2JlZGYx/YmNhOC0xMDAweDEw/MDAtRkgzdFlFMUVz/Q0I1VFJMZDdvWEVx/SExsQk04M1NXbXI3/WTB3Snc2ay5wbmc",
        price: 620,
        inStock: true
    },
    {
        id: 3,
        name: "فاتحة بالهيل",
        category: "منتوج تركي",
        description: "قهوة تركية بالهيل",
        image: "https://imgs.search.brave.com/CalFp3y6WbhhxKXQTaFx-WzpvRO_McOHMW-I9wVq4T8/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tYXJv/dWZjb2ZmZWUuY29t/L3dwLWNvbnRlbnQv/dXBsb2Fkcy8yMDI1/LzA3L3Byb2R1Y3Qt/TVV6eHplZlo2Q3Rn/SEdKckN0aEd0YUlp/eGYwVVlhTURlOFZn/Unp4by00MzB4NTA2/LnBuZw",
        price: 550,
        inStock: true
    }
];


const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const searchResults = document.getElementById("searchResults");
const productsRow = document.getElementById("productsRow");
const viewAllBtn = document.getElementById("viewAllBtn");


// ========== إدارة السلة ==========
function getCart() {
    const cart = localStorage.getItem("coffeeCart");
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem("coffeeCart", JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let cart = getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            category: product.category,
            image: product.image,
            price: product.price,
            quantity: 1
        });
    }

    saveCart(cart);
    showToast(`تمت إضافة "${product.name}" إلى السلة`);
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

// إشعار بسيط عند الإضافة
function showToast(message) {
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 10);

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}


// دالة لإنشاء بطاقة منتج
function createProductCard(product) {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
        <img class="thumb" src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/200x200?text=Coffee'">
        <div class="product-info">
            <div class="product-name">
                <p>${product.category}</p>
                <h3>${product.name}</h3>
                <span class="product-price">${product.price} د.ر</span>
            </div>
            <button type="button" class="add-to-cart-btn" data-id="${product.id}" title="أضف إلى السلة">
                +
            </button>
        </div>
    `;

    const btn = card.querySelector(".add-to-cart-btn");
    btn.addEventListener("click", function () {
        addToCart(product.id);
    });

    return card;
}


// عرض كل المنتجات في الصف
function displayAllProducts() {
    productsRow.innerHTML = "";
    products.forEach(product => {
        productsRow.appendChild(createProductCard(product));
    });
}


// البحث عن المنتجات
function searchProducts() {
    const searchValue = searchInput.value
        .toLowerCase()
        .trim();

    searchResults.innerHTML = "";

    if (searchValue === "") {
        return;
    }

    const results = products.filter(product =>
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue) ||
        product.description.toLowerCase().includes(searchValue)
    );

    if (results.length === 0) {
        searchResults.innerHTML = `
            <div class="not-found">
                <p>لم يتم إيجاد هذا المنتج</p>
                <span>أو نفذ من المخزون</span>
            </div>
        `;
        return;
    }

    const resultsGrid = document.createElement("div");
    resultsGrid.classList.add("products-row");
    resultsGrid.style.marginTop = "20px";

    results.forEach(product => {
        resultsGrid.appendChild(createProductCard(product));
    });

    searchResults.appendChild(resultsGrid);
}


// أحداث البحث
searchButton.addEventListener("click", searchProducts);

searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchProducts();
    }
});


// زر عرض الكل
if (viewAllBtn) {
    viewAllBtn.addEventListener("click", function () {
        searchInput.value = "";
        searchResults.innerHTML = "";
        displayAllProducts();
        document.querySelector(".trending-container").scrollIntoView({ behavior: "smooth" });
    });
}


// ========== السلايدر ==========
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
let currentIndex = 0;
let interval;

function showSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
        if (dots[i]) {
            dots[i].classList.toggle('active', i === index);
        }
    });
    currentIndex = index;
}

function nextSlide() {
    let nextIndex = (currentIndex + 1) % slides.length;
    showSlide(nextIndex);
}

function startSlider() {
    interval = setInterval(nextSlide, 4000);
}

dots.forEach(dot => {
    dot.addEventListener('click', () => {
        clearInterval(interval);
        showSlide(parseInt(dot.dataset.index));
        startSlider();
    });
});

// تشغيل السلايدر وعرض المنتجات عند تحميل الصفحة
showSlide(0);
startSlider();
displayAllProducts();
updateCartBadge();