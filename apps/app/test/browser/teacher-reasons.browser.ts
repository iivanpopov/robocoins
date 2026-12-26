import type { Page } from "@playwright/test"
import { expect, test } from "@playwright/test"

import { mockResponse, waitRequest, waitResponse } from "../playwright/utils"

const TEACHER_PROFILE = {
  id: 1,
  user_id: 1,
  role: "teacher",
  name: "Test Teacher",
}

const STANDARD_REASONS_RESPONSE = {
  reasons: [
    { reason: "theory", type: "reward" },
    { reason: "practice_completed", type: "reward" },
    { reason: "additional_task_completed", type: "reward" },
    { reason: "discipline_breakdown", type: "punish" },
    { reason: "middle_level_violation", type: "punish" },
    { reason: "serious_violation", type: "punish" },
  ],
}

const COURSES_RESPONSE = [
  {
    id: 10,
    name: "Python Start",
    category: "web",
    groups: [],
    groups_count: 1,
  },
]

const createGroupResponse = (studentBalance: number) => ({
  id: 2,
  name: "MON 16:00",
  course_id: 10,
  students_count: 1,
  teacher_ids: [1],
  students: [
    {
      id: 19,
      user_id: 119,
      role: "student",
      name: "Марко Іваненко",
      course_names: ["Python Start"],
      group_ids: [2],
      avatar: null,
      avatar_ring: null,
      balance: studentBalance,
      current_goal: null,
    },
  ],
})

const mockTeacherSession = async (page: Page) => {
  await mockResponse(page, { path: "/api/auth/me", body: TEACHER_PROFILE })
  await mockResponse(page, { path: "/api/teacher/groups", body: [] })
  await mockResponse(page, { path: "/api/course", body: COURSES_RESPONSE })
  await mockResponse(page, {
    path: "/api/ext/balance/balanceChangeReasons",
    body: STANDARD_REASONS_RESPONSE,
  })
}

