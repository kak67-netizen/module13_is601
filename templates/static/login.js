const form = document.querySelector("#login-form");
const message = document.querySelector("#login-message");
const button = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    message.textContent = "";

    try {
        sessionStorage.removeItem("access_token");

        const response = await fetch(form.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });

        if (!response.ok) {
            message.textContent = response.status === 401
                ? "Invalid email or password."
                : "Could not sign in. Check your details and try again.";
            return;
        }

        const { access_token } = await response.json();
        const profile = await fetch("/me", {
            headers: { Authorization: `Bearer ${access_token}` },
        });

        if (!profile.ok) {
            message.textContent = "Could not verify your sign-in. Try again.";
            return;
        }

        const user = await profile.json();
        sessionStorage.setItem("access_token", access_token);
        form.reset();
        message.textContent = `Signed in successfully. Welcome, ${user.username}!`;
    } catch {
        message.textContent = "Could not complete sign-in. Try again.";
    } finally {
        button.disabled = false;
    }
});