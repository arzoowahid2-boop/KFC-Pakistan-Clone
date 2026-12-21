
document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "kfcCart";
    const EXTRA_DETAILS_KEY = "kfcExtraDetails";
    const API_URL = "http://localhost:5000/api/products";

    const bucketItems = document.getElementById("bucketItems");
    const emptyBucket = document.getElementById("emptyBucket");
    const itemCountLabel = document.getElementById("itemCountLabel");
    const summaryItemCount = document.getElementById("summaryItemCount");
    const subtotalElement = document.getElementById("subtotal");
    const deliveryElement = document.getElementById("deliveryCharges");
    const grandTotalElement = document.getElementById("grandTotal");
    const cartCount = document.getElementById("cartCount");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const continueShopping = document.getElementById("continueShopping");

    const stickyPay = document.getElementById("stickyPay");
    const payItemCount = document.getElementById("payItemCount");
    const payTotal = document.getElementById("payTotal");

    const donationAmount = document.getElementById("donationAmount");
    const donationMessage = document.getElementById("donationMessage");
    const donateBtn = document.getElementById("donateBtn");
    const donationMinus = document.getElementById("donationMinus");
    const donationPlus = document.getElementById("donationPlus");

    const specialInstructions =
        document.getElementById("specialInstructions");

    const alternatePhone =
        document.getElementById("alternatePhone");

    const DELIVERY_CHARGES = 0;

    let donation = 0;
    let donationSelected = false;
    let productsLoaded = false;

    const productsById = new Map();

    // GET CART
    function getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(cart) ? cart : [];
        } catch {
            return [];
        }
    }

    // SAVE CART
    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    // FORMAT PRICE
    function formatPrice(price) {
        return "Rs. " + Number(price || 0).toLocaleString("en-PK");
    }

    // ESCAPE HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // LOAD PRODUCTS FROM MONGODB
    async function loadProductsFromDatabase() {
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Could not load database products.");
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.products)) {
                throw new Error("Invalid product data received.");
            }

            productsById.clear();

            data.products.forEach(product => {
                productsById.set(String(product.productId), product);
            });

            // UPDATE EXISTING CART PRICES
            let cart = getCart();

            cart = cart.map(item => {
                const databaseProduct =
                    productsById.get(String(item.id));

                if (!databaseProduct) {
                    return item;
                }

                return {
                    ...item,
                    name: databaseProduct.name,
                    price: Number(databaseProduct.price),
                    image: databaseProduct.image || item.image || ""
                };
            });

            saveCart(cart);

            productsLoaded = true;

            // ENABLE RECOMMENDED PRODUCT BUTTONS
            document.querySelectorAll("[data-add]").forEach(button => {
                const product = productsById.get(
                    String(button.dataset.id)
                );

                if (product) {
                    button.dataset.name = product.name;
                    button.dataset.price = product.price;
                    button.dataset.image =
                        product.image || button.dataset.image || "";

                    button.disabled = false;
                } else {
                    button.disabled = true;
                }
            });

            renderBucket();

        } catch (error) {
            console.error("Database Product Error:", error);

            productsLoaded = false;

            document.querySelectorAll("[data-add]").forEach(button => {
                button.disabled = true;
            });

            renderBucket();

            alert(
                "Unable to load product prices from database. Please check that the backend is running."
            );
        }
    }

    // RENDER BUCKET
    function renderBucket() {
        const cart = getCart();

        const totalQuantity = cart.reduce(
            (total, item) =>
                total + Math.max(1, Number(item.quantity) || 1),
            0
        );

        const subtotal = cart.reduce(
            (total, item) =>
                total +
                (Number(item.price) || 0) *
                Math.max(1, Number(item.quantity) || 1),
            0
        );

        const delivery = cart.length ? DELIVERY_CHARGES : 0;

        const total = subtotal + delivery +
            (donationSelected ? donation : 0);

        // TOP BUCKET COUNT
        if (cartCount) {
            cartCount.textContent = totalQuantity;
        }

        // EMPTY BUCKET
        if (emptyBucket) {
            emptyBucket.style.display =
                cart.length === 0 ? "flex" : "none";
        }

        // CART PRODUCTS
        if (bucketItems) {
            bucketItems.innerHTML = "";

            cart.forEach(item => {
                const id = escapeHTML(item.id);
                const name = escapeHTML(item.name);
                const image = escapeHTML(item.image);

                const price = Number(item.price) || 0;
                const quantity = Math.max(
                    1,
                    Number(item.quantity) || 1
                );

                const itemElement = document.createElement("div");

                itemElement.className = "bucket-item";

                itemElement.innerHTML = `
                    <div class="shrink-0">
                        ${
                            image
                                ? `<img src="${image}" alt="${name}"
                                    onerror="this.style.display='none'">`
                                : `<div class="flex h-[85px] w-[85px] items-center justify-center rounded-lg bg-gray-100 text-3xl text-red-600">
                                    <i class="fa-solid fa-drumstick-bite"></i>
                                   </div>`
                        }
                    </div>

                    <div class="min-w-0 flex-1">
                        <h3 class="font-extrabold text-gray-900">
                            ${name}
                        </h3>

                        <p class="mt-1 text-sm text-gray-500">
                            ${formatPrice(price)} each
                        </p>

                        <div class="mt-3 flex flex-wrap items-center gap-3">

                            <button type="button"
                                data-action="decrease"
                                data-id="${id}"
                                class="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 font-bold">
                                −
                            </button>

                            <span class="font-bold">
                                ${quantity}
                            </span>

                            <button type="button"
                                data-action="increase"
                                data-id="${id}"
                                class="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 font-bold">
                                +
                            </button>

                            <button type="button"
                                data-action="remove"
                                data-id="${id}"
                                class="ml-2 text-xs font-bold text-red-600">
                                REMOVE
                            </button>

                        </div>
                    </div>

                    <div class="font-extrabold text-gray-900">
                        ${formatPrice(price * quantity)}
                    </div>
                `;

                bucketItems.appendChild(itemElement);
            });
        }

        // ITEM COUNTS
        if (itemCountLabel) {
            itemCountLabel.textContent =
                `${totalQuantity} ${totalQuantity === 1 ? "Item" : "Items"}`;
        }

        if (summaryItemCount) {
            summaryItemCount.textContent = totalQuantity;
        }

        // PRICE BREAKDOWN
        if (subtotalElement) {
            subtotalElement.textContent = formatPrice(subtotal);
        }

        if (deliveryElement) {
            deliveryElement.textContent = formatPrice(delivery);
        }

        if (grandTotalElement) {
            grandTotalElement.textContent = formatPrice(total);
        }

        // BOTTOM PAY BAR
        if (payItemCount) {
            payItemCount.textContent =
                `${totalQuantity} ${totalQuantity === 1 ? "Item" : "Items"}`;
        }

        if (payTotal) {
            payTotal.textContent = formatPrice(total);
        }

        if (stickyPay) {
            stickyPay.classList.toggle(
                "has-items",
                cart.length > 0
            );
        }

        // CHECKOUT BUTTON
        if (checkoutBtn) {
            checkoutBtn.disabled =
                cart.length === 0 || !productsLoaded;

            checkoutBtn.style.opacity =
                checkoutBtn.disabled ? "0.6" : "1";

            checkoutBtn.style.cursor =
                checkoutBtn.disabled ? "not-allowed" : "pointer";
        }

        // CONTINUE SHOPPING
        if (continueShopping) {
            continueShopping.style.display =
                cart.length > 0 ? "inline-block" : "none";
        }
    }

    // INCREASE / DECREASE / REMOVE
    if (bucketItems) {
        bucketItems.addEventListener("click", event => {
            const button = event.target.closest("[data-action]");

            if (!button) return;

            const id = button.dataset.id;
            const action = button.dataset.action;

            let cart = getCart();

            const item = cart.find(
                product => String(product.id) === id
            );

            if (!item) return;

            if (action === "increase") {
                item.quantity =
                    (Number(item.quantity) || 1) + 1;
            }

            if (action === "decrease") {
                item.quantity =
                    (Number(item.quantity) || 1) - 1;

                if (item.quantity <= 0) {
                    cart = cart.filter(
                        product => String(product.id) !== id
                    );
                }
            }

            if (action === "remove") {
                cart = cart.filter(
                    product => String(product.id) !== id
                );
            }

            saveCart(cart);
            renderBucket();
        });
    }

    // ADD RECOMMENDED PRODUCTS
    document.querySelectorAll("[data-add]").forEach(button => {
        button.disabled = true;

        button.addEventListener("click", () => {
            if (!productsLoaded) return;

            const id = String(button.dataset.id);
            const product = productsById.get(id);

            if (!product) {
                alert("This product is not available in the database.");
                return;
            }

            const cart = getCart();

            const existingItem = cart.find(
                item => String(item.id) === id
            );

            if (existingItem) {
                existingItem.quantity =
                    (Number(existingItem.quantity) || 1) + 1;

                existingItem.price = Number(product.price);
                existingItem.name = product.name;
            } else {
                cart.push({
                    id: product.productId,
                    name: product.name,
                    price: Number(product.price),
                    image: product.image || button.dataset.image || "",
                    quantity: 1
                });
            }

            saveCart(cart);
            renderBucket();

            const originalText = button.textContent;

            button.textContent = "ADDED ✓";

            setTimeout(() => {
                button.textContent = originalText;
            }, 1000);
        });
    });

    // DONATION PLUS
    if (donationPlus) {
        donationPlus.addEventListener("click", () => {
            donation += 20;
            updateDonation();
        });
    }

    // DONATION MINUS
    if (donationMinus) {
        donationMinus.addEventListener("click", () => {
            donation = Math.max(0, donation - 20);
            updateDonation();
        });
    }

    // UPDATE DONATION
    function updateDonation() {
        if (donationAmount) {
            donationAmount.textContent = formatPrice(donation);
        }

        if (donationMessage) {
            donationMessage.classList.add("hidden");
        }

        renderBucket();
    }

    // DONATION BUTTON
    if (donateBtn) {
        donateBtn.addEventListener("click", () => {
            if (donation <= 0) {
                donation = 20;
            }

            donationSelected = !donationSelected;

            if (donationMessage) {
                donationMessage.textContent = donationSelected
                    ? "Donation added to your summary."
                    : "Donation removed from your summary.";

                donationMessage.classList.remove("hidden");
            }

            donateBtn.textContent = donationSelected
                ? "REMOVE DONATION"
                : "DONATE NOW";

            renderBucket();
        });
    }

    // CHECKOUT
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            if (!productsLoaded) {
                alert("Please wait for database prices to load.");
                return;
            }

            const cart = getCart();

            if (cart.length === 0) {
                alert("Your bucket is empty. Please add items first.");
                return;
            }

            const extraDetails = {
                specialInstructions: specialInstructions
                    ? specialInstructions.value.trim()
                    : "",

                alternatePhone: alternatePhone
                    ? alternatePhone.value.trim()
                    : "",

                donation: donationSelected ? donation : 0
            };

            localStorage.setItem(
                EXTRA_DETAILS_KEY,
                JSON.stringify(extraDetails)
            );

            window.location.href = "checkout.html";
        });
    }

    // CROSS-TAB CART UPDATE
    window.addEventListener("storage", event => {
        if (event.key === CART_KEY) {
            renderBucket();
        }
    });

    // INITIAL LOAD
    renderBucket();
    loadProductsFromDatabase();
});
