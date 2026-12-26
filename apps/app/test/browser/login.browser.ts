import type { Page } from "@playwright/test"
import { expect, test } from "@playwright/test"

import { localStorage, mockResponse, trackRequests, waitResponse } from "../playwright/utils"

const PASSWORD_LABEL = "Твій пароль"
const TOGGLE_PASSWORD_LABEL = "Показати пароль"
const SUBMIT_BUTTON_NAME = "Увійти"
const GOOGLE_BUTTON_NAME = "Увійти через Google"
const REGISTER_LINK_NAME = "Зареєструватися"

const ERROR_PASSWORD_LENGTH = "Введи від 1 до 128 символів."
const ERROR_INCORRECT_PASSWORD = "Неправильний пароль."
const ERROR_GOOGLE_NOT_LINKED =
  "Цей Google-акаунт не підключено. Увійди за кодом і додай Google-акаунт у налаштуваннях."
const ERROR_GOOGLE_SESSION_EXPIRED =
  "Термін дії сесії минув. Увійди за кодом і повтори підключення Google-акаунта в налаштуваннях."
const ERROR_GOOGLE_GENERIC = "Не вдалося увійти через Google. Спробуй ще раз або увійди за кодом."

const mockUnauthenticatedSession = (page: Page) =>
  mockResponse(page, {
    path: "/api/auth/me",
    status: 401,
    body: { detail: "Unauthorized" },
  })

const createSessionProfile = (role: "student" | "teacher" | "admin") => {
  if (role === "student") {
    return {
      id: 1,
      user_id: 1,
      role: "student",
      first_name: "Test",
      last_name: "Student",
      name: "Test Student",
      balance: 0,
      streak: 0,
      avatar_id: 1,
      group_ids: [],
    }
  }

  return {
    id: 1,
    user_id: 1,
    role,
    name: `Test ${role}`,
  }
}

test("Should validate password length on submit and block login request", async ({ page }) => {
  await mockUnauthenticatedSession(page)
  const loginRequests = trackRequests(page, { path: "/api/auth/login", methods: ["POST"] })

  await page.goto("/login")

  const passwordInput = page.getByLabel(PASSWORD_LABEL)
  const submitButton = page.getByRole("button", { name: SUBMIT_BUTTON_NAME, exact: true })

  await submitButton.click()

  await expect(passwordInput).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByText(ERROR_PASSWORD_LENGTH)).toBeVisible()
  expect(loginRequests).toHaveLength(0)

  await passwordInput.fill("a".repeat(129))
  await submitButton.click()

  await expect(passwordInput).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByText(ERROR_PASSWORD_LENGTH)).toBeVisible()
  expect(loginRequests).toHaveLength(0)
})

test("Should toggle password visibility on eye button click", async ({ page }) => {
  await mockUnauthenticatedSession(page)

  await page.goto("/login")

  const passwordInput = page.getByLabel(PASSWORD_LABEL)
  const toggleButton = page.getByRole("button", { name: TOGGLE_PASSWORD_LABEL })

  await passwordInput.fill("secret-code")
  await expect(passwordInput).toHaveAttribute("type", "password")

  await toggleButton.click()
  await expect(passwordInput).toHaveAttribute("type", "text")

  await toggleButton.click()
  await expect(passwordInput).toHaveAttribute("type", "password")
})

test("Should show incorrect password error and clear it when input changes", async ({ page }) => {
  await mockUnauthenticatedSession(page)
  await mockResponse(page, {
    path: "/api/auth/login",
    status: 401,
    body: { detail: "Invalid credentials" },
  })

  await page.goto("/login")

  const passwordInput = page.getByLabel(PASSWORD_LABEL)
  const submitButton = page.getByRole("button", { name: SUBMIT_BUTTON_NAME, exact: true })

  await passwordInput.fill("wrong-code")

  await Promise.all([
    waitResponse(page, { path: "/api/auth/login", method: "POST", status: 401 }),
    submitButton.click(),
  ])

  await expect(passwordInput).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByText(ERROR_INCORRECT_PASSWORD)).toBeVisible()

  await passwordInput.fill("wrong-code-2")
  await expect(page.getByText(ERROR_INCORRECT_PASSWORD)).toBeHidden()
})