test("Should create, validate duplicates, edit, persist across reload, and delete global reasons", async ({
  page,
}) => {
  await mockTeacherSession(page)

  await page.goto("/reasons")

  await expect(
    page.getByText("Глобальних причин ще немає. Додайте першу, щоб швидко обирати її на уроках."),
  ).toBeVisible()

  await page.getByRole("button", { name: "Додати причину" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("Нова причина нагороди")).toBeVisible()

  await dialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(dialog.getByText("Введіть назву причини")).toBeVisible()
  await expect(dialog.getByText("Вкажіть кількість робокоїнів")).toBeVisible()

  await dialog.getByLabel("Назва причини").fill("Допомога другу")
  await dialog.getByLabel("Кількість робокоїнів").fill("3")
  await dialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(dialog.getByText("Дозволено від 0.1 до 2.0 робокоїнів")).toBeVisible()

  await dialog.getByLabel("Кількість робокоїнів").fill("1.5")
  await dialog.getByRole("button", { name: "Зберегти" }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByText("Допомога другу")).toBeVisible()
  await expect(page.getByText("+1,5")).toBeVisible()

  await page.getByRole("button", { name: "Додати причину" }).click()
  await expect(dialog).toBeVisible()
  await dialog.getByLabel("Назва причини").fill("  допомога другу  ")
  await dialog.getByLabel("Кількість робокоїнів").fill("0.5")
  await dialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(dialog.getByText("Причина з такою назвою вже існує")).toBeVisible()
  await dialog.getByRole("button", { name: "Скасувати" }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole("button", { name: "Редагувати" }).click()
  await expect(dialog.getByText("Редагувати причину")).toBeVisible()
  await dialog.getByLabel("Назва причини").fill("Швидкий старт")
  await dialog.getByLabel("Кількість робокоїнів").fill("2")
  await dialog.getByRole("button", { name: "Зберегти" }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByText("Швидкий старт")).toBeVisible()
  await expect(page.getByText("+2")).toBeVisible()

  await page.reload()
  await expect(page.getByText("Швидкий старт")).toBeVisible()
  await expect(page.getByText("+2")).toBeVisible()

  await page.getByRole("button", { name: "Видалити" }).click()
  const alertDialog = page.getByRole("alertdialog")
  await expect(alertDialog.getByText("Видалити причину?")).toBeVisible()
  await alertDialog.getByRole("button", { name: "Видалити" }).click()

  await expect(alertDialog).toBeHidden()
  await expect(
    page.getByText("Глобальних причин ще немає. Додайте першу, щоб швидко обирати її на уроках."),
  ).toBeVisible()
})

test("Should award a student using both a standard reason and a newly created global custom reason", async ({
  page,
}) => {
  let studentBalance = 1

  await mockTeacherSession(page)
  await page.route(/\/api\/group\/id\/2$/, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(createGroupResponse(studentBalance)),
    }),
  )
  await mockResponse(page, {
    path: /\/api\/student\/19\/transactions/,
    body: { transactions: [] },
  })
  await page.route(/\/api\/student\/19\/balance\/transactions$/, (route) => {
    studentBalance = 3.5
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 101,
        student_id: 19,
        operation: "deposit",
        amount: 2.5,
        reason: ["theory", "Швидкий старт"],
        created_at: new Date().toISOString(),
      }),
    })
  })

  await page.goto("/reasons")
  await page.getByRole("button", { name: "Додати причину" }).click()
  const formDialog = page.getByRole("dialog")
  await formDialog.getByLabel("Назва причини").fill("Швидкий старт")
  await formDialog.getByLabel("Кількість робокоїнів").fill("1.5")
  await formDialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(formDialog).toBeHidden()

  await page.goto("/group/2")
  await expect(page.getByText("Марко Іваненко")).toBeVisible()
  await expect(page.getByRole("button", { name: "Змінити баланс" })).toContainText("1")

  await page.getByRole("button", { name: "Змінити баланс" }).click()
  const awardDialog = page.getByRole("dialog")
  await expect(awardDialog.getByText("Марко Іваненко")).toBeVisible()
  await expect(awardDialog.getByText("Свої причини")).toBeVisible()

  await awardDialog.getByRole("button", { name: "Теорія" }).click()
  await awardDialog.getByRole("button", { name: "Швидкий старт" }).click()
  await expect(awardDialog.getByRole("button", { name: "Нарахувати +2,5" })).toBeEnabled()

  const [awardRequest] = await Promise.all([
    waitRequest(page, {
      path: "/api/student/19/balance/transactions",
      method: "POST",
    }),
    waitResponse(page, {
      path: "/api/student/19/balance/transactions",
      method: "POST",
      status: 200,
    }),
    waitResponse(page, {
      path: "/api/group/id/2",
      method: "GET",
      status: 200,
    }),
    awardDialog.getByRole("button", { name: "Нарахувати +2,5" }).click(),
  ])

  expect(awardRequest.postDataJSON()).toStrictEqual({
    reason: ["theory"],
    custom_reason: "Швидкий старт",
    custom_amount: 1.5,
  })
  await expect(awardDialog).toBeHidden()
  await expect(page.getByRole("button", { name: "Змінити баланс" })).toContainText("3,5")
})

