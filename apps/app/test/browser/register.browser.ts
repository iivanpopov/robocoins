import type { Page } from "@playwright/test"
import { expect, test } from "@playwright/test"

import { mockResponse, waitRequest, waitResponse } from "../playwright/utils"

const FIRST_NAME_LABEL = "Ім’я"
const LAST_NAME_LABEL = "Прізвище"
const NEXT_BUTTON_NAME = "Далі"
const FINISH_BUTTON_NAME = "Завершити"
const PROFILE_BUTTON_NAME = "Перейти в профіль"
const BACK_LINK_NAME = "Назад"
const LOGIN_LINK_NAME = "Увійти"
const SHOW_PASSWORD_LABEL = "Показати пароль"
const HIDE_PASSWORD_LABEL = "Приховати пароль"
const PASSWORD_LABEL = "Твій пароль"

const STEP_NAME_TITLE = "Як тебе звати?"
const STEP_CATEGORY_TITLE = "Обери напрямки"
const STEP_COURSE_TITLE = "Обери свій курс"
const STEP_AVATAR_TITLE = "Обери аватар"
const STEP_VIEW_TITLE = "Правильно?"
const SUCCESS_TITLE = "Твій акаунт готовий!"
const MEME_TITLE = "Смішно, але потрібне справжнє ім’я"
const MEME_ACTION = "Ввести справжнє ім’я"

const CATEGORY_WEB = "Веброзробка"
const CATEGORY_PYTHON = "Програмування на Python"
const CATEGORY_EMBEDDED = "Робототехніка"

const COURSE_WEB_NAME = "Frontend Start"
const COURSE_PYTHON_NAME = "Python Basics"

const GROUP_MONDAY_LABEL = "Понеділок"
const GROUP_MONDAY_SCHEDULE = "Понеділок, 16:00 – 17:50"
const GROUP_WEDNESDAY_LABEL = "Середа"
const GROUP_WEDNESDAY_SCHEDULE = "Середа, 18:00 – 19:50"

const ERROR_FIRST_NAME_REQUIRED = "Вкажи ім’я."
const ERROR_LAST_NAME_REQUIRED = "Вкажи прізвище."
const ERROR_CATEGORY_REQUIRED = "Обери хоча б один напрямок."
const ERROR_COURSE_REQUIRED = "Обери свій курс."
const ERROR_GROUP_REQUIRED = "Обери день і час своїх занять."
const ERROR_REGISTRATION_FAILED = "Сталася неочікувана помилка"
const ERROR_PROFILE_ENTRY_FAILED = "Не вдалося увійти. Спробуй ще раз."

const ACCESS_CODE = "REG-SECRET-123"

const COURSES_FIXTURE = [
  {
    id: 1,
    name: COURSE_WEB_NAME,
    category: "web",
    groups: [
      { id: 101, name: "ПН 16:00" },
      { id: 102, name: "ВТ 18:00" },
    ],
    groups_count: 2,
  },
  {
    id: 2,
    name: COURSE_PYTHON_NAME,
    category: "python",
    groups: [{ id: 201, name: "СР 18:00" }],
    groups_count: 1,
  },
  {
    id: 3,
    name: "Arduino Empty",
    category: "embedded",
    groups: [],
    groups_count: 0,
  },
]

const createStudentResponse = (groupIds: number[], avatar = "robot") => ({
  status: "success",
  code: 200,
  id: 42,
  user_id: 42,
  role: "student",
  name: "Іван Петренко",
  course_names: [COURSE_WEB_NAME],
  group_ids: groupIds,
  avatar,
  avatar_ring: "none",
  balance: 0,
  hash_access_key: "hash-42",
  access_code: ACCESS_CODE,
})

const createStudentSessionProfile = () => ({
  id: 42,
  user_id: 42,
  role: "student",
  first_name: "Іван",
  last_name: "Петренко",
  name: "Іван Петренко",
  balance: 0,
  streak: 0,
  avatar_id: 1,
  group_ids: [101],
})

const mockUnauthenticatedSession = (page: Page) =>
  mockResponse(page, {
    path: "/api/auth/me",
    status: 401,
    body: { detail: "Unauthorized" },
  })

