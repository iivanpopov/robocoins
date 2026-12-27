import { useTranslate } from "@kanjou/react"
import { Link } from "@tanstack/react-router"

import CaretRightBoldIcon from "~icons/solar/alt-arrow-right-linear"
import CheckCircleBoldIcon from "~icons/solar/check-circle-bold"

import styles from "./operations-links.module.css"

export const OperationsLinks = () => {
  const t = useTranslate()

  return (
    <nav className={styles.links} aria-label={t("admin.operations.links.label")}>
      <Link to="/admin/operations/practice" className={styles.link}>
        <CheckCircleBoldIcon className={styles.icon} />
        <span className={styles.copy}>
          <span className={styles.title}>{t("group.practice.title")}</span>
          <span className={styles.description}>
            {t("admin.operations.links.practice-description")}
          </span>
        </span>
        <CaretRightBoldIcon />
      </Link>
    </nav>
  )
}
