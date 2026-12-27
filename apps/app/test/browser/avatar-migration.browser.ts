import type { Page, Response } from "@playwright/test"
import { expect, test as it } from "@playwright/test"

import type { StudentProfileResponse } from "#/api/types/StudentProfileResponse"

import { mockResponse, trackRequests, waitResponse } from "../playwright/utils"

const STUDENT = {
  id: 8,
  user_id: 108,
  role: "student",
  name: "Богдан Лисенко",
  course_names: ["Python Start"],
  group_ids: [2],
  balance: 4.5,
} satisfies StudentProfileResponse

const AVATAR_PATH = `/api/student/${STUDENT.id}/avatar`
const AVAILABLE_AVATARS = [
  "skull",
  "alien-monster",
  "devil",
  "robot",
  "cold",
  "dreamy",
  "frog",
  "star-struck",
  "cat",
]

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

const expectProfileAvatar = async (page: Page, avatar: string) => {
  const image = page.getByRole("article").filter({ hasText: STUDENT.name }).locator("img")
  await expect(image).toHaveAttribute("src", new RegExp(`^/images/avatar/${avatar}/[^/]+\\.webp$`))
  await expect(image).toBeVisible()
}

const expectMigration = async (page: Page, response: Response) => {
  const body = response.request().postDataJSON()
  expect(AVAILABLE_AVATARS).toContain(body.new_avatar)
  expect(body).toEqual({ new_avatar: body.new_avatar })
  await expectProfileAvatar(page, body.new_avatar)
  return { avatar: body.new_avatar }
}

for (const avatar of ["retired-avatar", null]) {
  it(`Should replace an ${avatar ? "obsolete" : "unset"} avatar once and keep it after reload`, async ({
    page,
  }) => {
    const profile = await mockProfile(page, avatar)
    const [response] = await Promise.all([
      waitResponse(page, { path: AVATAR_PATH, method: "PATCH", status: 200 }),
      page.goto("/profile"),
    ])
    const migration = await expectMigration(page, response)
    expect(profile.updates).toHaveLength(1)

    await page.reload()
    await expectProfileAvatar(page, migration.avatar)
    expect(profile.updates).toHaveLength(1)
  })
}

it("Should keep an available avatar even when the session still lists an obsolete one", async ({
  page,
}) => {
  const profile = await mockProfile(page, "robot")
  await mockResponse(page, { path: "/api/auth/me", body: { ...STUDENT, avatar: "retired-avatar" } })

  await page.goto("/profile")
  await expectProfileAvatar(page, "robot")
  expect(profile.updates).toHaveLength(0)
})

it("Should leave another student's missing avatar untouched when viewing their profile", async ({
  page,
}) => {
  const profile = await mockProfile(page, "cat")
  const otherStudent = { ...STUDENT, id: 9, user_id: 109, name: "Олена Коваль", avatar: null }
  await mockResponse(page, { path: "/api/student/9", body: otherStudent })
  await mockResponse(page, { path: "/api/student/9/earned-achievements", body: [] })

  await page.goto("/profile/9")
  await expect(page.getByText(otherStudent.name)).toBeVisible()
  await expect(page.getByText("Поки що немає отриманих досягнень.")).toBeVisible()
  expect(profile.updates).toHaveLength(0)
})

it("Should keep the profile usable after a failed migration and retry on the next visit", async ({
  page,
}) => {
  const profile = await mockProfile(page, null)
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
  await expectMigration(page, response)
  expect(profile.updates).toHaveLength(2)
})
