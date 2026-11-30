import { createFileRoute } from '@tanstack/react-router'
import { ComponentType } from 'react'

import { RegisterProgress } from './-components/register-progress'
import StepAvatar from './-components/steps/step-avatar'
import StepCategory from './-components/steps/step-category'
import StepCourse from './-components/steps/step-course'
import { StepName } from './-components/steps/step-name'
import StepSuccess from './-components/steps/step-success'
import StepView from './-components/steps/step-view'
import { RegisterStep } from './-constants'

import styles from './index.module.css'

const STEPS: Record<RegisterStep, ComponentType> = {
  name: StepName,
  category: StepCategory,
  course: StepCourse,
  avatar: StepAvatar,
  view: StepView,
  success: StepSuccess,
}

export const Route = createFileRoute('/_auth/register/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { step } = Route.useSearch()

  const Step = STEPS[step]

  return (
    <main className={styles.root}>
      {step !== RegisterStep.Success && <RegisterProgress step={step} />}
      <div className={styles.content}>
        <Step />
      </div>
    </main>
  )
}
