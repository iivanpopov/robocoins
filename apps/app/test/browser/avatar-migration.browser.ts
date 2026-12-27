import type { Page } from "@playwright/test"
import { expect, test as it } from "@playwright/test"

import type { StudentProfileResponse } from "#/api/types/StudentProfileResponse"

import { mockResponse, trackRequests, waitResponse } from "../playwright/utils"

const STUDENT = {
  id: 8,
  user_id: 108,
  role: "student",
  name: "Богдан Лисенко",
  course_names: [],
  group_ids: [],
  balance: 4.5,
} satisfies StudentProfileResponse

const AVATAR_PATH = `/api/student/${STUDENT.id}/avatar`

const setRandomValue = (page: Page, random: number) =>
  page.addInitScript((value) => {
    Math.random = () => value
  }, random)

const mockProfile = async (page: Page, avatar: string | null) => {
  const student = { ...STUDENT, avatar }
  await page.route("**/api/auth/me", (route) => route.fulfill({ json: student }))
  await page.route(`**/api/student/${student.id}`, (route) => route.fulfill({ json: student }))
  await mockResponse(page, {
    path: `/api/student/${student.id}/achievements`,
    body: { earned_coins: 0, achievements: [] },
  })
  await page.route(`**${AVATAR_PATH}`, (route) => {
    student.avatar = route.request().postDataJSON().new_avatar
    return route.fulfill({ json: student })
  })

  const updates = trackRequests(page, {
    path: "/api/student/:studentId/avatar",
    methods: ["PATCH"],
  })
  return { updates }
}

const expectProfileAvatar = async (page: Page, imagePath: string, name = STUDENT.name) => {
  const identity = page.getByRole("article").filter({ hasText: name })
  await expect(identity.getByText(name)).toBeVisible()
  const image = identity.locator("img")
  await expect(image).toHaveAttribute("src", `/images/avatar/${imagePath}.webp`)
  await expect(image).toBeVisible()
}

for (const scenario of [
  { avatar: "retired-avatar", random: 0.4, expected: "robot", image: "robot/grin" },
  { avatar: null, random: 0.95, expected: "cat", image: "cat/smile" },
]) {
  it(`Should replace an ${scenario.avatar ? "obsolete" : "unset"} avatar once and keep it after reload`, async ({
    page,
  }) => {
    const profile = await mockProfile(page, scenario.avatar)
    await setRandomValue(page, scenario.random)
    const [response] = await Promise.all([
      waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 200 }),
      page.goto("/profile"),
    ])
    expect(response.request().postDataJSON()).toEqual({ new_avatar: scenario.expected })
    await expectProfileAvatar(page, scenario.image)
    expect(profile.updates).toHaveLength(1)

    await page.reload()
    await expectProfileAvatar(page, scenario.image)
    expect(profile.updates).toHaveLength(1)
  })
}

it("Should keep an available avatar even when the session still lists an obsolete one", async ({
  page,
}) => {
  const profile = await mockProfile(page, "robot")
  await mockResponse(page, { path: "/api/auth/me", body: { ...STUDENT, avatar: "retired-avatar" } })

  await page.goto("/profile")
  await expectProfileAvatar(page, "robot/grin")
  expect(profile.updates).toHaveLength(0)
})

const mockOtherStudent = async (page: Page) => {
  const otherStudent = { ...STUDENT, id: 9, user_id: 109, name: "Олена Коваль", avatar: null }
  await mockResponse(page, { path: "/api/student/9", body: otherStudent })
  await mockResponse(page, { path: "/api/student/9/earned-achievements", body: [] })
  return otherStudent
}

it("Should leave another student's missing avatar untouched when viewing their profile", async ({
  page,
}) => {
  const profile = await mockProfile(page, "cat")
  const otherStudent = await mockOtherStudent(page)

  await page.goto("/profile/9")
  await expectProfileAvatar(page, "skull/neutral", otherStudent.name)
  expect(profile.updates).toHaveLength(0)
})

it("Should migrate only the signed-in student while viewing another missing avatar", async ({
  page,
}) => {
  const profile = await mockProfile(page, null)
  const otherStudent = await mockOtherStudent(page)
  const reads = trackRequests(page, { path: "/api/student/8", methods: ["GET"] })

  await Promise.all([
    waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 200 }),
    page.goto("/profile/9"),
  ])
  await expectProfileAvatar(page, "skull/neutral", otherStudent.name)
  expect(profile.updates).toHaveLength(1)
  expect(reads).toHaveLength(0)
})