test("Should apply per-group local reasons, overrides, and hidden global reasons inside the balance drawer", async ({
  page,
}) => {
  await mockTeacherSession(page)
  await mockResponse(page, { path: "/api/group/id/2", body: createGroupResponse(1) })
  await mockResponse(page, {
    path: /\/api\/student\/19\/transactions/,
    body: { transactions: [] },
  })

  await page.goto("/reasons")
  for (const item of [
    { title: "Акуратний код", amount: "0.5" },
    { title: "Питання по темі", amount: "1" },
  ]) {
    await page.getByRole("button", { name: "Додати причину" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByLabel("Назва причини").fill(item.title)
    await dialog.getByLabel("Кількість робокоїнів").fill(item.amount)
    await dialog.getByRole("button", { name: "Зберегти" }).click()
    await expect(dialog).toBeHidden()
  }

  await page.goto("/group/2")
  await page.getByRole("button", { name: "Причини нагород групи" }).click()
  await expect(page).toHaveURL("/group/2/reasons")

  await page.getByRole("button", { name: "Додати причину" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Назва причини").fill("Приз групи")
  await dialog.getByLabel("Кількість робокоїнів").fill("1.2")
  await dialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText("Приз групи")).toBeVisible()

  const globalSection = page.locator("section", { hasText: "Глобальні причини" })
  await globalSection.getByRole("button", { name: "Змінити ціну" }).first().click()
  await expect(dialog.getByText("Ціна для групи: Акуратний код")).toBeVisible()
  await dialog.getByLabel("Кількість робокоїнів").fill("1.8")
  await dialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(dialog).toBeHidden()

  const groupSection = page.locator("section", { hasText: "Причини групи" })
  await expect(groupSection.getByText("Акуратний код")).toBeVisible()
  await expect(groupSection.getByText("З глобальних · було +0,5")).toBeVisible()

  await globalSection.getByRole("button", { name: "Приховати" }).click()
  const hiddenSection = page.locator("section", { hasText: "Приховані в групі" })
  await expect(hiddenSection.getByText("Питання по темі")).toBeVisible()

  await page.getByRole("button", { name: "Назад" }).click()
  await expect(page).toHaveURL("/group/2")

  await page.getByRole("button", { name: "Змінити баланс" }).click()
  const awardDialog = page.getByRole("dialog")
  await expect(awardDialog.getByRole("button", { name: "Приз групи" })).toBeVisible()
  await expect(awardDialog.getByRole("button", { name: "Акуратний код" })).toBeVisible()
  await expect(awardDialog.getByRole("button", { name: "Питання по темі" })).toBeHidden()

  await awardDialog.getByRole("button", { name: "Акуратний код" }).click()
  await expect(awardDialog.getByRole("button", { name: "Нарахувати +1,8" })).toBeEnabled()

  await page.keyboard.press("Escape")
  await expect(awardDialog).toBeHidden()

  await page.getByRole("button", { name: "Причини нагород групи" }).click()
  await expect(page).toHaveURL("/group/2/reasons")

  await groupSection.getByRole("button", { name: "Скинути до глобальної" }).click()
  await hiddenSection.getByRole("button", { name: "Повернути" }).click()

  await expect(globalSection.getByText("Акуратний код")).toBeVisible()
  await expect(globalSection.getByText("Питання по темі")).toBeVisible()
  await expect(hiddenSection).toBeHidden()
})

test("Should enforce the 3-coin reward cap and reset selection when switching to punish mode", async ({
  page,
}) => {
  await mockTeacherSession(page)
  await mockResponse(page, { path: "/api/group/id/2", body: createGroupResponse(5) })
  await mockResponse(page, {
    path: /\/api\/student\/19\/transactions/,
    body: { transactions: [] },
  })
  await mockResponse(page, {
    path: "/api/student/19/balance/transactions",
    body: {
      id: 202,
      student_id: 19,
      operation: "deduct",
      amount: 1,
      reason: ["discipline_breakdown"],
      created_at: new Date().toISOString(),
    },
  })

  await page.goto("/reasons")
  await page.getByRole("button", { name: "Додати причину" }).click()
  const formDialog = page.getByRole("dialog")
  await formDialog.getByLabel("Назва причини").fill("Супер бонус")
  await formDialog.getByLabel("Кількість робокоїнів").fill("2")
  await formDialog.getByRole("button", { name: "Зберегти" }).click()
  await expect(formDialog).toBeHidden()

  await page.goto("/group/2")
  await page.getByRole("button", { name: "Змінити баланс" }).click()
  const awardDialog = page.getByRole("dialog")

  await awardDialog.getByRole("button", { name: "Теорія" }).click()
  await awardDialog.getByRole("button", { name: "Супер бонус" }).click()
  await expect(awardDialog.getByRole("button", { name: "Нарахувати +3" })).toBeEnabled()
  await expect(awardDialog.getByRole("button", { name: "Практика" })).toBeDisabled()
  await expect(awardDialog.getByRole("button", { name: "Додаткове завдання" })).toBeDisabled()

  await awardDialog.getByRole("button", { name: "Покарати" }).click()
  await expect(awardDialog.getByText("Свої причини")).toBeHidden()
  await expect(awardDialog.getByRole("button", { name: "Оберіть причину" })).toBeDisabled()

  await awardDialog.getByRole("button", { name: "Порушення дисципліни" }).click()
  await expect(awardDialog.getByRole("button", { name: "Списати 1" })).toBeEnabled()

  const [punishRequest] = await Promise.all([
    waitRequest(page, {
      path: "/api/student/19/balance/transactions",
      method: "POST",
    }),
    waitResponse(page, {
      path: "/api/student/19/balance/transactions",
      method: "POST",
      status: 200,
    }),
    awardDialog.getByRole("button", { name: "Списати 1" }).click(),
  ])

  expect(punishRequest.postDataJSON()).toStrictEqual({
    reason: ["discipline_breakdown"],
  })
  await expect(awardDialog).toBeHidden()
})
