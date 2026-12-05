
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const registrationNo = document
        .getElementById("registrationNo").value.trim();

    const password = document
        .getElementById("password").value;

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/login",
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

        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        alert("Login successful!");

        window.location.href = "../index.html";

    } catch (error) {
        loginMessage.textContent =
            error.message || "Unable to login.";
    }
});