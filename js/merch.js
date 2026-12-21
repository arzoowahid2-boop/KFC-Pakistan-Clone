document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "kfc_merch_bucket";

  const filterButtons = Array.from(document.querySelectorAll(".merch-pill"));
  const sections = Array.from(document.querySelectorAll("main section[data-category]"));
  const addButtons = Array.from(document.querySelectorAll("[data-add-item]"));
  const favButtons = Array.from(document.querySelectorAll(".fav-btn"));

  const emptyState = document.getElementById("bucketEmptyState");
  const itemsList = document.getElementById("bucketItemsList");
  const summaryEl = document.getElementById("bucketSummary");
  const headerCountEl = document.getElementById("headerBucketCount");

  let bucket = [];
  try {
    bucket = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    bucket = [];
  }

  function saveBucket() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bucket));
  }

  function formatRs(num) {
    return `Rs ${Number(num || 0).toLocaleString("en-US")}`;
  }

  function renderBucket() {
    const totalQty = bucket.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = bucket.reduce((sum, item) => sum + item.qty * item.price, 0);

    if (summaryEl) summaryEl.textContent = `${totalQty} ITEM | ${formatRs(totalPrice)}`;
    if (headerCountEl) headerCountEl.textContent = String(totalQty);

    if (!itemsList || !emptyState) return;

    if (bucket.length === 0) {
      emptyState.classList.remove("hidden");
      itemsList.classList.add("hidden");
      itemsList.innerHTML = "";
      return;
    }

    emptyState.classList.add("hidden");
    itemsList.classList.remove("hidden");
    itemsList.innerHTML = bucket
      .map(
        (item) => `
          <li class="flex items-center justify-between gap-2 py-2.5">
            <div class="min-w-0">
              <p class="truncate text-xs font-extrabold uppercase">${item.name}</p>
              <p class="text-[11px] text-zinc-500">${formatRs(item.price)} x ${item.qty}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-qty-dec="${item.id}" class="h-6 w-6 rounded border border-zinc-300 text-xs font-bold">-</button>
              <span class="text-xs font-bold">${item.qty}</span>
              <button type="button" data-qty-inc="${item.id}" class="h-6 w-6 rounded border border-zinc-300 text-xs font-bold">+</button>
            </div>
          </li>
        `
      )
      .join("");
  }

  // Category filter
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.className = active
          ? "merch-pill rounded bg-red-600 px-3.5 py-1.5 text-xs font-extrabold text-white"
          : "merch-pill rounded border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-bold text-zinc-800 hover:border-red-600";
      });

      sections.forEach((sec) => {
        const show = selected === "all" || sec.dataset.category === selected;
        sec.classList.toggle("hidden", !show);
      });
    });
  });

  // Add to bucket
  addButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const { id, name, price } = btn.dataset;
      const numericPrice = Number(price) || 0;
      const existing = bucket.find((item) => item.id === id);

      if (existing) {
        existing.qty += 1;
      } else {
        bucket.push({ id, name, price: numericPrice, qty: 1 });
      }

      saveBucket();
      renderBucket();
    });
  });

  // Quantity controls
  itemsList?.addEventListener("click", (e) => {
    const incId = e.target.closest("[data-qty-inc]")?.dataset.qtyInc;
    const decId = e.target.closest("[data-qty-dec]")?.dataset.qtyDec;
    const targetId = incId || decId;
    if (!targetId) return;

    const idx = bucket.findIndex((item) => item.id === targetId);
    if (idx === -1) return;

    if (incId) {
      bucket[idx].qty += 1;
    } else {
      bucket[idx].qty -= 1;
      if (bucket[idx].qty <= 0) bucket.splice(idx, 1);
    }

    saveBucket();
    renderBucket();
  });

  // Favorite toggle
  favButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isFav = btn.textContent === "♥";
      btn.textContent = isFav ? "♡" : "♥";
    });
  });

  renderBucket();
});