import styles from '../../daily-mission.module.css'

export const PortalDepth = () => {
  return (
    <svg
      className={styles['portal-depth']}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="var(--foreground)"
      aria-hidden="true"
    >
      <path d="M0 7H32L38 2H90L96 7H100V9H95.5L89.5 4H38.5L32.5 9H0Z" />
      <path d="M0 91H4.5L10.5 96H61.5L67.5 91H100V93H68L62 98H10L4 93H0Z" />
    </svg>
  )
}
