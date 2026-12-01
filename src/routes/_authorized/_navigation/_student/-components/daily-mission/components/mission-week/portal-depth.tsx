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
      <path d="M0 7H7L13 2H74L80 7H100V9H79.5L73.5 4H13.5L7.5 9H0Z" />
      <path d="M0 91H23.5L29.5 96H86.5L92.5 91H100V93H93L87 98H29L23 93H0Z" />
    </svg>
  )
}
