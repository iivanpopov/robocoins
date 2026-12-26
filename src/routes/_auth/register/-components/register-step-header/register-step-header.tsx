import type { ComponentProps } from "react"
import { useTranslate } from "@kanjou/react"
import { Link } from "@tanstack/react-router"

import CaretLeftBoldIcon from "~icons/ph/caret-left-bold"
import CoinBoldIcon from "~icons/ph/coin-bold"

import { Typography } from "#/components/ui/typography"
import { VisuallyHidden } from "#/components/ui/visually-hidden"

import type { RegisterStepSearch } from "../../-hooks/use-register-category-step"
import { TOTAL_REGISTER_STEPS } from "../../-constants"

import styles from "./register-step-header.module.css"

const DEFAULT_VIEW_TRANSITION: ComponentProps<typeof Link>["viewTransition"] = {
  types: ["slide-backward"],
}

interface RegisterStepHeaderProps {
  title: string
  description?: string
  step?: number
  backSearch?: RegisterStepSearch
  viewTransition?: ComponentProps<typeof Link>["viewTransition"]
}

export const RegisterStepHeader = ({
  viewTransition = DEFAULT_VIEW_TRANSITION,
  step,
  backSearch,
  title,
  description,
}: RegisterStepHeaderProps) => {
  const t = useTranslate()

  return (
    <header className={styles.root}>
      {step === 1 && <CoinBoldIcon className={styles.coin} />}
      <div className={styles.row}>
        {!!backSearch && (
          <Link
            to="/register"
            search={backSearch}
            className={styles.back}
            aria-label={t("history.back")}
            viewTransition={viewTransition}
          >
            <CaretLeftBoldIcon />
          </Link>
        )}
        {step === 1 && (
          <Link
            to="/login"
            className={styles.back}
            aria-label={t("history.back")}
            viewTransition={false}
          >
            <CaretLeftBoldIcon />
          </Link>
        )}
        <div className={styles.heading}>
          {!!step && (
            <p className={styles.step}>
              {t("step.progress", { current: step, total: TOTAL_REGISTER_STEPS })}
            </p>
          )}
          <h1 className={styles.title}>
            {step === 1 && <VisuallyHidden>Robocoins — </VisuallyHidden>}
            {title}
          </h1>
        </div>
      </div>
      {!!description && (
        <Typography variant="caption" className={styles.description}>
          {description}
        </Typography>
      )}
    </header>
  )
}
