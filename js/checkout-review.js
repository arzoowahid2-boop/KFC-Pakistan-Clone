
document.addEventListener("DOMContentLoaded", () => {

    const CART_KEY = "kfcCart";
    const DETAILS_KEY = "kfcCustomerDetails";
    const EXTRA_DETAILS_KEY = "kfcExtraDetails";
    const LAST_ORDER_KEY = "kfcLastOrder";

    const API_URL = "http://localhost:5000/api/orders";
    const DELIVERY_CHARGES = 0;

    const reviewItems = document.getElementById("reviewItems");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    let isSubmitting = false;

    // GET LOCAL STORAGE DATA
    function getStorageData(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    }

    const cart = getStorageData(CART_KEY, []);
    const customer = getStorageData(DETAILS_KEY, null);
    const extras = getStorageData(EXTRA_DETAILS_KEY, {});

    function formatPrice(price) {
        return "Rs. " + Number(price || 0).toLocaleString("en-PK");
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value || "-";
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // CHECK REQUIRED DATA
    if (!Array.isArray(cart) || cart.length === 0) {
        alert("Your bucket is empty. Please add items first.");
        window.location.href = "menu.html";
        return;
    }

    if (!customer || !customer.customerName || !customer.phone) {
        alert("Please enter your customer details first.");
        window.location.href = "checkout.html";
        return;
    }

    // CUSTOMER DETAILS
    setText("reviewCustomerName", customer.customerName);
    setText("reviewCustomerPhone", customer.phone);
    setText("reviewCustomerEmail", customer.email || "Not provided");
    setText("reviewOrderType", customer.orderType);

    // DELIVERY DETAILS
    if (customer.orderType === "Delivery") {
        document.getElementById("reviewAddressSection")?.classList.remove("hidden");

        if (customer.landmark) {
            document.getElementById("reviewLandmarkSection")?.classList.remove("hidden");
        }

        setText(
            "reviewAddress",
            [customer.address, customer.city].filter(Boolean).join(", ")
        );

        setText("reviewLandmark", customer.landmark || "Not provided");
    }

    // ALTERNATE PHONE
    if (extras.alternatePhone) {
        document.getElementById("reviewAlternatePhoneSection")?.classList.remove("hidden");
        setText("reviewAlternatePhone", extras.alternatePhone);
    }

    // SPECIAL INSTRUCTIONS
    if (extras.specialInstructions) {
        document.getElementById("reviewInstructionsSection")?.classList.remove("hidden");
        setText("reviewInstructions", extras.specialInstructions);
    }

    // CALCULATE TOTALS
    const totalQuantity = cart.reduce(
        (total, item) => total + Math.max(1, Number(item.quantity) || 1),
        0
    );

    const subtotal = cart.reduce(
        (total, item) =>
            total + (Number(item.price) || 0) *
            Math.max(1, Number(item.quantity) || 1),
        0
    );

    const delivery = cart.length ? DELIVERY_CHARGES : 0;
    const donation = Number(extras.donation) || 0;
    const grandTotal = subtotal + delivery + donation;

    // DISPLAY CART ITEMS
    if (reviewItems) {
        reviewItems.innerHTML = "";

        cart.forEach(item => {
            const name = escapeHTML(item.name);
            const image = escapeHTML(item.image || "");
            const quantity = Math.max(1, Number(item.quantity) || 1);
            const price = Number(item.price) || 0;

            const itemElement = document.createElement("div");
            itemElement.className = "review-item flex items-center gap-4";

            itemElement.innerHTML = `
                ${
                    image
                        ? `<img src="${image}" alt="${name}"
                            onerror="this.style.display='none'">`
                        : `<div class="flex h-[75px] w-[75px] shrink-0 items-center justify-center rounded-lg bg-gray-100">
                            <i class="fa-solid fa-drumstick-bite text-2xl text-red-600"></i>
                           </div>`
                }

                <div class="min-w-0 flex-1">
                    <h3 class="font-extrabold">${name}</h3>
                    <p class="mt-1 text-sm text-gray-500">
                        ${formatPrice(price)} × ${quantity}
                    </p>
                </div>

                <strong class="whitespace-nowrap text-sm">
                    ${formatPrice(price * quantity)}
                </strong>
            `;

            reviewItems.appendChild(itemElement);
        });
    }

    // DISPLAY SUMMARY
    setText("reviewItemCount", totalQuantity);
    setText("reviewSubtotal", formatPrice(subtotal));
    setText("reviewDelivery", formatPrice(delivery));
    setText("reviewDonation", formatPrice(donation));
    setText("reviewGrandTotal", formatPrice(grandTotal));

    // CUSTOM KFC CONFIRMATION MODAL
    function createConfirmationModal() {

        if (document.getElementById("kfcConfirmModal")) return;

        const modal = document.createElement("div");
        modal.id = "kfcConfirmModal";

        modal.className =
            "fixed inset-0 z-[9999] hidden items-center justify-center bg-black/80 p-4";

        modal.innerHTML = `
            <div class="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">

                <div class="bg-black px-6 py-5 text-center">
                    <h2 class="text-3xl font-black italic text-red-600">
                        KFC
                    </h2>
                    <p class="mt-1 text-xs font-bold uppercase tracking-[3px] text-white">
                        Pakistan
                    </p>
                </div>

                <div class="px-6 py-7 text-center">

                    <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                        <i class="fa-solid fa-bag-shopping text-2xl text-red-600"></i>
                    </div>

                    <h3 class="text-xl font-black uppercase text-black">
                        Confirm Your Order
                    </h3>

                    <p class="mt-3 text-sm leading-6 text-gray-600">
                        Are you sure you want to place your order?
                    </p>

                    <div class="mt-5 rounded-lg bg-gray-100 p-4">
                        <p class="text-xs font-bold uppercase text-gray-500">
                            Grand Total
                        </p>
                        <p id="confirmOrderTotal"
                            class="mt-1 text-2xl font-black text-red-600">
                            Rs. 0
                        </p>
                    </div>

                    <div class="mt-6 grid grid-cols-2 gap-3">

                        <button id="cancelOrderBtn"
                            type="button"
                            class="rounded-lg border-2 border-black px-3 py-3 text-sm font-black uppercase text-black hover:bg-gray-100">
                            Cancel
                        </button>

                        <button id="confirmOrderBtn"
                            type="button"
                            class="rounded-lg bg-red-600 px-3 py-3 text-sm font-black uppercase text-white hover:bg-red-700">
                            Yes, Place Order
                        </button>

                    </div>
                </div>

                <div class="h-2 bg-red-600"></div>

            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById("confirmOrderTotal").textContent =
            formatPrice(grandTotal);

        document.getElementById("cancelOrderBtn").addEventListener("click", () => {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
        });

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.add("hidden");
                modal.classList.remove("flex");
            }
        });
    }

    // SEND ORDER TO MONGODB BACKEND
    async function submitOrder() {

        if (isSubmitting) return;

        isSubmitting = true;

        const confirmButton = document.getElementById("confirmOrderBtn");
        const cancelButton = document.getElementById("cancelOrderBtn");

        confirmButton.disabled = true;
        cancelButton.disabled = true;
        confirmButton.textContent = "PLEASE WAIT...";

        const selectedPayment = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        const paymentMethod = selectedPayment.value === "Cash on Delivery"
            ? "Cash"
            : "Online";

        const orderPayload = {
            customerName: customer.customerName,
            phone: customer.phone,
            email: customer.email || "",
            orderType: customer.orderType === "Pickup" ? "Pickup" : "Delivery",
            city: customer.city || "",
            address: customer.address || "",
            landmark: customer.landmark || "",
            paymentMethod,
            items: cart.map(item => ({
                productId: item.id,
                quantity: Math.max(1, Number(item.quantity) || 1)
            })),
            donation
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderPayload)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Order could not be saved.");
            }

            const savedOrder = {
                ...result.order,
                orderId: result.order?._id || result.order?.orderId || "KFC" + Date.now(),
                customerName: customer.customerName,
                phone: customer.phone,
                email: customer.email || "",
                orderType: customer.orderType,
                items: cart,
                itemCount: totalQuantity,
                subtotal,
                delivery,
                donation,
                total: grandTotal,
                paymentMethod: selectedPayment.value,
                alternatePhone: extras.alternatePhone || "",
                specialInstructions: extras.specialInstructions || "",
                orderDate: new Date().toLocaleString("en-PK"),
                orderStatus: "Order Placed"
            };

            localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(savedOrder));
            localStorage.removeItem(CART_KEY);
            localStorage.removeItem(EXTRA_DETAILS_KEY);

            window.location.href = "order-confirmation.html";

        } catch (error) {
            alert("Order failed: " + error.message);

            confirmButton.disabled = false;
            cancelButton.disabled = false;
            confirmButton.textContent = "Yes, Place Order";

            isSubmitting = false;
        }
    }

    // PLACE ORDER BUTTON
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener("click", () => {

            const selectedPayment = document.querySelector(
                'input[name="paymentMethod"]:checked'
            );

            if (!selectedPayment) {
                alert("Please select a payment method.");
                return;
            }

            createConfirmationModal();

            const modal = document.getElementById("kfcConfirmModal");
            modal.classList.remove("hidden");
            modal.classList.add("flex");

            document.getElementById("confirmOrderBtn").onclick = submitOrder;
        });
    }

});
