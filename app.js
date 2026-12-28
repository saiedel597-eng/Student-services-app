document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registration-form");
    const successView = document.getElementById("success-view");
    const successMessage = document.getElementById("success-message");
    const resetBtn = document.getElementById("reset-btn");

    const togglePasswordBtn = document.getElementById("toggle-password");
    const passwordInput = document.getElementById("password");
    const toggleConfirmPasswordBtn = document.getElementById("toggle-confirmPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    // Toggle Password Visibility
    togglePasswordBtn.addEventListener("click", () => {
        const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
        passwordInput.setAttribute("type", type);
        togglePasswordBtn.textContent = type === "password" ? "👁️" : "🙈";
    });

    toggleConfirmPasswordBtn.addEventListener("click", () => {
        const type = confirmPasswordInput.getAttribute("type") === "password" ? "text" : "password";
        confirmPasswordInput.setAttribute("type", type);
        toggleConfirmPasswordBtn.textContent = type === "password" ? "👁️" : "🙈";
    });

    // Form Validation & Submission
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const formData = {
            fullName: document.getElementById("fullName").value.trim(),
            studentId: document.getElementById("studentId").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            department: document.getElementById("department").value,
            academicYear: document.getElementById("academicYear").value,
            password: passwordInput.value,
            confirmPassword: confirmPasswordInput.value,
            agreeTerms: document.getElementById("agreeTerms").checked
        };

        const errors = {};

        if (!formData.fullName) {
            errors.fullName = "Full name is required.";
        }
        if (!formData.studentId) {
            errors.studentId = "Student ID is required.";
        }
        if (!formData.email) {
            errors.email = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = "Enter a valid email address.";
        }
        if (!formData.phone) {
            errors.phone = "Phone number is required.";
        }
        if (!formData.department) {
            errors.department = "Please select a department.";
        }
        if (!formData.academicYear) {
            errors.academicYear = "Please select your academic year.";
        }
        if (!formData.password) {
            errors.password = "Password is required.";
        } else if (formData.password.length < 8) {
            errors.password = "Password must be at least 8 characters.";
        }
        if (formData.confirmPassword !== formData.password) {
            errors.confirmPassword = "Passwords do not match.";
        }
        if (!formData.agreeTerms) {
            errors.agreeTerms = "You must agree to the terms and conditions.";
        }

        // Clear all previous errors
        document.querySelectorAll("[id^='error-']").forEach(el => {
            el.textContent = "";
            el.classList.add("hidden");
        });

        if (Object.keys(errors).length > 0) {
            for (const [key, msg] of Object.entries(errors)) {
                const errorEl = document.getElementById(`error-${key}`);
                if (errorEl) {
                    errorEl.textContent = msg;
                    errorEl.classList.remove("hidden");
                }
            }
        } else {
            // Success
            console.log("Student Registration Data:", formData);
            successMessage.innerHTML = `Welcome, <span class="font-semibold text-white">${formData.fullName}</span>. Your student account (${formData.studentId}) has been submitted successfully.`;
            form.classList.add("hidden");
            successView.classList.remove("hidden");
        }
    });

    resetBtn.addEventListener("click", () => {
        form.reset();
        successView.classList.add("hidden");
        form.classList.remove("hidden");
        document.querySelectorAll("[id^='error-']").forEach(el => {
            el.textContent = "";
            el.classList.add("hidden");
        });
    });
});
