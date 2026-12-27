import { useTranslate } from "@kanjou/react"
import { Button, Combobox, IconButton, InputGroup, Loader } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import PlusBoldIcon from "~icons/solar/add-bold"
import FunnelBoldIcon from "~icons/solar/filter-bold"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { CourseCategory } from "#/api/types"
import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { isForbiddenError } from "#/routes/-lib/request-error"

import { AdminGroupRow } from "./-components/admin-group-row"
import { GROUP_FILTER_ALL } from "./-constants"
import { useAdminGroupsPage } from "./-hooks/use-admin-groups-page"

import styles from "./index.module.css"

const AdminGroupsPage = () => {
  const { state, functions } = useAdminGroupsPage()

  const t = useTranslate()

  const errorMessage = isForbiddenError(state.error) ? t("admin.groups.error.forbidden") : undefined

  return (
    <Page.Root>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t("groups.title")}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/groups/create" />}>
            <PlusBoldIcon />
            {t("admin.learning.create")}
          </Button>
        </Page.Actions>
      </Page.Header>

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <InputGroup.Root>
            <InputGroup.Addon aria-hidden="true">
              <MagnifyingGlassBoldIcon />
            </InputGroup.Addon>
            <InputGroup.Input
              type="search"
              value={state.query}
              onChange={(event) => functions.handleQueryChange(event.target.value)}
              placeholder={t("admin.groups.search.placeholder")}
              aria-label={t("groups.search.label")}
              autoComplete="off"
            />
          </InputGroup.Root>
          <IconButton
            aria-label={t("filters.toggle")}
            title={t("filters.toggle")}
            aria-expanded={state.isFiltersOpen}
            aria-pressed={state.isFiltersOpen}
            onClick={functions.handleFiltersToggle}
          >
            <FunnelBoldIcon />
          </IconButton>
        </div>
        {state.isFiltersOpen && (
          <div className={styles.filters}>
            <Combobox.Root
              items={state.courses}
              value={state.selectedCourse}
              onValueChange={(course) =>
                functions.handleCourseFilterChange(course ? String(course.id) : GROUP_FILTER_ALL)
              }
              itemToStringLabel={(course) => course.name}
              isItemEqualToValue={(course, value) => course.id === value.id}
            >
              <Combobox.Input
                placeholder={t("filters.all-courses")}
                aria-label={t("filters.course")}
                showClear={!!state.selectedCourse}
              />
              <Combobox.Content>
                <Combobox.List>
                  {(course: (typeof state.courses)[number]) => (
                    <Combobox.Item key={course.id} value={course}>
                      {course.name}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              items={Object.values(CourseCategory)}
              value={state.selectedCategory}
              onValueChange={(category) =>
                functions.handleCategoryFilterChange(category ?? GROUP_FILTER_ALL)
              }
              itemToStringLabel={(category) => t("course.category", { category })}
            >
              <Combobox.Input
                placeholder={t("filters.all-categories")}
                aria-label={t("filters.category")}
                showClear={!!state.selectedCategory}
              />
              <Combobox.Content>
                <Combobox.List>
                  {(category: (typeof CourseCategory)[keyof typeof CourseCategory]) => (
                    <Combobox.Item key={category} value={category}>
                      {t("course.category", { category })}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              items={state.teacherOptions}
              value={state.selectedTeacher}
              onValueChange={(teacher) =>
                functions.handleTeacherFilterChange(
                  teacher ? String(teacher.userId) : GROUP_FILTER_ALL,
                )
              }
              itemToStringLabel={(teacher) =>
                teacher.name ?? t("admin.groups.teacher-unknown", { id: teacher.userId })
              }
              isItemEqualToValue={(teacher, value) => teacher.userId === value.userId}
            >
              <Combobox.Input
                placeholder={t("filters.all-teachers")}
                aria-label={t("filters.teacher")}
                showClear={!!state.selectedTeacher}
              />
              <Combobox.Content>
                <Combobox.List>
                  {(teacher: (typeof state.teacherOptions)[number]) => (
                    <Combobox.Item key={teacher.userId} value={teacher}>
                      {teacher.name ?? t("admin.groups.teacher-unknown", { id: teacher.userId })}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
          </div>
        )}
        {state.hasFilters && (
          <div className={styles.summary}>
            <Button type="button" variant="link" onClick={functions.handleClearFilters}>
              {t("filters.clear")}
            </Button>
          </div>
        )}
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t("groups.error.load")}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}
      {!state.isPending && !state.isError && !state.totalCount && (
        <div className={styles.empty}>
          <UsersThreeBoldIcon />
          <p>{t("groups.empty")}</p>
          <Button nativeButton={false} render={<Link to="/admin/groups/create" />}>
            {t("admin.groups.create-first")}
          </Button>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.totalCount && !state.foundCount && (
        <div className={styles.empty}>
          <MagnifyingGlassBoldIcon />
          <p>{t("groups.empty-filtered")}</p>
          <Button type="button" variant="ghost" onClick={functions.handleClearFilters}>
            {t("filters.clear")}
          </Button>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.foundCount && (
        <div className={styles.groups}>
          {state.groups.map((group) => (
            <AdminGroupRow key={group.id} group={group} />
          ))}
        </div>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/")({
  component: AdminGroupsPage,
})
