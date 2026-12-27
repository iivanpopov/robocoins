import { expect, test } from "@playwright/test"

import { mockResponse } from "../playwright/utils"

const TEACHER_PROFILE = {
  id: 1,
  user_id: 1,
  role: "teacher",
  name: "Test Teacher",
}

const STUDENT_PROFILE = {
  id: 8,
  user_id: 108,
  role: "student",
  name: "Богдан Лисенко",
  course_names: ["Python Start"],
  group_ids: [2],
  avatar: null,
  avatar_ring: null,
  balance: 4.5,
  current_goal: null,
}

const GROUP_RESPONSE = {
  id: 2,
  name: "MON 16:00",
  course_id: 10,
  students_count: 1,
  teacher_ids: [1],
  students: [STUDENT_PROFILE],
}

const TEACHER_GROUPS = [
  {
    id: 2,
    name: "MON 16:00",
    course_id: 10,
    course_name: "Python Start",
    students_count: 1,
  },
]

const COURSES_RESPONSE = [
  {
    id: 10,
    name: "Python Start",
    category: "web",
    groups: [],
    groups_count: 1,
  },
]

test("Should navigate from group split card to student profile with custom reason history and step back from edit to view", async ({
  page,
}) => {
  await mockResponse(page, { path: "/api/auth/me", body: TEACHER_PROFILE })
  await mockResponse(page, { path: "/api/teacher/groups", body: TEACHER_GROUPS })
  await mockResponse(page, { path: "/api/course", body: COURSES_RESPONSE })
  await mockResponse(page, { path: "/api/group/id/2", body: GROUP_RESPONSE })
  await mockResponse(page, {
    path: "/api/ext/balance/balanceChangeReasons",
    body: { reasons: [{ reason: "theory", type: "reward" }] },
  })
  await mockResponse(page, { path: "/api/student/8", body: STUDENT_PROFILE })
  await mockResponse(page, {
    path: /\/api\/student\/8\/transactions/,
    body: {
      transactions: [
        {
          id: 501,
          student_id: 8,
          operation: "deposit",
          amount: 1.5,
          reason: ["Власна причина уроку"],
          created_at: new Date().toISOString(),
        },
      ],
    },
  })
  await mockResponse(page, { path: "/api/student/8/achievements", body: [] })
  await mockResponse(page, { path: "/api/student/8/credentials", body: { password: "secret" } })

  await page.goto("/group/2")
  await expect(page.getByText("Богдан Лисенко")).toBeVisible()

  await page.getByRole("button", { name: "Змінити баланс" }).click()
  const awardDialog = page.getByRole("dialog")
  await expect(awardDialog.getByText("Богдан Лисенко")).toBeVisible()
  await expect(page).toHaveURL("/group/2")
  await page.keyboard.press("Escape")
  await expect(awardDialog).toBeHidden()

  await page.getByRole("link", { name: /Богдан Лисенко/ }).click()
  await expect(page).toHaveURL("/student/8?fromGroupId=2")
  await expect(page.getByText("Власна причина уроку")).toBeVisible()
  await expect(page.getByRole("button", { name: "Змінити баланс" })).toHaveCount(0)

  await page.getByRole("button", { name: "Редагувати учня" }).click()
  await expect(page).toHaveURL("/student/8/edit?fromGroupId=2")
  await expect(page.getByRole("button", { name: "Аватар", exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Назад" }).click()
  await expect(page).toHaveURL("/student/8?fromGroupId=2")
  await expect(page.getByRole("button", { name: "Редагувати учня" })).toBeVisible()

  await page.getByRole("button", { name: "Назад" }).click()
  await expect(page).toHaveURL("/group/2")
})
