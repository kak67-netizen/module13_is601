const form = document.querySelector("#login-form");
const message = document.querySelector("#login-message");
const button = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    button.disabled = true;

    try {
        const loginResponse = await fetch(form.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });

        if (!loginResponse.ok) {
            message.textContent = loginResponse.status === 401
                ? "Invalid email or password."
                : "Could not sign in. Try again.";
            return;
        }

        const { access_token } = await loginResponse.json();
        const profileResponse = await fetch("/me", {
            headers: { Authorization: `Bearer ${access_token}` },
        });

        if (!profileResponse.ok) {
            message.textContent = "Could not verify your sign-in. Try again.";
            return;
        }

        const { username } = await profileResponse.json();
        sessionStorage.setItem("access_token", access_token);
        form.reset();
        message.textContent = `Signed in successfully. Welcome, ${username}!`;
    } catch {
        message.textContent = "Could not complete sign-in. Try again.";
    } finally {
        button.disabled = false;
    }
});