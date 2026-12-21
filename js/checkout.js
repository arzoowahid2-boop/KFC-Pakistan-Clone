
document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "kfcCart";
    const DETAILS_KEY = "kfcCustomerDetails";
    const API_URL = "http://localhost:5000/api/products";

    const form = document.getElementById("customerDetailsForm");

    const nameInput = document.getElementById("customerName");
    const phoneInput = document.getElementById("customerPhone");
    const emailInput = document.getElementById("customerEmail");
    const cityInput = document.getElementById("city");
    const addressInput = document.getElementById("address");
    const landmarkInput = document.getElementById("landmark");

    const addressSection = document.getElementById("addressSection");
    const cartCount = document.getElementById("headerCartCount");

    let isSubmitting = false;

    function getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(cart) ? cart : [];
        } catch {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function getOrderType() {
        return document.querySelector(
            'input[name="orderType"]:checked'
        )?.value || "Delivery";
    }

    function updateCartCount() {
        const quantity = getCart().reduce(
            (sum, item) =>
                sum + Math.max(1, Number(item.quantity) || 1),
            0
        );

        if (cartCount) cartCount.textContent = quantity;
    }

    function updateOrderType() {
        const delivery = getOrderType() === "Delivery";

        if (addressSection) {
            addressSection.style.display = delivery ? "block" : "none";
        }

        if (cityInput) {
            cityInput.required = delivery;
            cityInput.disabled = !delivery;
        }

        if (addressInput) {
            addressInput.required = delivery;
            addressInput.disabled = !delivery;
        }

        if (landmarkInput) {
            landmarkInput.disabled = !delivery;
        }
    }

    function loadSavedDetails() {
        try {
            const details = JSON.parse(
                localStorage.getItem(DETAILS_KEY)
            );

            if (!details) return;

            nameInput.value = details.customerName || "";
            phoneInput.value = details.phone || "";
            emailInput.value = details.email || "";
            cityInput.value = details.city || "";
            addressInput.value = details.address || "";
            landmarkInput.value = details.landmark || "";

            if (details.orderType) {
                const radio = document.querySelector(
                    `input[name="orderType"][value="${details.orderType}"]`
                );

                if (radio) radio.checked = true;
            }
        } catch (error) {
            console.error("Saved details error:", error);
        }
    }

    // GET LATEST PRICES FROM MONGODB
    async function syncCartWithDatabase() {
        const cart = getCart();

        if (cart.length === 0) {
            throw new Error("Your bucket is empty.");
        }

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not connect to product database.");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {
            throw new Error("Invalid product data received.");
        }

        const databaseProducts = new Map(
            data.products.map(product => [
                String(product.productId),
                product
            ])
        );

        const updatedCart = cart.map(item => {
            const product = databaseProducts.get(String(item.id));

            if (!product) {
                throw new Error(
                    `${item.name} is no longer available. Please update your bucket.`
                );
            }

            return {
                ...item,
                name: product.name,
                price: Number(product.price),
                image: product.image || item.image || "",
                quantity: Math.max(1, Number(item.quantity) || 1)
            };
        });

        saveCart(updatedCart);

        return updatedCart;
    }

    document.querySelectorAll('input[name="orderType"]').forEach(input => {
        input.addEventListener("change", updateOrderType);
    });

    if (!form) {
        alert("Checkout form not found. Please check customerDetailsForm ID.");
        return;
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (isSubmitting) return;

        const cart = getCart();

        if (cart.length === 0) {
            alert("Your bucket is empty. Please add items first.");
            window.location.href = "menu.html";
            return;
        }

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const email = emailInput.value.trim();
        const orderType = getOrderType();

        const city = cityInput.value;
        const address = addressInput.value.trim();
        const landmark = landmarkInput.value.trim();

        if (!name) {
            alert("Please enter your full name.");
            nameInput.focus();
            return;
        }

        if (!/^03[0-9]{9}$/.test(phone)) {
            alert("Enter phone number in this format: 03XXXXXXXXX");
            phoneInput.focus();
            return;
        }

        if (orderType === "Delivery" && (!city || !address)) {
            alert("Please enter your city and delivery address.");
            return;
        }

        const details = {
            customerName: name,
            phone: phone,
            email: email,
            orderType: orderType,
            city: orderType === "Delivery" ? city : "",
            address: orderType === "Delivery" ? address : "",
            landmark: orderType === "Delivery" ? landmark : ""
        };

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "";

        try {
            isSubmitting = true;

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Checking Prices...";
            }

            // UPDATE CART WITH DATABASE PRICES
            await syncCartWithDatabase();

            localStorage.setItem(
                DETAILS_KEY,
                JSON.stringify(details)
            );

            window.location.assign("checkout-review.html");

        } catch (error) {
            console.error("Checkout error:", error);

            alert(
                error.message ||
                "Could not verify product prices. Please try again."
            );

            isSubmitting = false;

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    });

    loadSavedDetails();
    updateCartCount();
    updateOrderType();
});