it("Should keep the profile usable after a failed migration and retry after reload", async ({
  page,
}) => {
  const profile = await mockProfile(page, null)
  await setRandomValue(page, 0.4)
  await mockResponse(
    page,
    { path: AVATAR_PATH, status: 500, body: { detail: "Error" } },
    { times: 1 },
  )

  await Promise.all([
    waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 500 }),
    page.goto("/profile"),
  ])
  await page.getByRole("button", { name: "Редагувати профіль" }).tap()
  await expect(page.getByRole("button", { name: "Аватар", exact: true })).toBeVisible()
  expect(profile.updates).toHaveLength(1)

  const [response] = await Promise.all([
    waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 200 }),
    page.reload(),
  ])
  expect(response.request().postDataJSON()).toEqual({ new_avatar: "robot" })
  await expectProfileAvatar(page, "robot/grin")
  expect(profile.updates).toHaveLength(2)
})

it("Should retry a failed migration when the student signs out and signs back in", async ({
  page,
}) => {
  const profile = await mockProfile(page, null)
  await setRandomValue(page, 0.95)
  await mockResponse(
    page,
    { path: AVATAR_PATH, status: 500, body: { detail: "Error" } },
    { times: 1 },
  )
  await mockResponse(page, { path: "/api/auth/google/status", body: { linked: false } })
  await mockResponse(page, {
    path: "/api/auth/me/credentials",
    body: { user_id: STUDENT.user_id, name: STUDENT.name, access_code: "test-code" },
  })
  let isSignedIn = true
  await page.route("**/api/auth/me", (route) => {
    if (isSignedIn) return route.fallback()
    return route.fulfill({ status: 401, json: { detail: "Unauthorized" } })
  })
  await page.route("**/api/auth/logout", (route) => {
    isSignedIn = false
    return route.fulfill({ json: { message: "ok" } })
  })
  await page.route("**/api/auth/login", (route) => {
    isSignedIn = true
    return route.fulfill({ json: { user: STUDENT, session_token: "test-token" } })
  })
  await mockResponse(page, { path: "/api/student/8/transactions?*", body: { transactions: [] } })
  await mockResponse(page, { path: "/api/student/8/streak", body: { days: 0 } })
  await mockResponse(page, {
    path: "/api/daily/8/daily-task",
    status: 404,
    body: { detail: "No task" },
  })
  await mockResponse(page, {
    path: "/api/student/8/reward-progress",
    body: {
      balance: STUDENT.balance,
      current_goal: null,
      coins_remaining: null,
      progress_percent: null,
    },
  })
  await mockResponse(page, {
    path: "/api/student/leaderboard/balance?*",
    body: { entries: [], total: 0, limit: 3, offset: 0 },
  })
  await mockResponse(page, {
    path: "/api/student/leaderboard/balance/8",
    body: { student_id: STUDENT.id, name: STUDENT.name, rank: 0, balance: STUDENT.balance },
  })

  await Promise.all([
    waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 500 }),
    page.goto("/settings"),
  ])
  await page.getByRole("button", { name: "Вийти" }).tap()
  await Promise.all([
    waitResponse(page, { path: "/api/auth/logout", method: "POST", status: 200 }),
    page.getByRole("alertdialog").getByRole("button", { name: "Вийти" }).tap(),
  ])
  await expect(page).toHaveURL("/login")
  await page.getByLabel("Твій пароль").fill("test-code")
  expect(profile.updates).toHaveLength(1)

  const [response] = await Promise.all([
    waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 200 }),
    waitResponse(page, { path: "/api/auth/login", method: "POST", status: 200 }),
    page.getByRole("button", { name: "Увійти", exact: true }).tap(),
  ])
  expect(response.request().postDataJSON()).toEqual({ new_avatar: "cat" })
  await expect(page.getByRole("button", { name: "Профіль" }).locator("img")).toHaveAttribute(
    "src",
    "/images/avatar/cat/smile.webp",
  )
  expect(profile.updates).toHaveLength(2)
})
