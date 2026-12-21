
document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // 1. LOAD LOGIN MODAL HTML
    // =====================================

    const container = document.getElementById("loginModalContainer");

    if (!container) {
        console.error("loginModalContainer not found.");
        return;
    }

    try {
        const response = await fetch("./components/login-modal.html");

        if (!response.ok) {
            throw new Error("login-modal.html could not be loaded.");
        }

        container.innerHTML = await response.text();

        // =====================================
        // 2. GET HTML ELEMENTS
        // =====================================

        const modal = document.getElementById("loginModal");
        const closeBtn = document.getElementById("closeLoginModal");

        const phoneStep = document.getElementById("phoneStep");
        const sendingStep = document.getElementById("sendingStep");
        const otpStep = document.getElementById("otpStep");
        const successStep = document.getElementById("successStep");

        const phoneInput = document.getElementById("loginPhone");
        const phoneError = document.getElementById("phoneError");
        const getOtpBtn = document.getElementById("getOtpBtn");

        const sendingPhone = document.getElementById("sendingPhone");
        const displayPhone = document.getElementById("displayPhone");

        const otpInputs = [...document.querySelectorAll(".otp-input")];
        const otpError = document.getElementById("otpError");
        const verifyBtn = document.getElementById("verifyOtpBtn");

        const timerText = document.getElementById("otpTimer");
        const resendBtn = document.getElementById("resendOtpBtn");
        const changeNumberBtn = document.getElementById("changeNumberBtn");
        const successCloseBtn = document.getElementById("successCloseBtn");

        if (
            !modal || !closeBtn || !phoneStep || !sendingStep ||
            !otpStep || !successStep || !phoneInput || !getOtpBtn ||
            !verifyBtn || otpInputs.length !== 4
        ) {
            throw new Error("Required modal HTML elements are missing.");
        }

        // =====================================
        // 3. VARIABLES
        // =====================================

        let phoneNumber = "";
        let timerInterval = null;
        let sendingTimeout = null;
        let successTimeout = null;
        let remainingTime = 106;

        // =====================================
        // 4. SCREEN MANAGEMENT
        // =====================================

        function showScreen(screen) {

            [phoneStep, sendingStep, otpStep, successStep]
                .forEach(section => {
                    section.style.display = "none";
                });

            screen.style.display = "block";
        }

        // =====================================
        // 5. OPEN MODAL
        // =====================================

        function openModal() {

            clearTimeout(successTimeout);

            modal.classList.remove("hidden");
            modal.style.display = "flex";

            document.body.classList.add("overflow-hidden");

            showScreen(phoneStep);
            phoneInput.focus();
        }

        // =====================================
        // 6. CLOSE MODAL
        // =====================================

        function closeModal() {

            modal.style.display = "none";
            modal.classList.add("hidden");

            document.body.classList.remove("overflow-hidden");

            clearInterval(timerInterval);
            clearTimeout(sendingTimeout);
            clearTimeout(successTimeout);
        }

        // =====================================
        // 7. OPEN FROM ALL LOGIN BUTTONS
        // =====================================

        document.addEventListener("click", event => {

            const loginButton = event.target.closest("[data-open-login]");

            if (loginButton) {
                event.preventDefault();
                openModal();
            }
        });

        // =====================================
        // 8. CLOSE EVENTS
        // =====================================

        closeBtn.addEventListener("click", closeModal);

        successCloseBtn?.addEventListener("click", closeModal);

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape" && modal.style.display === "flex") {
                closeModal();
            }
        });

        // =====================================
        // 9. PHONE NUMBER VALIDATION
        // =====================================

        phoneInput.addEventListener("input", () => {

            phoneInput.value = phoneInput.value
                .replace(/\D/g, "")
                .slice(0, 10);

            const valid = /^3\d{9}$/.test(phoneInput.value);

            getOtpBtn.disabled = !valid;

            getOtpBtn.classList.toggle("bg-red-600", valid);
            getOtpBtn.classList.toggle("hover:bg-red-700", valid);
            getOtpBtn.classList.toggle("bg-zinc-300", !valid);

            phoneError.textContent =
                phoneInput.value.length > 0 && !valid
                    ? "Enter 10 digits starting with 3."
                    : "";
        });

        // =====================================
        // 10. OTP TIMER
        // =====================================

        function updateTimer() {

            const minutes = Math.floor(remainingTime / 60);
            const seconds = remainingTime % 60;

            if (timerText) {
                timerText.textContent =
                    `${minutes}:${String(seconds).padStart(2, "0")}`;
            }
        }

        function startTimer() {

            clearInterval(timerInterval);

            remainingTime = 106;

            resendBtn.disabled = true;

            updateTimer();

            timerInterval = setInterval(() => {

                remainingTime--;

                updateTimer();

                if (remainingTime <= 0) {
                    clearInterval(timerInterval);
                    resendBtn.disabled = false;
                }

            }, 1000);
        }

        // =====================================
        // 11. GET OTP
        // =====================================

        getOtpBtn.addEventListener("click", () => {

            if (!/^3\d{9}$/.test(phoneInput.value)) {
                return;
            }

            phoneNumber = phoneInput.value;

            sendingPhone.textContent = "+92 | " + phoneNumber;

            showScreen(sendingStep);

            clearTimeout(sendingTimeout);

            sendingTimeout = setTimeout(() => {

                displayPhone.textContent = "+92 " + phoneNumber;

                otpInputs.forEach(input => {
                    input.value = "";
                });

                verifyBtn.disabled = true;
                verifyBtn.classList.remove("bg-red-600");
                verifyBtn.classList.add("bg-zinc-300");

                otpError.textContent = "";

                showScreen(otpStep);

                startTimer();

                otpInputs[0].focus();

            }, 1000);
        });

        // =====================================
        // 12. OTP INPUT HANDLING
        // =====================================

        otpInputs.forEach((input, index) => {

            input.addEventListener("input", () => {

                input.value = input.value
                    .replace(/\D/g, "")
                    .slice(0, 1);

                if (input.value && index < 3) {
                    otpInputs[index + 1].focus();
                }

                checkOtp();
            });

            input.addEventListener("keydown", event => {

                if (
                    event.key === "Backspace" &&
                    !input.value &&
                    index > 0
                ) {
                    otpInputs[index - 1].focus();
                }
            });

            input.addEventListener("paste", event => {

                event.preventDefault();

                const digits = event.clipboardData
                    .getData("text")
                    .replace(/\D/g, "")
                    .slice(0, 4);

                digits.split("").forEach((digit, i) => {
                    otpInputs[i].value = digit;
                });

                checkOtp();

                const nextEmpty = otpInputs.find(input => !input.value);

                (nextEmpty || otpInputs[3]).focus();
            });
        });

        // =====================================
        // 13. CHECK OTP
        // =====================================

        function checkOtp() {

            const enteredOtp = otpInputs
                .map(input => input.value)
                .join("");

            const valid = enteredOtp.length === 4;

            verifyBtn.disabled = !valid;

            verifyBtn.classList.toggle("bg-red-600", valid);
            verifyBtn.classList.toggle("hover:bg-red-700", valid);
            verifyBtn.classList.toggle("bg-zinc-300", !valid);

            otpError.textContent = "";
        }

        // =====================================
        // 14. VERIFY OTP + ACCOUNT CONNECTION
        // =====================================

        verifyBtn.addEventListener("click", () => {

            const enteredOtp = otpInputs
                .map(input => input.value)
                .join("");

            if (enteredOtp !== "1234") {

                otpError.textContent =
                    "Incorrect OTP. Please try again.";

                return;
            }

            clearInterval(timerInterval);

            const userPhone = "+92" + phoneNumber;

            const user = {
                name: "KFC Member",
                phone: userPhone,
                email: userPhone
            };

            // Save account using account-menu.js
            if (typeof window.setKfcActiveAccount === "function") {

                window.setKfcActiveAccount(user);

            } else {

                // Fallback storage
                localStorage.setItem(
                    "kfc_user_profile",
                    JSON.stringify(user)
                );

                localStorage.setItem("kfc_user_phone", userPhone);
                localStorage.setItem("kfc_logged_in", "true");
            }

            showScreen(successStep);

            successTimeout = setTimeout(closeModal, 1500);
        });

        // =====================================
        // 15. CHANGE PHONE NUMBER
        // =====================================

        changeNumberBtn?.addEventListener("click", () => {

            clearInterval(timerInterval);

            showScreen(phoneStep);

            otpInputs.forEach(input => {
                input.value = "";
            });

            verifyBtn.disabled = true;

            phoneInput.focus();
        });

        // =====================================
        // 16. RESEND OTP
        // =====================================

        resendBtn?.addEventListener("click", () => {

            if (resendBtn.disabled) {
                return;
            }

            otpInputs.forEach(input => {
                input.value = "";
            });

            verifyBtn.disabled = true;
            otpError.textContent = "";

            startTimer();

            otpInputs[0].focus();
        });

        console.log("KFC Login Modal Loaded Successfully!");

    } catch (error) {

        console.error("Login modal error:", error);
    }

});
