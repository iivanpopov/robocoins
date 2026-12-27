import { useTranslate } from "@kanjou/react"
import { Button, Combobox, IconButton, InputGroup, Loader } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import PlusBoldIcon from "~icons/solar/add-bold"
import XBoldIcon from "~icons/solar/close-bold"
import FunnelBoldIcon from "~icons/solar/filter-bold"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"
import UsersThreeBoldIcon from "~icons/solar/users-group-rounded-bold"

import { Page } from "#/routes/-components/page"
import { RequestError } from "#/routes/-components/request-error"
import { formatGroupSchedule } from "#/routes/-lib/parse-group-schedule"

import { GROUP_FILTER_ALL } from "../../-constants"
import { StudentRow } from "./-components/student-row"
import { useStudentsPage } from "./-hooks/use-students-page"

import styles from "./index.module.css"

const StudentsPage = () => {
  const { state, functions } = useStudentsPage()

  const t = useTranslate()

  return (
    <Page.Root>
      <Page.Header className={styles.header}>
        <Page.Heading>
          <Page.Title>{t("students.title")}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/people/students/register" />}>
            <PlusBoldIcon />
            {t("students.register.action")}
          </Button>
        </Page.Actions>
      </Page.Header>

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <InputGroup.Root>
            <InputGroup.Addon align="inline-start">
              <MagnifyingGlassBoldIcon />
            </InputGroup.Addon>
            <InputGroup.Input
              type="search"
              value={state.search}
              placeholder={t("students.search.placeholder")}
              aria-label={t("students.search.placeholder")}
              onChange={(event) => functions.handleSearchChange(event.target.value)}
            />
            {!!state.search && (
              <InputGroup.Addon align="inline-end">
                <InputGroup.Button
                  onClick={functions.handleClearSearch}
                  aria-label={t("action.clear-search.title")}
                  title={t("action.clear-search.title")}
                >
                  <XBoldIcon />
                </InputGroup.Button>
              </InputGroup.Addon>
            )}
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
              items={state.categories}
              value={state.selectedCategoryOption}
              onValueChange={(category) =>
                functions.handleCategorySelect(category ?? GROUP_FILTER_ALL)
              }
              itemToStringLabel={(category) => t("course.category", { category })}
            >
              <Combobox.Input
                placeholder={t("filters.all-categories")}
                aria-label={t("students.filters.category")}
                showClear={!!state.selectedCategoryOption}
              />
              <Combobox.Content>
                <Combobox.List>
                  {(category: (typeof state.categories)[number]) => (
                    <Combobox.Item key={category} value={category}>
                      {t("course.category", { category })}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
            <Combobox.Root
              items={state.courses}
              value={state.selectedCourse}
              onValueChange={(course) =>
                functions.handleCourseSelect(course ? String(course.id) : GROUP_FILTER_ALL)
              }
              itemToStringLabel={(course) => course.name}
              isItemEqualToValue={(course, value) => course.id === value.id}
            >
              <Combobox.Input
                placeholder={t("filters.all-courses")}
                aria-label={t("courses.title")}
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
              items={state.groupsForSelect}
              value={state.selectedGroup}
              onValueChange={(group) =>
                functions.handleGroupSelect(group ? String(group.id) : GROUP_FILTER_ALL)
              }
              itemToStringLabel={(group) => formatGroupSchedule(group.name, t)}
              isItemEqualToValue={(group, value) => group.id === value.id}
            >
              <Combobox.Input
                placeholder={t("filters.all-groups")}
                aria-label={t("groups.title")}
                showClear={!!state.selectedGroup}
              />
              <Combobox.Content>
                <Combobox.List>
                  {(group: (typeof state.groupsForSelect)[number]) => (
                    <Combobox.Item key={group.id} value={group}>
                      {formatGroupSchedule(group.name, t)}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Content>
            </Combobox.Root>
          </div>
        )}
      </div>

      {state.isPending && <Loader grow />}
      {state.isError && (
        <RequestError
          error={state.error}
          fallback={t("students.error.load")}
          onRetry={functions.handleRetry}
          isRetrying={state.isRetrying}
        />
      )}
      {!state.isPending && !state.isError && !state.allCount && (
        <div className={styles.empty}>
          <UsersThreeBoldIcon className={styles.emptyIcon} />
          <p>{t("students.empty")}</p>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.allCount && !state.students.length && (
        <div className={styles.empty}>
          <MagnifyingGlassBoldIcon className={styles.emptyIcon} />
          <p>{t("students.empty-filtered")}</p>
        </div>
      )}
      {!state.isPending && !state.isError && !!state.students.length && (
        <div className={styles.list}>
          {state.students.map((student) => (
            <StudentRow key={student.id} student={student} />
          ))}
        </div>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute("/_authorized/_admin/admin/people/students/")({
  component: StudentsPage,
})