const mockCourses = (page: Page) =>
  mockResponse(page, {
    path: "/api/course",
    status: 200,
    body: COURSES_FIXTURE,
  })

const submitNameStep = async (page: Page, firstName: string, lastName: string) => {
  await page.getByLabel(FIRST_NAME_LABEL).fill(firstName)
  await page.getByLabel(LAST_NAME_LABEL).fill(lastName)
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
}

const selectCourseAndGroup = async (page: Page, courseName: string, weekdayLabel: string) => {
  await page.getByRole("button", { name: new RegExp(courseName) }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: new RegExp(weekdayLabel) }).click()
  await dialog.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(dialog).toBeHidden()
}

test("Should complete single-category registration, toggle access code visibility, and enter profile", async ({
  page,
}) => {
  let isAuthenticated = false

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
      body: JSON.stringify(createStudentSessionProfile()),
    })
  })

  await mockCourses(page)
  await mockResponse(page, {
    path: "/api/student/register",
    status: 200,
    body: createStudentResponse([101], "robot"),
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
          id: 42,
          user_id: 42,
          name: "Іван Петренко",
          role: "student",
        },
      }),
    })
  })

  await page.goto("/register")

  await submitNameStep(page, "Іван", "Петренко")
  await expect(page.getByRole("heading", { name: STEP_CATEGORY_TITLE })).toBeVisible()

  await expect(page.getByRole("button", { name: new RegExp(CATEGORY_EMBEDDED) })).toHaveCount(0)
  await page.getByRole("button", { name: new RegExp(CATEGORY_WEB) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_COURSE_TITLE })).toBeVisible()

  await selectCourseAndGroup(page, COURSE_WEB_NAME, GROUP_MONDAY_LABEL)
  await expect(page.getByRole("heading", { name: STEP_AVATAR_TITLE })).toBeVisible()

  const robotRadio = page.getByRole("radio", { name: "robot" })
  await page.locator("label", { has: robotRadio }).click()
  await expect(robotRadio).toBeChecked()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()

  await expect(page.getByText("Іван Петренко")).toBeVisible()
  await expect(page.getByText(COURSE_WEB_NAME)).toBeVisible()
  await expect(page.getByText(GROUP_MONDAY_SCHEDULE)).toBeVisible()

  await Promise.all([
    waitRequest(page, {
      path: "/api/student/register",
      method: "POST",
      body: {
        name: "Іван Петренко",
        avatar: "robot",
        group_ids: [101],
      },
    }),
    waitResponse(page, { path: "/api/student/register", method: "POST", status: 200 }),
    page.getByRole("button", { name: FINISH_BUTTON_NAME }).click(),
  ])

  await expect(page.getByRole("heading", { name: SUCCESS_TITLE })).toBeVisible()

  const accessCodeInput = page.getByLabel(PASSWORD_LABEL)
  await expect(accessCodeInput).toHaveValue(ACCESS_CODE)
  await expect(accessCodeInput).toHaveAttribute("type", "password")

  await page.getByRole("button", { name: SHOW_PASSWORD_LABEL }).click()
  await expect(accessCodeInput).toHaveAttribute("type", "text")

  await page.getByRole("button", { name: HIDE_PASSWORD_LABEL }).click()
  await expect(accessCodeInput).toHaveAttribute("type", "password")

  await Promise.all([
    waitRequest(page, {
      path: "/api/auth/login",
      method: "POST",
      body: { code: ACCESS_CODE },
    }),
    waitResponse(page, { path: "/api/auth/login", method: "POST", status: 200 }),
    page.getByRole("button", { name: PROFILE_BUTTON_NAME }).click(),
  ])

  await expect(page).toHaveURL("/")
})

