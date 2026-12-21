
document.addEventListener("DOMContentLoaded", () => {

    const LAST_ORDER_KEY = "kfcLastOrder";

    function getOrder() {
        try {
            return JSON.parse(localStorage.getItem(LAST_ORDER_KEY));
        } catch {
            return null;
        }
    }

    const order = getOrder();

    if (!order) {
        alert("No order found. Please place an order first.");
        window.location.href = "menu.html";
        return;
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value ?? "-";
        }
    }

    function formatPrice(price) {
        return "Rs. " + Number(price || 0).toLocaleString("en-PK");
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

    // ORDER INFORMATION
    setText("confirmationOrderId", order.orderId);
    setText("confirmationDate", order.orderDate);
    setText("confirmationName", order.customerName);
    setText("confirmationPhone", order.phone);
    setText("confirmationType", order.orderType);
    setText("confirmationPayment", order.paymentMethod);
    setText("confirmationStatus", order.orderStatus || "Order Placed");

    // DELIVERY ADDRESS
    if (order.orderType === "Delivery") {
        const addressRow = document.getElementById("confirmationAddressRow");

        if (addressRow) {
            addressRow.classList.remove("hidden");
            addressRow.classList.add("flex");
        }

        const fullAddress = [
            order.address,
            order.city,
            order.landmark
        ].filter(Boolean).join(", ");

        setText("confirmationAddress", fullAddress || "Not provided");
    }

    // ORDER ITEMS
    const itemsContainer = document.getElementById("confirmationItems");

    if (itemsContainer && Array.isArray(order.items)) {
        itemsContainer.innerHTML = "";

        order.items.forEach(item => {
            const name = escapeHTML(item.name);
            const image = escapeHTML(item.image || "");
            const quantity = Math.max(1, Number(item.quantity) || 1);
            const price = Number(item.price) || 0;

            const itemElement = document.createElement("div");

            itemElement.className =
                "flex items-center justify-between gap-4 border-b border-gray-100 pb-3";

            itemElement.innerHTML = `
                <div class="flex min-w-0 items-center gap-3">
                    ${
                        image
                        ? `<img src="${image}" alt="${name}"
                            class="h-14 w-14 rounded-lg object-cover"
                            onerror="this.style.display='none'">`
                        : `<div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                            <i class="fa-solid fa-drumstick-bite text-xl text-red-600"></i>
                           </div>`
                    }

                    <div class="min-w-0">
                        <h4 class="font-bold">${name}</h4>
                        <p class="text-xs text-gray-500">
                            ${formatPrice(price)} × ${quantity}
                        </p>
                    </div>
                </div>

                <strong class="whitespace-nowrap text-sm">
                    ${formatPrice(price * quantity)}
                </strong>
            `;

            itemsContainer.appendChild(itemElement);
        });
    }

    // PRICE SUMMARY
    setText("confirmationSubtotal", formatPrice(order.subtotal));
    setText("confirmationDelivery", formatPrice(order.delivery));
    setText("confirmationDonation", formatPrice(order.donation));
    setText("confirmationTotal", formatPrice(order.total));

});
