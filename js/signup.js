
const signupForm = document.getElementById("signup-form");
const signupMessage = document.getElementById("signup-message");

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const registrationNo = document
        .getElementById("registrationNo").value.trim();

    const password = document.getElementById("password").value;

    const confirmPassword = document
        .getElementById("confirmPassword").value;

    // Check password length
    if (password.length < 8) {
        signupMessage.textContent =
            "Password must be at least 8 characters long.";
        return;
    }

    // Check password confirmation
    if (password !== confirmPassword) {
        signupMessage.textContent = "Passwords do not match.";
        return;
    }

    try {
        const response = await fetch(
            "https://findit-backend-9ta9.onrender.com/api/auth/signup",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    registrationNo,
                    password
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert("Account created successfully!");

        window.location.href = "login.html";

    } catch (error) {
        signupMessage.textContent =
            error.message || "Unable to create account.";
    }
});