test("Should disable sign-in buttons and show loader while login request is pending", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)

  let releaseLoginResponse: (() => void) | undefined
  const loginPendingGate = new Promise<void>((resolve) => {
    releaseLoginResponse = resolve
  })

  await page.route("**/api/auth/login", async (route) => {
    await loginPendingGate
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ detail: "Invalid credentials" }),
    })
  })

  await page.goto("/login")

  const passwordInput = page.getByLabel(PASSWORD_LABEL)
  const submitButton = page.getByRole("button", { name: SUBMIT_BUTTON_NAME, exact: true })
  const googleButton = page.getByRole("button", { name: GOOGLE_BUTTON_NAME })

  await passwordInput.fill("valid-code")
  await submitButton.click()

  await expect(submitButton).toBeDisabled()
  await expect(submitButton).not.toHaveText(SUBMIT_BUTTON_NAME)
  await expect(googleButton).toBeDisabled()

  releaseLoginResponse?.()

  await expect(page.getByText(ERROR_INCORRECT_PASSWORD)).toBeVisible()
  await expect(submitButton).toBeEnabled()
  await expect(submitButton).toHaveText(SUBMIT_BUTTON_NAME)
  await expect(googleButton).toBeEnabled()
})

test("Should redirect to role home path after successful login for all roles", async ({ page }) => {
  const roleCases = [
    { role: "student", expectedPath: "/" },
    { role: "teacher", expectedPath: "/group" },
    { role: "admin", expectedPath: "/admin" },
  ] as const

  for (const { role, expectedPath } of roleCases) {
    await test.step(`Role: ${role}`, async () => {
      let isAuthenticated = false

      await page.unrouteAll()
      await page.route("**/api/auth/me", async (route) => {
        if (!isAuthenticated) {
          await route.fulfill({
            status: 401,
            contentType: "application/json",
            body: JSON.stringify({ detail: "Unauthorized" }),
          })
          return
        }

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(createSessionProfile(role)),
        })
      })

      await page.route("**/api/auth/login", async (route) => {
        isAuthenticated = true
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            status: "success",
            code: 200,
            message: "ok",
            session_token: "test-token",
            user: {
              id: 1,
              user_id: 1,
              name: `Test ${role}`,
              role,
            },
          }),
        })
      })

      await page.goto("/login")
      await localStorage.setItem(page, "registerDraft", { name: "Unfinished" })
      await page.getByLabel(PASSWORD_LABEL).fill("valid-code")

      await Promise.all([
        waitResponse(page, { path: "/api/auth/login", method: "POST", status: 200 }),
        page.getByRole("button", { name: SUBMIT_BUTTON_NAME, exact: true }).click(),
      ])

      await expect(page).toHaveURL(expectedPath)
      expect(await localStorage.getItem(page, "registerDraft")).toBeUndefined()
      expect(await localStorage.getItem(page, "did_register")).toContain('"value":true')
    })
  }
})

test("Should remember a successful Google login and discard the registration draft", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await page.goto("/login")
  await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible()
  await localStorage.setItem(page, "registerDraft", { name: "Unfinished" })
  await mockResponse(page, {
    path: "/api/auth/google/callback?code=test&state=login",
    body: { status: "login" },
  })
  await mockResponse(page, { path: "/api/course", body: [] })
  await mockResponse(page, { path: "/api/teacher/groups", body: [] })
  await mockResponse(page, { path: "/api/auth/me", body: createSessionProfile("teacher") })
  await page.goto("/auth/google/callback?code=test&state=login")

  await expect(page).toHaveURL("/group")
  expect(await localStorage.getItem(page, "registerDraft")).toBeUndefined()
  expect(await localStorage.getItem(page, "did_register")).toContain('"value":true')
})

