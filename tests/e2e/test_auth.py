from uuid import uuid4

import pytest
from playwright.sync_api import expect, sync_playwright

BASE_URL = "http://127.0.0.1:8000"
PASSWORD = "TestPassword123!"


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        yield browser
        browser.close()


@pytest.fixture
def page(browser):
    page = browser.new_page()
    yield page
    page.close()


def fill_registration(page, password):
    username = f"e2e_{uuid4().hex[:12]}"
    email = f"{username}@example.com"
    page.goto(f"{BASE_URL}/register")
    page.get_by_label("Username").fill(username)
    page.get_by_label("Email").fill(email)
    page.get_by_label("Password", exact=True).press_sequentially(password)
    return username, email


def register_user(page):
    username, email = fill_registration(page, PASSWORD)
    with page.expect_response(
        lambda response: response.url == f"{BASE_URL}/register"
        and response.request.method == "POST"
    ) as result:
        page.get_by_role("button", name="Create account").click()
    assert result.value.status == 201
    expect(page.locator("#register-message")).to_have_text(
        "Account created. You can now sign in."
    )
    return username, email


def sign_in(page, email, password):
    page.goto(f"{BASE_URL}/login")
    page.get_by_label("Email").fill(email)
    page.get_by_label("Password", exact=True).fill(password)
    with page.expect_response(
        lambda response: response.url == f"{BASE_URL}/login"
        and response.request.method == "POST"
    ) as result:
        page.get_by_role("button", name="Sign in").click()
    return result.value


def test_registration_succeeds(page):
    register_user(page)


def test_registration_rejects_short_password(page):
    fill_registration(page, "short")
    page.get_by_role("button", name="Create account").click()
    expect(page.locator("#register-message")).to_have_text(
        "Password must be at least 8 characters."
    )


def test_login_succeeds(page):
    username, email = register_user(page)
    response = sign_in(page, email, PASSWORD)
    assert response.status == 200
    assert response.json()["access_token"]
    expect(page.locator("#login-message")).to_have_text(
        f"Signed in successfully. Welcome, {username}!"
    )


def test_login_rejects_wrong_password(page):
    _, email = register_user(page)
    response = sign_in(page, email, "WrongPassword123!")
    assert response.status == 401
    expect(page.locator("#login-message")).to_have_text("Invalid email or password.")