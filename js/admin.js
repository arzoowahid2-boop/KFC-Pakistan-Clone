
document.addEventListener("DOMContentLoaded", () => {

    // API URLS
    const ORDER_API = "http://localhost:5000/api/orders";
    const PRODUCT_API = "http://localhost:5000/api/products";


    // =====================================
    // ORDER ELEMENTS
    // =====================================

    const ordersTable = document.getElementById("ordersTable");
    const message = document.getElementById("message");
    const refreshBtn = document.getElementById("refreshBtn");

    const totalOrders = document.getElementById("totalOrders");
    const pendingOrders = document.getElementById("pendingOrders");
    const preparingOrders = document.getElementById("preparingOrders");
    const deliveredOrders = document.getElementById("deliveredOrders");
    const cancelledOrders = document.getElementById("cancelledOrders");


    // =====================================
    // PRODUCT ELEMENTS
    // =====================================

    const productsTable = document.getElementById("productsTable");
    const productMessage = document.getElementById("productMessage");

    const addProductBtn = document.getElementById("addProductBtn");
    const productFormContainer = document.getElementById("productFormContainer");
    const productForm = document.getElementById("productForm");
    const productFormTitle = document.getElementById("productFormTitle");

    const editProductId = document.getElementById("editProductId");
    const productId = document.getElementById("productId");
    const productName = document.getElementById("productName");
    const productPrice = document.getElementById("productPrice");
    const productCategory = document.getElementById("productCategory");
    const productImage = document.getElementById("productImage");

    const saveProductBtn = document.getElementById("saveProductBtn");
    const cancelProductBtn = document.getElementById("cancelProductBtn");


    // =====================================
    // CUSTOM DELETE MODAL ELEMENTS
    // =====================================

    const deleteModal = document.getElementById("deleteModal");
    const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const deleteProductName = document.getElementById("deleteProductName");

    let productToDeleteId = null;


    // ORDER STATUSES
    const allowedStatuses = [
        "Pending",
        "Preparing",
        "Delivered",
        "Cancelled"
    ];


    // =====================================
    // HELPER FUNCTIONS
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }


    function formatPrice(price) {
        return "Rs. " + Number(price || 0).toLocaleString("en-PK");
    }


    function formatDate(date) {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "-";
        }

        return parsedDate.toLocaleString("en-PK");
    }


    async function readResponse(response) {
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Something went wrong.");
        }

        return result;
    }


    function showMessage(text, type = "success") {
        message.textContent = text;

        message.className =
            "mb-4 text-sm font-semibold " +
            (type === "error" ? "text-red-600" : "text-green-600");
    }


    function showProductMessage(text, type = "success") {
        productMessage.textContent = text;

        productMessage.className =
            "px-5 pt-4 text-sm font-semibold " +
            (type === "error" ? "text-red-600" : "text-green-600");
    }


    // =====================================
    // ORDER MANAGEMENT
    // =====================================

    function updateStatistics(orders) {

        totalOrders.textContent = orders.length;

        pendingOrders.textContent = orders.filter(
            order => order.orderStatus === "Pending"
        ).length;

        preparingOrders.textContent = orders.filter(
            order => order.orderStatus === "Preparing"
        ).length;

        deliveredOrders.textContent = orders.filter(
            order => order.orderStatus === "Delivered"
        ).length;

        cancelledOrders.textContent = orders.filter(
            order => order.orderStatus === "Cancelled"
        ).length;
    }


    // DISPLAY ORDERS
    function renderOrders(orders) {

        if (!orders.length) {
            ordersTable.innerHTML = `
                <tr>
                    <td colspan="8" class="p-6 text-center text-gray-500">
                        No orders found.
                    </td>
                </tr>
            `;
            return;
        }

        ordersTable.innerHTML = orders.map(order => {

            const itemsHTML = (order.items || []).map(item => `
                <div class="mb-1">
                    ${escapeHTML(item.name)} × ${Number(item.quantity)}
                </div>
            `).join("");

            const optionsHTML = allowedStatuses.map(status => `
                <option value="${status}"
                    ${order.orderStatus === status ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

            return `
                <tr class="border-t hover:bg-gray-50">

                    <td class="p-4 font-medium">
                        ${escapeHTML(order._id)}
                    </td>

                    <td class="p-4">
                        <div class="font-semibold">
                            ${escapeHTML(order.customerName)}
                        </div>

                        <div class="text-gray-500">
                            ${escapeHTML(order.phone)}
                        </div>

                        <div class="text-gray-500">
                            ${escapeHTML(order.orderType)}
                        </div>
                    </td>

                    <td class="p-4">
                        ${itemsHTML}
                    </td>

                    <td class="p-4 font-semibold">
                        ${formatPrice(order.total)}
                    </td>

                    <td class="p-4">
                        ${escapeHTML(order.paymentMethod)}
                    </td>

                    <td class="p-4 whitespace-nowrap">
                        ${formatDate(order.createdAt)}
                    </td>

                    <td class="p-4">
                        <select
                            class="status-select"
                            data-id="${escapeHTML(order._id)}">
                            ${optionsHTML}
                        </select>
                    </td>

                    <td class="p-4">
                        <button
                            type="button"
                            class="update-status-btn"
                            style="background-color:#e4002b;color:white;padding:8px 14px;border-radius:5px;"
                            data-id="${escapeHTML(order._id)}">
                            Update
                        </button>
                    </td>

                </tr>
            `;

        }).join("");
    }


    // LOAD ORDERS
    async function loadOrders(showLoadedMessage = true) {

        refreshBtn.disabled = true;
        refreshBtn.textContent = "Loading...";

        ordersTable.innerHTML = `
            <tr>
                <td colspan="8" class="p-6 text-center">
                    Loading orders...
                </td>
            </tr>
        `;

        try {

            const response = await fetch(ORDER_API);
            const result = await readResponse(response);

            const orders = Array.isArray(result.orders)
                ? result.orders
                : [];

            updateStatistics(orders);
            renderOrders(orders);

            if (showLoadedMessage) {
                showMessage(`${orders.length} orders loaded successfully from MongoDB.`);
            }

        } catch (error) {

            ordersTable.innerHTML = `
                <tr>
                    <td colspan="8" class="p-6 text-center text-red-600">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;

            showMessage(error.message, "error");

        } finally {

            refreshBtn.disabled = false;
            refreshBtn.textContent = "Refresh Orders";
        }
    }


    // UPDATE ORDER STATUS
    async function updateOrderStatus(orderId) {

        const row = Array.from(
            ordersTable.querySelectorAll(".status-select")
        ).find(select => select.dataset.id === orderId);

        if (!row) return;

        const button = Array.from(
            ordersTable.querySelectorAll(".update-status-btn")
        ).find(btn => btn.dataset.id === orderId);

        if (!button) return;

        button.disabled = true;
        button.textContent = "Updating...";

        try {

            const response = await fetch(
                `${ORDER_API}/${encodeURIComponent(orderId)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        orderStatus: row.value
                    })
                }
            );

            await readResponse(response);

            await loadOrders(false);

            showMessage("Order status updated successfully!");

        } catch (error) {

            showMessage(error.message, "error");

            button.disabled = false;
            button.textContent = "Update";
        }
    }


    // ORDER BUTTON CLICK
    ordersTable.addEventListener("click", event => {

        const button = event.target.closest(".update-status-btn");

        if (!button) return;

        updateOrderStatus(button.dataset.id);
    });


    // REFRESH ORDERS
    refreshBtn.addEventListener("click", () => {
        loadOrders();
    });


    // =====================================
    // PRODUCT MANAGEMENT - CRUD
    // =====================================

    // RESET PRODUCT FORM
    function resetProductForm() {

        productForm.reset();

        editProductId.value = "";

        productFormTitle.textContent = "Add New Product";
        saveProductBtn.textContent = "Save Product";

        productId.disabled = false;
    }


    // OPEN ADD PRODUCT FORM
    addProductBtn.addEventListener("click", () => {

        resetProductForm();

        productFormContainer.classList.remove("hidden");

        productForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });


    // CLOSE PRODUCT FORM
    cancelProductBtn.addEventListener("click", () => {

        productFormContainer.classList.add("hidden");

        resetProductForm();
        showProductMessage("");
    });


    // READ PRODUCTS FROM MONGODB
    async function loadProducts() {

        productsTable.innerHTML = `
            <tr>
                <td colspan="5" class="p-6 text-center text-gray-500">
                    Loading products...
                </td>
            </tr>
        `;

        try {

            const response = await fetch(PRODUCT_API);
            const result = await readResponse(response);

            const products = Array.isArray(result.products)
                ? result.products
                : [];

            renderProducts(products);

            showProductMessage(
                `${products.length} products loaded successfully from MongoDB.`
            );

        } catch (error) {

            productsTable.innerHTML = `
                <tr>
                    <td colspan="5" class="p-6 text-center text-red-600">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;

            showProductMessage(error.message, "error");
        }
    }


    // DISPLAY PRODUCTS
    function renderProducts(products) {

        if (!products.length) {
            productsTable.innerHTML = `
                <tr>
                    <td colspan="5" class="p-6 text-center text-gray-500">
                        No products found.
                    </td>
                </tr>
            `;
            return;
        }

        productsTable.innerHTML = products.map(product => `
            <tr class="border-t hover:bg-gray-50">

                <td class="p-4 font-medium">
                    ${escapeHTML(product.productId)}
                </td>

                <td class="p-4 font-semibold">
                    ${escapeHTML(product.name)}
                </td>

                <td class="p-4">
                    ${formatPrice(product.price)}
                </td>

                <td class="p-4">
                    ${escapeHTML(product.category)}
                </td>

                <td class="p-4 whitespace-nowrap">

                    <button
                        type="button"
                        class="edit-product-btn"
                        data-id="${escapeHTML(product._id)}"
                        style="display:inline-block!important;visibility:visible!important;opacity:1!important;background-color:#2563eb;color:white;padding:8px 14px;border-radius:5px;margin-right:5px;">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="delete-product-btn"
                        data-id="${escapeHTML(product._id)}"
                        data-name="${escapeHTML(product.name)}"
                        style="display:inline-block!important;visibility:visible!important;opacity:1!important;background-color:#e4002b;color:white;padding:8px 14px;border-radius:5px;">
                        Delete
                    </button>

                </td>

            </tr>
        `).join("");
    }


    // ADD OR UPDATE PRODUCT
    productForm.addEventListener("submit", async event => {

        event.preventDefault();

        const mongoId = editProductId.value.trim();

        const productData = {
            productId: productId.value.trim(),
            name: productName.value.trim(),
            price: Number(productPrice.value),
            category: productCategory.value.trim(),
            image: productImage.value.trim()
        };

        if (
            !productData.productId ||
            !productData.name ||
            !productData.category ||
            productPrice.value.trim() === "" ||
            !Number.isFinite(productData.price) ||
            productData.price < 0
        ) {
            showProductMessage("Please enter valid product details.", "error");
            return;
        }

        const isEditing = Boolean(mongoId);

        const url = isEditing
            ? `${PRODUCT_API}/${encodeURIComponent(mongoId)}`
            : PRODUCT_API;

        const method = isEditing ? "PUT" : "POST";

        saveProductBtn.disabled = true;
        saveProductBtn.textContent = isEditing ? "Updating..." : "Saving...";

        try {

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(productData)
            });

            await readResponse(response);

            productFormContainer.classList.add("hidden");

            resetProductForm();

            await loadProducts();

            showProductMessage(
                isEditing
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

        } catch (error) {

            showProductMessage(error.message, "error");

        } finally {

            saveProductBtn.disabled = false;
            saveProductBtn.textContent = "Save Product";
        }
    });


    // =====================================
    // CUSTOM DELETE MODAL FUNCTIONS
    // =====================================

    function openDeleteModal(id, name) {

        productToDeleteId = id;

        deleteProductName.textContent = name;

        deleteModal.classList.remove("hidden");

        document.body.style.overflow = "hidden";
    }


    function closeDeleteModal() {

        deleteModal.classList.add("hidden");

        productToDeleteId = null;

        deleteProductName.textContent = "";

        confirmDeleteBtn.disabled = false;
        confirmDeleteBtn.textContent = "Delete Product";

        document.body.style.overflow = "";
    }


    // CANCEL DELETE
    cancelDeleteBtn.addEventListener("click", () => {
        closeDeleteModal();
    });


    // CLOSE MODAL BY CLICKING OUTSIDE
    deleteModal.addEventListener("click", event => {

        if (event.target === deleteModal) {
            closeDeleteModal();
        }
    });


    // CLOSE MODAL WITH ESCAPE KEY
    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            !deleteModal.classList.contains("hidden")
        ) {
            closeDeleteModal();
        }
    });


    // CONFIRM DELETE PRODUCT
    confirmDeleteBtn.addEventListener("click", async () => {

        const mongoId = productToDeleteId;

        if (!mongoId) return;

        confirmDeleteBtn.disabled = true;
        confirmDeleteBtn.textContent = "Deleting...";

        try {

            const response = await fetch(
                `${PRODUCT_API}/${encodeURIComponent(mongoId)}`,
                {
                    method: "DELETE"
                }
            );

            await readResponse(response);

            closeDeleteModal();

            await loadProducts();

            showProductMessage("Product deleted successfully!");

        } catch (error) {

            showProductMessage(error.message, "error");

            confirmDeleteBtn.disabled = false;
            confirmDeleteBtn.textContent = "Delete Product";
        }
    });


    // =====================================
    // EDIT AND DELETE PRODUCT BUTTONS
    // =====================================

    productsTable.addEventListener("click", async event => {

        const editButton = event.target.closest(".edit-product-btn");
        const deleteButton = event.target.closest(".delete-product-btn");


        // EDIT PRODUCT
        if (editButton) {

            const mongoId = editButton.dataset.id;

            try {

                const response = await fetch(
                    `${PRODUCT_API}/${encodeURIComponent(mongoId)}`
                );

                const result = await readResponse(response);

                const product = result.product;

                if (!product) {
                    throw new Error("Product not found.");
                }

                editProductId.value = product._id;
                productId.value = product.productId;
                productName.value = product.name;
                productPrice.value = product.price;
                productCategory.value = product.category;
                productImage.value = product.image || "";

                productFormTitle.textContent = "Edit Product";
                saveProductBtn.textContent = "Update Product";

                productId.disabled = true;

                productFormContainer.classList.remove("hidden");

                productForm.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                showProductMessage("Editing selected product.");

            } catch (error) {

                showProductMessage(error.message, "error");
            }

            return;
        }


        // OPEN CUSTOM DELETE POPUP
        if (deleteButton) {

            const mongoId = deleteButton.dataset.id;
            const name = deleteButton.dataset.name;

            openDeleteModal(mongoId, name);
        }
    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    loadOrders();
    loadProducts();

    console.log("MY UPDATED ADMIN JS IS RUNNING");
    console.log("ADMIN JS UPDATED VERSION 3");

});
