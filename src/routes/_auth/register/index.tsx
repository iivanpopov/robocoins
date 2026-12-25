import type { ComponentType } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { RegisterProgress } from "./-components/register-progress"
import { StepAvatar } from "./-components/steps/step-avatar"
import { StepCategory } from "./-components/steps/step-category"
import { StepCourse } from "./-components/steps/step-course"
import { StepName } from "./-components/steps/step-name"
import { StepSuccess } from "./-components/steps/step-success"
import { StepView } from "./-components/steps/step-view"
import { RegisterStep } from "./-constants"

import styles from "./index.module.css"

const STEPS: Record<RegisterStep, ComponentType> = {
  [RegisterStep.Name]: StepName,
  [RegisterStep.Category]: StepCategory,
  [RegisterStep.Course]: StepCourse,
  [RegisterStep.Avatar]: StepAvatar,
  [RegisterStep.View]: StepView,
  [RegisterStep.Success]: StepSuccess,
}

const RouteComponent = () => {
  const search = Route.useSearch()

  const Step = STEPS[search.step]

  return (
    <main className={styles.root}>
      {search.step !== RegisterStep.Success && <RegisterProgress step={search.step} />}
      <div className={styles.content}>
        <Step />
      </div>
    </main>
  )
}

export const Route = createFileRoute("/_auth/register/")({
  component: RouteComponent,
})