test("Should clear student progress and replace settings in history on logout", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await page.goto("/login")
  await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible()
  const registration = { value: true, expiresAt: Date.now() + 60_000 }
  await localStorage.setItem(page, "did_register", registration)
  await localStorage.setItem(page, "lastLogOn", 1)
  await localStorage.setItem(page, "robocoins-goal-progress", { balance: 10 })
  await mockResponse(
    page,
    { path: "/api/auth/me", body: createSessionProfile("teacher") },
    { times: 1 },
  )
  await mockResponse(page, { path: "/api/auth/google/status", body: { linked: false } })
  await mockResponse(page, { path: "/api/auth/logout", body: { status: "success" } })
  await page.goto("/teacher/settings")
  const historyLength = await page.evaluate(() => window.history.length)
  await page.getByRole("button", { name: "Вийти", exact: true }).click()
  await Promise.all([
    waitResponse(page, { path: "/api/auth/logout", method: "POST", status: 200 }),
    page.getByRole("alertdialog").getByRole("button", { name: "Вийти" }).click(),
  ])

  await expect(page).toHaveURL("/login")
  await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible()
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength)
  expect(await localStorage.getItem(page, "lastLogOn")).toBeUndefined()
  expect(await localStorage.getItem(page, "robocoins-goal-progress")).toBeUndefined()
  expect(await localStorage.getItem(page, "did_register")).toBe(JSON.stringify(registration))
})

test("Should reject the next protected navigation immediately after a 401", async ({ page }) => {
  await mockUnauthenticatedSession(page)
  await page.goto("/login")
  await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible()
  await localStorage.setItem(page, "did_register", { value: true, expiresAt: Date.now() + 60_000 })
  await mockResponse(
    page,
    { path: "/api/auth/me", body: createSessionProfile("teacher") },
    { times: 1 },
  )
  await mockResponse(page, {
    path: "/api/auth/google/status",
    status: 401,
    body: { detail: "Expired" },
  })
  await page.goto("/teacher/settings")
  await expect(page.getByText("Не вдалося перевірити підключення Google.")).toBeVisible()
  await page.getByRole("button", { name: "Групи" }).click()
  await expect(page).toHaveURL("/login")
  await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible()
})

test("Should display Google OAuth notices from query params and show error on Google login failure", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)

  const noticeCases = [
    { query: "not_linked", message: ERROR_GOOGLE_NOT_LINKED },
    { query: "session_expired", message: ERROR_GOOGLE_SESSION_EXPIRED },
    { query: "error", message: ERROR_GOOGLE_GENERIC },
  ] as const

  for (const { query, message } of noticeCases) {
    await test.step(`Google query: ${query}`, async () => {
      await page.goto(`/login?google=${query}`)
      await expect(page.getByText(message)).toBeVisible()
    })
  }

  await mockResponse(page, {
    path: "/api/auth/google/login",
    status: 500,
    body: { detail: "Google OAuth failed" },
  })

  await page.goto("/login?google=not_linked")
  await expect(page.getByText(ERROR_GOOGLE_NOT_LINKED)).toBeVisible()

  await Promise.all([
    waitResponse(page, { path: "/api/auth/google/login", method: "GET", status: 500 }),
    page.getByRole("button", { name: GOOGLE_BUTTON_NAME }).click(),
  ])

  await expect(page.getByText(ERROR_GOOGLE_NOT_LINKED)).toBeHidden()
  await expect(page.getByText(ERROR_GOOGLE_GENERIC)).toBeVisible()
})

test("Should navigate to register from footer link and redirect authenticated user from login", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)

  await page.goto("/login")
  await page.getByRole("link", { name: REGISTER_LINK_NAME }).click()
  await expect(page).toHaveURL(/\/register(?:\?|$)/)

  await page.unrouteAll()
  await mockResponse(page, {
    path: "/api/auth/me",
    status: 200,
    body: createSessionProfile("teacher"),
  })

  await page.goto("/login")
  await expect(page).toHaveURL("/group")
})
