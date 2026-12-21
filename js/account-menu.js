
document.addEventListener("DOMContentLoaded", () => {

    const PROFILE_KEY = "kfc_user_profile";
    const PHONE_KEY = "kfc_user_phone";
    const LOGGED_IN_KEY = "kfc_logged_in";

    const loginBtns = document.querySelectorAll("[data-open-login]");
    const wrapper = document.getElementById("accountWrapper");
    const trigger = document.getElementById("accountTriggerBtn");
    const dropdown = document.getElementById("accountDropdown");

    function getActiveUser() {
        try {
            const user = JSON.parse(localStorage.getItem(PROFILE_KEY));

            if (user && (user.name || user.email || user.phone)) {
                return user;
            }
        } catch (error) {
            console.log("Invalid user data");
        }

        const phone = localStorage.getItem(PHONE_KEY);

        if (localStorage.getItem(LOGGED_IN_KEY) === "true" && phone) {
            return {
                name: "KFC Member",
                phone: phone,
                email: phone
            };
        }

        return null;
    }

    function renderAccountHeader() {
        if (!wrapper) return;

        const user = getActiveUser();

        if (!user) {
            wrapper.classList.add("hidden");

            loginBtns.forEach(btn => {
                btn.classList.remove("hidden");
            });

            dropdown?.classList.add("hidden");
            return;
        }

        loginBtns.forEach(btn => {
            btn.classList.add("hidden");
        });

        wrapper.classList.remove("hidden");

        const shortName = document.getElementById("accountShortName");
        const userName = document.getElementById("dropdownUserName");
        const userEmail = document.getElementById("dropdownUserEmail");

        if (shortName) {
            shortName.textContent = user.name || "MY ACCOUNT";
        }

        if (userName) {
            userName.textContent = (user.name || "KFC MEMBER").toUpperCase();
        }

        if (userEmail) {
            userEmail.textContent = user.email || user.phone || "";
        }
    }

    // Open / Close Account Dropdown
    trigger?.addEventListener("click", (event) => {
        event.stopPropagation();
        dropdown?.classList.toggle("hidden");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (event) => {
        if (wrapper && !wrapper.contains(event.target)) {
            dropdown?.classList.add("hidden");
        }
    });

    // Logout
    document.getElementById("logoutBtn")?.addEventListener("click", () => {

        localStorage.removeItem(PROFILE_KEY);
        localStorage.removeItem(PHONE_KEY);
        localStorage.removeItem(LOGGED_IN_KEY);

        dropdown?.classList.add("hidden");

        renderAccountHeader();
    });

    // Called after successful login
    window.setKfcActiveAccount = (user) => {

        if (!user) return;

        localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
        localStorage.setItem(LOGGED_IN_KEY, "true");

        if (user.phone) {
            localStorage.setItem(PHONE_KEY, user.phone);
        }

        renderAccountHeader();
    };

    // Initial check
    renderAccountHeader();

});
