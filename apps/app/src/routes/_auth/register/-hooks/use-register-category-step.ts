import { useNavigate, useSearch } from "@tanstack/react-router"
import { useEffect } from "react"

import type { CourseCategoryKey } from "#/api/types"

import { useRegisterDraft } from "../-components/register-provider"
import { RegisterStep } from "../-constants"

export interface RegisterStepSearch {
  step: RegisterStep
  category?: CourseCategoryKey
  drawer?: "group"
}

export const useRegisterCategoryStep = () => {
  const search = useSearch({ from: "/_auth/register" })
  const navigate = useNavigate({ from: "/register" })

  const register = useRegisterDraft()

  const categories = register.state.categories ?? []
  const rawIndex = search.category ? categories.indexOf(search.category) : -1
  const hasValidCategory = rawIndex !== -1
  const index = hasValidCategory ? rawIndex : 0
  const category = hasValidCategory ? search.category : categories[0]

  let previousSearch: RegisterStepSearch = { step: RegisterStep.Category }

  if (index > 0) previousSearch = { step: RegisterStep.Course, category: categories[index - 1] }

  const handleNextCategory = () => {
    const nextCategory = hasValidCategory ? categories[index + 1] : undefined

    if (nextCategory) {
      void navigate({
        search: { step: RegisterStep.Course, category: nextCategory },
        viewTransition: { types: ["slide-forward"] },
      })
      return
    }

    void navigate({
      search: { step: RegisterStep.Avatar },
      viewTransition: { types: ["slide-forward"] },
    })
  }

  useEffect(() => {
    if (!categories.length) {
      void navigate({ search: { step: RegisterStep.Category }, replace: true })
      return
    }
    if (!hasValidCategory && category) {
      void navigate({ search: { step: RegisterStep.Course, category }, replace: true })
    }
  }, [categories.length, category, hasValidCategory, navigate])

  return { category, index, total: categories.length, previousSearch, handleNextCategory }
}
