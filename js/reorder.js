
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 1. HTML ELEMENTS
  // =====================================

  const cartItems = document.getElementById("cartItems");
  const emptyCart = document.getElementById("emptyCart");

  const cartCount = document.getElementById("cartCount");
  const subtotalElement = document.getElementById("subtotal");
  const deliveryElement = document.getElementById("delivery");
  const totalElement = document.getElementById("total");

  const checkoutBtn = document.getElementById("checkoutBtn");


  // =====================================
  // 2. LOAD CART FROM LOCAL STORAGE
  // =====================================

  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem("kfcCart")) || [];
  } catch (error) {
    cart = [];
  }


  // =====================================
  // 3. SAVE CART
  // =====================================

  function saveCart() {
    localStorage.setItem("kfcCart", JSON.stringify(cart));
  }


  // =====================================
  // 4. FORMAT PRICE
  // =====================================

  function formatPrice(price) {
    return "Rs " + Number(price).toLocaleString("en-PK");
  }


  // =====================================
  // 5. SAFE HTML TEXT
  // =====================================

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];
    });
  }


  // =====================================
  // 6. DISPLAY CART
  // =====================================

  function displayCart() {

    cartItems.innerHTML = "";

    const validCart = cart.filter(
      item =>
        item &&
        item.id &&
        item.name &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0 &&
        Number.isFinite(Number(item.quantity)) &&
        Number(item.quantity) > 0
    );

    cart = validCart;

    const itemCount = cart.reduce(
      (sum, item) => sum + Number(item.quantity),
      0
    );

    const subtotal = cart.reduce(
      (sum, item) =>
        sum + (Number(item.price) * Number(item.quantity)),
      0
    );

    // Demo delivery charges
    const deliveryCharges = cart.length > 0 ? 100 : 0;

    const total = subtotal + deliveryCharges;


    // =====================================
    // EMPTY CART
    // =====================================

    if (cart.length === 0) {

      emptyCart.classList.remove("hidden");
      cartItems.classList.add("hidden");

      checkoutBtn.disabled = true;

    } else {

      emptyCart.classList.add("hidden");
      cartItems.classList.remove("hidden");

      checkoutBtn.disabled = false;

    }


    // =====================================
    // CART COUNT
    // =====================================

    cartCount.textContent =
      `${itemCount} ${itemCount === 1 ? "Item" : "Items"}`;


    // =====================================
    // CART PRODUCT CARDS
    // =====================================

    cart.forEach((item) => {

      const product = document.createElement("div");

      product.className =
        "flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-zinc-200 pb-4";

      const imageHTML = item.image
        ? `<img src="${escapeHTML(item.image)}"
             alt="${escapeHTML(item.name)}"
             class="w-24 h-24 object-contain rounded-lg bg-zinc-50">`
        : `<div class="w-24 h-24 rounded-lg bg-zinc-100 flex items-center justify-center font-black text-red-600">KFC</div>`;

      product.innerHTML = `

        ${imageHTML}

        <div class="flex-1 min-w-0">

          <h3 class="font-black text-sm uppercase">
            ${escapeHTML(item.name)}
          </h3>

          <p class="text-sm text-zinc-500 mt-1">
            ${formatPrice(item.price)}
          </p>

          <button
            type="button"
            data-remove="${escapeHTML(item.id)}"
            class="text-xs text-red-600 font-bold mt-3 hover:underline">
            Remove
          </button>

        </div>

        <div class="flex items-center gap-3">

          <button
            type="button"
            data-decrease="${escapeHTML(item.id)}"
            class="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 font-bold">
            −
          </button>

          <span class="font-bold text-sm">
            ${Number(item.quantity)}
          </span>

          <button
            type="button"
            data-increase="${escapeHTML(item.id)}"
            class="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 font-bold">
            +
          </button>

        </div>

        <div class="font-black text-sm sm:text-right">
          ${formatPrice(Number(item.price) * Number(item.quantity))}
        </div>

      `;

      cartItems.appendChild(product);

    });


    // =====================================
    // ORDER SUMMARY
    // =====================================

    subtotalElement.textContent = formatPrice(subtotal);

    deliveryElement.textContent = formatPrice(deliveryCharges);

    totalElement.textContent = formatPrice(total);

    saveCart();

  }


  // =====================================
  // 7. QUANTITY AND REMOVE BUTTONS
  // =====================================

  cartItems.addEventListener("click", (event) => {

    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");
    const removeButton = event.target.closest("[data-remove]");

    if (increaseButton) {

      const item = cart.find(
        product => String(product.id) === increaseButton.dataset.increase
      );

      if (item) {
        item.quantity++;
      }

    }

    else if (decreaseButton) {

      const item = cart.find(
        product => String(product.id) === decreaseButton.dataset.decrease
      );

      if (item) {

        item.quantity--;

        if (item.quantity <= 0) {
          cart = cart.filter(
            product => String(product.id) !== String(item.id)
          );
        }

      }

    }

    else if (removeButton) {

      const id = removeButton.dataset.remove;

      cart = cart.filter(
        item => String(item.id) !== String(id)
      );

    }

    displayCart();

  });


  // =====================================
  // 8. CHECKOUT BUTTON
  // =====================================

  checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) return;

    alert("Your bucket is ready! Checkout page will be connected next.");

  });


  // =====================================
  // 9. INITIAL DISPLAY
  // =====================================

  displayCart();

});