test("Should complete multi-category registration across two course steps", async ({ page }) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)
  await mockResponse(page, {
    path: "/api/student/register",
    status: 200,
    body: createStudentResponse([101, 201], "cold"),
  })

  await page.goto("/register")

  await submitNameStep(page, "Іван", "Петренко")
  await expect(page.getByRole("heading", { name: STEP_CATEGORY_TITLE })).toBeVisible()

  await page.getByRole("button", { name: new RegExp(CATEGORY_WEB) }).click()
  await page.getByRole("button", { name: new RegExp(CATEGORY_PYTHON) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByText("Напрямок 1 із 2")).toBeVisible()
  await expect(page.getByText(CATEGORY_WEB)).toBeVisible()
  await selectCourseAndGroup(page, COURSE_WEB_NAME, GROUP_MONDAY_LABEL)

  await expect(page.getByText("Напрямок 2 із 2")).toBeVisible()
  await expect(page.getByText(CATEGORY_PYTHON)).toBeVisible()
  await selectCourseAndGroup(page, COURSE_PYTHON_NAME, GROUP_WEDNESDAY_LABEL)

  await expect(page.getByRole("heading", { name: STEP_AVATAR_TITLE })).toBeVisible()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()
  await expect(page.getByText(COURSE_WEB_NAME)).toBeVisible()
  await expect(page.getByText(GROUP_MONDAY_SCHEDULE)).toBeVisible()
  await expect(page.getByText(COURSE_PYTHON_NAME)).toBeVisible()
  await expect(page.getByText(GROUP_WEDNESDAY_SCHEDULE)).toBeVisible()

  await Promise.all([
    waitRequest(page, {
      path: "/api/student/register",
      method: "POST",
      body: {
        name: "Іван Петренко",
        group_ids: [101, 201],
      },
    }),
    waitResponse(page, { path: "/api/student/register", method: "POST", status: 200 }),
    page.getByRole("button", { name: FINISH_BUTTON_NAME }).click(),
  ])

  await expect(page.getByRole("heading", { name: SUCCESS_TITLE })).toBeVisible()
})

test("Should validate empty inputs and selections across name, category, course, and group steps", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)

  await page.goto("/register")

  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByText(ERROR_FIRST_NAME_REQUIRED)).toBeVisible()
  await expect(page.getByText(ERROR_LAST_NAME_REQUIRED)).toBeVisible()

  await submitNameStep(page, "   ", "   ")
  await expect(page.getByRole("heading", { name: STEP_NAME_TITLE })).toBeVisible()
  await expect(page.getByText(ERROR_FIRST_NAME_REQUIRED)).toBeVisible()
  await expect(page.getByText(ERROR_LAST_NAME_REQUIRED)).toBeVisible()

  await submitNameStep(page, "Іван", "Петренко")
  await expect(page.getByRole("heading", { name: STEP_CATEGORY_TITLE })).toBeVisible()

  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByText(ERROR_CATEGORY_REQUIRED)).toBeVisible()

  await page.getByRole("button", { name: new RegExp(CATEGORY_WEB) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_COURSE_TITLE })).toBeVisible()

  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByText(ERROR_COURSE_REQUIRED)).toBeVisible()

  await page.getByRole("button", { name: new RegExp(COURSE_WEB_NAME) }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()

  await dialog.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(dialog.getByText(ERROR_GROUP_REQUIRED)).toBeVisible()

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()

  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(dialog).toBeVisible()
})

test("Should redirect to report or real-name page when blocked words are submitted", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)

  await page.goto("/register")

  await submitNameStep(page, "хуй", "Петренко")
  await expect(page).toHaveURL("/report")

  await page.goto("/register")
  await expect(page.getByLabel(FIRST_NAME_LABEL)).toHaveValue("")
  await expect(page.getByLabel(LAST_NAME_LABEL)).toHaveValue("Петренко")

  await submitNameStep(page, "Іван", "бомбардиро")
  await expect(page).toHaveURL("/real-name")
  await expect(page.getByRole("heading", { name: MEME_TITLE })).toBeVisible()

  await page.getByRole("button", { name: MEME_ACTION }).click()
  await expect(page).toHaveURL(/\/register/)
  await expect(page.getByLabel(FIRST_NAME_LABEL)).toHaveValue("Іван")
  await expect(page.getByLabel(LAST_NAME_LABEL)).toHaveValue("")
})

