
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. AUTOMATIC INFINITE STORY CAROUSEL
    // =====================================

    function startAutoSlider(sliderId, speed) {
        const slider = document.getElementById(sliderId);
        if (!slider) return;

        const originalCards = Array.from(slider.children);
        if (originalCards.length === 0) return;

        const styles = window.getComputedStyle(slider);
        const gap = parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;

        const cardsWidth = originalCards.reduce((total, card) => {
            return total + card.getBoundingClientRect().width;
        }, 0);

        const originalWidth = cardsWidth + gap * (originalCards.length - 1);
        if (originalWidth <= 0) return;

        while (slider.scrollWidth < slider.clientWidth + originalWidth) {
            originalCards.forEach(card => {
                const clone = card.cloneNode(true);
                clone.setAttribute("aria-hidden", "true");
                slider.appendChild(clone);
            });
        }

        slider.style.scrollSnapType = "none";
        slider.style.scrollBehavior = "auto";

        let lastTime = 0;
        let paused = false;

        slider.addEventListener("mouseenter", () => {
            paused = true;
        });

        slider.addEventListener("mouseleave", () => {
            paused = false;
            lastTime = 0;
        });

        slider.addEventListener("touchstart", () => {
            paused = true;
        }, { passive: true });

        slider.addEventListener("touchend", () => {
            paused = false;
            lastTime = 0;
        }, { passive: true });

        function animate(time) {
            if (!lastTime) lastTime = time;

            const delta = Math.min(time - lastTime, 40);
            lastTime = time;

            if (!paused && !document.hidden) {
                slider.scrollLeft += speed * delta / 1000;

                if (slider.scrollLeft >= originalWidth) {
                    slider.scrollLeft -= originalWidth;
                }
            }

            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    startAutoSlider("stories", 45);


    // =====================================
    // 2. ORDER CHANNEL POPUP
    // =====================================

    const orderModal = document.getElementById("orderModal");
    const closeModal = document.getElementById("closeModal");

    function openOrderModal() {
        if (!orderModal) return;

        orderModal.classList.remove("hidden");
        orderModal.classList.add("flex");
    }

    function hideOrderModal() {
        if (!orderModal) return;

        orderModal.classList.add("hidden");
        orderModal.classList.remove("flex");
    }

    document.querySelectorAll("[data-order]").forEach(button => {
        button.addEventListener("click", () => {
            if (button.querySelector("#cartCount")) return;
            openOrderModal();
        });
    });

    if (closeModal) {
        closeModal.addEventListener("click", hideOrderModal);
    }

    if (orderModal) {
        orderModal.addEventListener("click", event => {
            if (event.target === orderModal) {
                hideOrderModal();
            }
        });
    }

    document.querySelectorAll("[data-channel]").forEach(button => {
        button.addEventListener("click", () => {
            const channel = button.dataset.channel;
            console.log("Selected order channel:", channel);
            hideOrderModal();
        });
    });


    // =====================================
    // 3. SIDE MENU
    // =====================================

    const sideMenu = document.getElementById("sideMenu");
    const sideOverlay = document.getElementById("sideOverlay");
    const openSide = document.getElementById("openSide");
    const closeSide = document.getElementById("closeSide");

    function showSideMenu() {
        if (!sideMenu || !sideOverlay) return;

        sideMenu.classList.remove("-translate-x-full");
        sideOverlay.classList.remove("hidden");
    }

    function hideSideMenu() {
        if (!sideMenu || !sideOverlay) return;

        sideMenu.classList.add("-translate-x-full");
        sideOverlay.classList.add("hidden");
    }

    if (openSide) openSide.addEventListener("click", showSideMenu);
    if (closeSide) closeSide.addEventListener("click", hideSideMenu);
    if (sideOverlay) sideOverlay.addEventListener("click", hideSideMenu);


    // =====================================
    // 4. LEFT / RIGHT ARROW SCROLLING
    // =====================================

    document.querySelectorAll("[data-scroll]").forEach(button => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.scroll;
            const direction = Number(button.dataset.dir) || 1;
            const target = document.getElementById(targetId);

            if (!target) return;

            target.scrollBy({
                left: direction * 220,
                behavior: "smooth"
            });
        });
    });


    // =====================================
    // 5. PRODUCT SELECTION
    // =====================================

    document.querySelectorAll("[data-product]").forEach(card => {
        card.addEventListener("click", event => {
            if (event.target.closest("[data-add]")) return;

            document.querySelectorAll("[data-product]").forEach(item => {
                item.classList.remove("selected");
            });

            card.classList.add("selected");
        });
    });


    // =====================================
    // 6. SHARED SHOPPING BUCKET
    // =====================================

    const CART_KEY = "kfcCart";
    const API_URL = "http://localhost:5000/api/products";

    const cartDisplay = document.getElementById("cartCount");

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

    function updateCartCount() {
        const cart = getCart();

        const totalItems = cart.reduce((total, item) => {
            return total + Number(item.quantity || 0);
        }, 0);

        if (cartDisplay) {
            cartDisplay.textContent = totalItems;
        }
    }

    // Open dedicated bucket page
    if (cartDisplay) {
        const bucketButton = cartDisplay.closest("button");

        if (bucketButton) {
            bucketButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();
                window.location.href = "bucket.html";
            });
        }
    }


    // =====================================
    // 7. FETCH PRICES FROM MONGODB
    // =====================================

    const addButtons = Array.from(
        document.querySelectorAll("[data-add]")
    );

    const productsById = new Map();

    let productsLoaded = false;

    // Disable Add buttons until database prices arrive
    addButtons.forEach(button => {
        button.disabled = true;
        button.title = "Loading database prices...";
        button.classList.add("opacity-60", "cursor-not-allowed");
    });

    async function loadDatabaseProducts() {
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Could not fetch products from server.");
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.products)) {
                throw new Error("Invalid product data received.");
            }

            // Store products using their database IDs
            data.products.forEach(product => {
                productsById.set(product.productId, product);
            });


            // Update prices displayed on homepage
            document.querySelectorAll("[data-product]").forEach(card => {

                const button = card.querySelector("[data-add]");
                if (!button) return;

                const product = productsById.get(button.dataset.id);

                if (!product) return;

                // Update product information from database
                button.dataset.name = product.name;
                button.dataset.price = product.price;

                // Find existing visible price element
                const priceLabel =
                    card.querySelector("span.bg-red-600") ||
                    card.querySelector("b");

                if (priceLabel) {
                    priceLabel.textContent =
                        `RS ${Number(product.price).toLocaleString("en-PK")}`;
                }

            });


            // Update prices of products already saved in bucket
            const cart = getCart();

            let cartChanged = false;

            cart.forEach(item => {
                const product = productsById.get(item.id);

                if (product) {
                    item.name = product.name;
                    item.price = Number(product.price);
                    cartChanged = true;
                }
            });

            if (cartChanged) {
                saveCart(cart);
            }


            // Enable only products that exist in database
            addButtons.forEach(button => {
                const product = productsById.get(button.dataset.id);

                if (product) {
                    button.disabled = false;
                    button.title = "Add to Bucket";
                    button.classList.remove(
                        "opacity-60",
                        "cursor-not-allowed"
                    );
                } else {
                    button.title = "Product not available in database";
                }
            });

            productsLoaded = true;

            console.log("Homepage prices loaded from MongoDB successfully!");

        } catch (error) {
            console.error("Database Product Error:", error);

            alert(
                "Unable to load product prices from database. " +
                "Please make sure the backend server is running."
            );
        }
    }


    // =====================================
    // 8. ADD PRODUCTS USING DATABASE PRICE
    // =====================================

    addButtons.forEach(button => {

        button.addEventListener("click", event => {

            event.stopPropagation();

            if (!productsLoaded) {
                alert("Please wait. Product prices are loading.");
                return;
            }

            const id = button.dataset.id;
            const product = productsById.get(id);

            if (!product) {
                alert("This product is not available in the database.");
                return;
            }

            const card = button.closest("[data-product]") ||
                         button.closest("article");

            if (!card) {
                alert("Product information could not be found.");
                return;
            }

            const imageElement = card.querySelector("img");

            const image = button.dataset.image ||
                          (imageElement ? imageElement.src : "");

            const name = product.name;
            const price = Number(product.price);

            if (!name || !Number.isFinite(price) || price < 0 || !id) {
                alert("Product details are incomplete.");
                return;
            }

            const cart = getCart();

            const existingProduct = cart.find(item => item.id === id);

            if (existingProduct) {

                existingProduct.name = name;
                existingProduct.price = price;

                existingProduct.quantity =
                    Number(existingProduct.quantity || 0) + 1;

            } else {

                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    image: image,
                    quantity: 1
                });

            }

            saveCart(cart);
            updateCartCount();

            button.textContent = "ADDED";

            setTimeout(() => {
                button.textContent = "ADD TO BUCKET";
            }, 900);

        });

    });


    // =====================================
    // 9. UPDATE COUNT WHEN CART CHANGES
    // =====================================

    window.addEventListener("storage", event => {
        if (event.key === CART_KEY) {
            updateCartCount();
        }
    });


    // =====================================
    // 10. INITIALIZE HOMEPAGE
    // =====================================

    updateCartCount();

    loadDatabaseProducts();

});
