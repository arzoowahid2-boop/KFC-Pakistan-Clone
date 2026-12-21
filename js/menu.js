
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. ELEMENTS
    // =====================================

    const API_URL = "http://localhost:5000/api/products";

    const main = document.querySelector("main");
    const searchForm = document.getElementById("menuSearchForm");
    const searchInput = document.getElementById("menuSearch");
    const noResults = document.getElementById("noResults");

    const headerCartCount = document.getElementById("headerCartCount");
    const emptyBucketMessage = document.getElementById("emptyBucketMessage");
    const bucketSummary = document.getElementById("bucketSummary");
    const bucketPreview = document.getElementById("bucketPreview");
    const bucketItemCount = document.getElementById("bucketItemCount");
    const bucketSubtotal = document.getElementById("bucketSubtotal");
    const bucketFooterTotal = document.getElementById("bucketFooterTotal");

    const productsById = new Map();
    const fallbackImages = new Map();

    let cart = readStorage("kfcCart");
    let productsLoaded = false;

    // Existing menu images save kar lo.
    // Agar MongoDB mein image empty ho to purani image use hogi.
    document.querySelectorAll("main article").forEach(card => {
        const button = card.querySelector("[data-add]");
        const image = card.querySelector("img");

        if (button && image && button.dataset.id) {
            fallbackImages.set(button.dataset.id, image.src);
        }
    });


    // =====================================
    // 2. LOCAL STORAGE
    // =====================================

    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function saveCart() {
        localStorage.setItem("kfcCart", JSON.stringify(cart));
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

    function formatPrice(price) {
        return Number(price).toLocaleString("en-PK");
    }


    // =====================================
    // 3. FAVORITES
    // =====================================

    function updateFavoriteStars() {
        const favorites = readStorage("kfcFavorites");

        document.querySelectorAll("[data-favorite-id]").forEach(button => {
            const id = button.dataset.favoriteId;
            const active = favorites.includes(id);
            const icon = button.querySelector("i");

            button.classList.toggle("text-yellow-500", active);
            button.classList.toggle("text-gray-700", !active);

            button.setAttribute("aria-pressed", String(active));
            button.setAttribute(
                "aria-label",
                active ? "Remove from Favorites" : "Add to Favorites"
            );

            if (icon) {
                icon.classList.toggle("fa-solid", active);
                icon.classList.toggle("fa-regular", !active);
            } else {
                button.textContent = active ? "★" : "☆";
            }
        });
    }


    // =====================================
    // 4. CATEGORY MANAGEMENT
    // =====================================

    function getCategoryInfo(product) {

        const id = String(product.productId || "").toLowerCase();
        const category = String(product.category || "").trim();

        // Existing three menu sections preserve rahenge.
        if (id.startsWith("doom-") ||
            category.toLowerCase().includes("doom")) {
            return {
                id: "doom-menu",
                title: "Doom Menu"
            };
        }

        if (id.startsWith("pickle-") ||
            category.toLowerCase().includes("pickle")) {
            return {
                id: "get-pickled",
                title: "Get Pickle'd"
            };
        }

        if (
            ["krunch-burger", "one-piece-chicken", "zingeratha"].includes(id) ||
            category.toLowerCase().includes("everyday")
        ) {
            return {
                id: "everyday-value",
                title: "Everyday Value"
            };
        }

        // Baqi products apni database category mein show honge.
        const title = category || "Other Items";

        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        return {
            id: `category-${slug || "other"}`,
            title
        };
    }


    // =====================================
    // 5. CREATE PRODUCT CARD
    // =====================================

    function createProductCard(product) {

        const id = String(product.productId);
        const name = String(product.name || "Unnamed Product");
        const price = Number(product.price);

        const image =
            product.image ||
            fallbackImages.get(id) ||
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80";

        const card = document.createElement("article");

        card.className =
            "bg-white rounded-lg p-4 shadow-sm border border-zinc-200 flex flex-col justify-between";

        card.innerHTML = `
            <div>
                <div class="flex items-start justify-between gap-2">

                    <h3 class="text-sm font-black uppercase">
                        ${escapeHTML(name)}
                    </h3>

                    <button
                        type="button"
                        data-favorite-id="${escapeHTML(id)}"
                        aria-label="Add to Favorites"
                        aria-pressed="false"
                        class="text-xl font-bold transition text-gray-700 hover:text-red-600"
                    >☆</button>

                </div>

                <div class="h-36 my-3 flex items-center justify-center overflow-hidden">

                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(name)}"
                        class="h-full object-contain"
                        loading="lazy"
                    />

                </div>
            </div>

            <div class="flex items-center justify-between gap-2 pt-2">

                <span class="text-sm font-black">
                    Rs ${formatPrice(price)}
                </span>

                <button
                    type="button"
                    data-add
                    data-id="${escapeHTML(id)}"
                    data-name="${escapeHTML(name)}"
                    data-price="${price}"
                    data-image="${escapeHTML(image)}"
                    class="px-4 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold uppercase"
                >
                    Add
                </button>

            </div>
        `;

        return card;
    }


    // =====================================
    // 6. RENDER ALL DATABASE PRODUCTS
    // =====================================

    function renderProducts(products) {

        if (!main) return;

        const groups = new Map();

        products.forEach(product => {

            const categoryInfo = getCategoryInfo(product);

            if (!groups.has(categoryInfo.id)) {
                groups.set(categoryInfo.id, {
                    title: categoryInfo.title,
                    products: []
                });
            }

            groups.get(categoryInfo.id).products.push(product);
        });


        // Existing sections find karo.
        const existingSections = new Map();

        main.querySelectorAll(":scope > section").forEach(section => {
            existingSections.set(section.id, section);
        });


        // Existing cards remove karo.
        // Search message aur baqi page untouched rahenge.
        main.querySelectorAll(":scope > section").forEach(section => {
            section.remove();
        });


        groups.forEach((group, sectionId) => {

            let section = existingSections.get(sectionId);

            // Agar database mein new category ho to new section banao.
            if (!section) {
                section = document.createElement("section");
                section.id = sectionId;
            }

            section.classList.remove("hidden");

            section.innerHTML = `
                <div class="flex items-center gap-2 mb-4">

                    <span class="w-1.5 h-5 bg-red-600 inline-block"></span>

                    <h2 class="text-lg font-black uppercase tracking-wide">
                        ${escapeHTML(group.title)}
                    </h2>

                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"></div>
            `;

            const grid = section.querySelector(".grid");

            group.products.forEach(product => {
                grid.appendChild(createProductCard(product));
            });

            main.appendChild(section);
        });

        updateFavoriteStars();
        searchProducts();
    }


    // =====================================
    // 7. SEARCH
    // =====================================

    function searchProducts() {

        if (!main) return;

        const value = searchInput?.value.trim().toLowerCase() || "";

        let matchesCount = 0;

        main.querySelectorAll("article").forEach(card => {

            const matches = card.textContent.toLowerCase().includes(value);

            card.classList.toggle("hidden", !matches);

            if (matches) {
                matchesCount++;
            }
        });

        main.querySelectorAll(":scope > section").forEach(section => {

            const visibleCards =
                section.querySelectorAll("article:not(.hidden)");

            section.classList.toggle(
                "hidden",
                visibleCards.length === 0
            );
        });

        if (noResults) {
            noResults.classList.toggle("hidden", matchesCount !== 0);
        }
    }

    searchInput?.addEventListener("input", searchProducts);

    searchInput?.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            searchInput.value = "";
            searchProducts();
        }
    });

    searchForm?.addEventListener("submit", event => {
        event.preventDefault();
        searchProducts();
    });


    // =====================================
    // 8. BUCKET PREVIEW
    // =====================================

    function updateBucket() {

        const totalQuantity = cart.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

        const subtotal = cart.reduce(
            (total, item) =>
                total + Number(item.price) * Number(item.quantity || 0),
            0
        );

        if (headerCartCount) {
            headerCartCount.textContent = totalQuantity;
            headerCartCount.classList.toggle("hidden", totalQuantity === 0);
        }

        if (emptyBucketMessage) {
            emptyBucketMessage.classList.toggle(
                "hidden",
                totalQuantity > 0
            );
        }

        if (bucketSummary) {
            bucketSummary.classList.toggle(
                "hidden",
                totalQuantity === 0
            );
        }

        if (bucketPreview) {

            bucketPreview.innerHTML = "";

            cart.forEach(item => {

                const product = document.createElement("div");

                product.className =
                    "flex items-center justify-between gap-3 border-b border-gray-200 py-3";

                product.innerHTML = `
                    <div class="min-w-0">

                        <p class="font-bold text-sm">
                            ${escapeHTML(item.name)}
                        </p>

                        <p class="text-xs text-gray-500">
                            Rs ${Number(item.price)} × ${Number(item.quantity)}
                        </p>

                    </div>

                    <div class="flex items-center gap-2">

                        <span class="font-bold text-sm">
                            Rs ${Number(item.price) * Number(item.quantity)}
                        </span>

                        <button
                            type="button"
                            class="text-red-600 text-lg font-bold"
                            data-remove="${escapeHTML(item.id)}"
                            aria-label="Remove ${escapeHTML(item.name)}"
                        >×</button>

                    </div>
                `;

                bucketPreview.appendChild(product);
            });
        }

        if (bucketItemCount) {
            bucketItemCount.textContent =
                `${totalQuantity} ${totalQuantity === 1 ? "Item" : "Items"}`;
        }

        if (bucketSubtotal) {
            bucketSubtotal.textContent = `Rs ${subtotal}`;
        }

        if (bucketFooterTotal) {
            bucketFooterTotal.textContent =
                `${totalQuantity} ${totalQuantity === 1 ? "Item" : "Items"}, Rs ${subtotal}`;
        }
    }


    // =====================================
    // 9. ADD TO BUCKET
    // =====================================

    main?.addEventListener("click", event => {

        const button = event.target.closest("[data-add]");

        if (!button) return;

        if (!productsLoaded) {
            alert("Please wait. Database products are loading.");
            return;
        }

        const id = button.dataset.id;
        const product = productsById.get(id);

        if (!product) {
            alert("This product is not available in the database.");
            return;
        }

        const name = product.name;
        const price = Number(product.price);
        const image = product.image || button.dataset.image || "";

        if (
            !id ||
            !name ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            alert("Invalid product information.");
            return;
        }

        const existingItem = cart.find(
            item => String(item.id) === String(id)
        );

        if (existingItem) {

            existingItem.name = name;
            existingItem.price = price;
            existingItem.image = image;

            existingItem.quantity =
                Number(existingItem.quantity || 0) + 1;

        } else {

            cart.push({
                id,
                name,
                price,
                image,
                quantity: 1
            });
        }

        saveCart();
        updateBucket();

        const originalText = button.textContent;

        button.textContent = "Added ✓";
        button.classList.add("bg-green-600", "text-white");

        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove("bg-green-600", "text-white");
        }, 1000);
    });


    // =====================================
    // 10. REMOVE FROM BUCKET PREVIEW
    // =====================================

    bucketPreview?.addEventListener("click", event => {

        const removeButton = event.target.closest("[data-remove]");

        if (!removeButton) return;

        const id = removeButton.dataset.remove;

        cart = cart.filter(
            item => String(item.id) !== String(id)
        );

        saveCart();
        updateBucket();
    });


    // =====================================
    // 11. LOAD PRODUCTS FROM MONGODB
    // =====================================

    async function loadProductsFromDatabase() {

        try {

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Products API request failed.");
            }

            const result = await response.json();

            if (!result.success || !Array.isArray(result.products)) {
                throw new Error("Invalid products response.");
            }

            productsById.clear();

            const validProducts = result.products.filter(product => {

                const valid =
                    product.productId &&
                    product.name &&
                    Number.isFinite(Number(product.price)) &&
                    Number(product.price) >= 0;

                if (!valid) {
                    console.warn("Invalid product skipped:", product);
                }

                return valid;
            });

            validProducts.forEach(product => {
                productsById.set(String(product.productId), product);
            });


            // Menu ko fresh database products se render karo.
            renderProducts(validProducts);


            // Existing cart ki prices database se sync karo.
            let cartChanged = false;

            cart.forEach(item => {

                const product = productsById.get(String(item.id));

                if (product) {

                    item.name = product.name;
                    item.price = Number(product.price);

                    if (product.image) {
                        item.image = product.image;
                    }

                    cartChanged = true;
                }
            });

            if (cartChanged) {
                saveCart();
            }

            productsLoaded = true;

            updateFavoriteStars();
            updateBucket();

            console.log(
                `${validProducts.length} products loaded from MongoDB successfully!`
            );

        } catch (error) {

            console.error("MongoDB Products Loading Error:", error);

            alert(
                "Unable to load database products. " +
                "Please make sure the backend server is running."
            );
        }
    }


    // =====================================
    // 12. SYNC OTHER TABS / PAGES
    // =====================================

    window.addEventListener("storage", event => {

        if (event.key === "kfcCart") {
            cart = readStorage("kfcCart");
            updateBucket();
        }

        if (event.key === "kfcFavorites") {
            updateFavoriteStars();
        }
    });


    // =====================================
    // 13. INITIAL UPDATE
    // =====================================

    updateFavoriteStars();
    updateBucket();

    loadProductsFromDatabase();

});