test("Should restore draft after reload, navigate backward, and prune removed category courses", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)

  await page.goto("/register")

  await submitNameStep(page, "Іван", "Петренко")
  await page.getByRole("button", { name: new RegExp(CATEGORY_WEB) }).click()
  await page.getByRole("button", { name: new RegExp(CATEGORY_PYTHON) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await selectCourseAndGroup(page, COURSE_WEB_NAME, GROUP_MONDAY_LABEL)
  await selectCourseAndGroup(page, COURSE_PYTHON_NAME, GROUP_WEDNESDAY_LABEL)
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()
  await page.reload()

  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()
  await expect(page.getByText("Іван Петренко")).toBeVisible()
  await expect(page.getByText(COURSE_WEB_NAME)).toBeVisible()
  await expect(page.getByText(COURSE_PYTHON_NAME)).toBeVisible()

  await page.getByRole("link", { name: BACK_LINK_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_AVATAR_TITLE })).toBeVisible()

  await page.getByRole("link", { name: BACK_LINK_NAME }).click()
  await expect(page.getByText("Напрямок 2 із 2")).toBeVisible()
  await expect(page.getByText(CATEGORY_PYTHON)).toBeVisible()

  await page.getByRole("link", { name: BACK_LINK_NAME }).click()
  await expect(page.getByText("Напрямок 1 із 2")).toBeVisible()
  await expect(page.getByText(CATEGORY_WEB)).toBeVisible()

  await page.getByRole("link", { name: BACK_LINK_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_CATEGORY_TITLE })).toBeVisible()

  await page.getByRole("button", { name: new RegExp(CATEGORY_PYTHON) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByRole("heading", { name: STEP_COURSE_TITLE })).toBeVisible()
  await expect(page.getByText("Напрямок 1 із 2")).toHaveCount(0)
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByRole("heading", { name: STEP_AVATAR_TITLE })).toBeVisible()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()

  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()
  await expect(page.getByText(COURSE_WEB_NAME)).toBeVisible()
  await expect(page.getByText(COURSE_PYTHON_NAME)).toHaveCount(0)
})

test("Should show error toasts and preserve state when registration or post-register login fails", async ({
  page,
}) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)

  let shouldFailRegister = true
  await page.route("**/api/student/register", async (route) => {
    if (shouldFailRegister) {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Registration failed" }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(createStudentResponse([101], "cold")),
    })
  })

  await mockResponse(page, {
    path: "/api/auth/login",
    status: 500,
    body: { detail: "Login failed" },
  })

  await page.goto("/register")

  await submitNameStep(page, "Іван", "Петренко")
  await page.getByRole("button", { name: new RegExp(CATEGORY_WEB) }).click()
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await selectCourseAndGroup(page, COURSE_WEB_NAME, GROUP_MONDAY_LABEL)
  await page.getByRole("button", { name: NEXT_BUTTON_NAME }).click()
  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()

  await Promise.all([
    waitResponse(page, { path: "/api/student/register", method: "POST", status: 500 }),
    page.getByRole("button", { name: FINISH_BUTTON_NAME }).click(),
  ])

  await expect(page.getByText(ERROR_REGISTRATION_FAILED)).toBeVisible()
  await expect(page.getByRole("heading", { name: STEP_VIEW_TITLE })).toBeVisible()
  await expect(page.getByText("Іван Петренко")).toBeVisible()
  await expect(page.getByText(COURSE_WEB_NAME)).toBeVisible()

  shouldFailRegister = false

  await Promise.all([
    waitResponse(page, { path: "/api/student/register", method: "POST", status: 200 }),
    page.getByRole("button", { name: FINISH_BUTTON_NAME }).click(),
  ])

  await expect(page.getByRole("heading", { name: SUCCESS_TITLE })).toBeVisible()
  await expect(page.getByLabel(PASSWORD_LABEL)).toHaveValue(ACCESS_CODE)

  await Promise.all([
    waitResponse(page, { path: "/api/auth/login", method: "POST", status: 500 }),
    page.getByRole("button", { name: PROFILE_BUTTON_NAME }).click(),
  ])

  await expect(page.getByText(ERROR_PROFILE_ENTRY_FAILED)).toBeVisible()
  await expect(page.getByRole("heading", { name: SUCCESS_TITLE })).toBeVisible()
  await expect(page.getByLabel(PASSWORD_LABEL)).toHaveValue(ACCESS_CODE)
})

test("Should navigate to login page from register footer link", async ({ page }) => {
  await mockUnauthenticatedSession(page)
  await mockCourses(page)

  await page.goto("/register")
  await page.getByRole("link", { name: LOGIN_LINK_NAME }).click()

  await expect(page).toHaveURL("/login")
})
