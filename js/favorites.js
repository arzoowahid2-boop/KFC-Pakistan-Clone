
document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "kfcFavorites";

    function getFavorites() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveFavorites(favorites) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }

    function updateStars() {
        const favorites = getFavorites();

        document.querySelectorAll("[data-favorite-id]").forEach(button => {
            const id = button.dataset.favoriteId;
            const icon = button.querySelector("i");
            const active = favorites.includes(id);

            button.classList.toggle("text-yellow-500", active);
            button.classList.toggle("text-gray-700", !active);
            button.setAttribute("aria-pressed", String(active));

            if (icon) {
                icon.classList.toggle("fa-solid", active);
                icon.classList.toggle("fa-regular", !active);
            }
        });
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-favorite-id]");
        if (!button) return;

        const id = button.dataset.favoriteId;
        if (!id) return;

        let favorites = getFavorites();

        if (favorites.includes(id)) {
            favorites = favorites.filter(item => item !== id);
        } else {
            favorites.push(id);
        }

        saveFavorites(favorites);
        updateStars();
    });

    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            updateStars();
        }
    });

    updateStars();
});
