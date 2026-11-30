const form = document.querySelector("#register-form");
const message = document.querySelector("#register-message");
const button = form.querySelector('button[type="submit"]');

form.addEventListener("invalid", (event) => {
    message.textContent = event.target.validity.tooShort &&
        event.target.name === "password"
        ? "Password must be at least 8 characters."
        : event.target.validationMessage;
}, true);

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    button.disabled = true;

    try {
        const response = await fetch(form.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            message.textContent = typeof data.detail === "string"
                ? data.detail
                : "Could not create the account. Check your details and try again.";
            return;
        }

        form.reset();
        message.textContent = "Account created. You can now sign in.";
    } catch {
        message.textContent = "Could not connect to the server. Try again.";
    } finally {
        button.disabled = false;
    }
});