import { useTranslate } from '@kanjou/react'

import { RegisterStep, TOTAL_REGISTER_STEPS } from '../../-constants'

import styles from './register-progress.module.css'

type ProgressStep = Exclude<RegisterStep, typeof RegisterStep.Success>

const STEP_NUMBERS: Record<ProgressStep, number> = {
  [RegisterStep.Name]: 1,
  [RegisterStep.Category]: 2,
  [RegisterStep.Course]: 3,
  [RegisterStep.Avatar]: 4,
  [RegisterStep.View]: 5,
}
const SEGMENTS = Array.from({ length: TOTAL_REGISTER_STEPS }, (_, index) => index + 1)

interface RegisterProgressProps {
  step: ProgressStep
}

export const RegisterProgress = (props: RegisterProgressProps) => {
  const t = useTranslate()

  const currentStep = STEP_NUMBERS[props.step]

  return (
    <div
      className={styles.root}
      role="progressbar"
      aria-label={t('step.progress.label')}
      aria-valuemin={0}
      aria-valuemax={TOTAL_REGISTER_STEPS}
      aria-valuenow={currentStep}
      aria-valuetext={t('step.progress', { current: currentStep, total: TOTAL_REGISTER_STEPS })}
    >
      {SEGMENTS.map((segment) => {
        const status =
          (segment === currentStep && 'current') ||
          (segment < currentStep && 'completed') ||
          undefined

        return (
          <span key={segment} className={styles.segment} data-state={status} aria-hidden="true" />
        )
      })}
    </div>
  )
}
