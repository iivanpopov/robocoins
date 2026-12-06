import styles from './winter-scene.module.css'

export const WinterScene = () => (
  <svg
    className={styles.root}
    aria-hidden="true"
    focusable="false"
    viewBox="30 8 310 280"
    stroke="var(--foreground)"
    strokeWidth="4.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="145" cy="121" r="58" fill="var(--accent)" stroke="none" />
    <g className={styles.grove}>
      <path d="M44 196v61h14v-61zm270 0v61h14v-61z" fill="var(--background)" />
      <path
        d="M50 121 11 174h16l-29 40h21L-12 253h125l-32-39h21l-29-40h16Z"
        fill="var(--success)"
      />
      <path d="m320 137-33 48h14l-26 33h16l-29 35h117l-29-35h16l-26-33h14Z" fill="var(--accent)" />
      <g fill="var(--background)">
        <path d="M50 121 25 155c11 5 18-5 29-3 7 1 12 6 21 4Zm-31 93c9 2 17-4 26-3 10 1 13 7 23 7 7 0 12-3 14-5l-8-10c-19 3-38-4-50 3Z" />
        <path d="m320 137-22 32c9 2 16-4 23-3 8 1 12 5 21 3Zm-29 81c8 2 15-3 22-2 10 1 14 7 23 6 7-1 10-3 13-4l-8-10c-18 2-32-4-45 3Z" />
      </g>
    </g>
    <path
      d="M91 188q1-4 5-5l198-48q6-2 4 4l-23 101q-1 5-6 5H73q-5 0-3-5Z"
      fill="var(--foreground)"
      transform="translate(5 6)"
    />
    <path d="M91 188q1-4 5-5l198-48q6-2 4 4l-23 101q-1 5-6 5H73q-5 0-3-5Z" fill="var(--brand)" />
    <path d="M181 210h29v45h-29z" fill="var(--foreground)" transform="translate(4 4)" />
    <path d="M181 210h27v43h-27z" fill="var(--background)" />
    <g fill="var(--foreground)" transform="translate(5 6)">
      <path d="M137 176l105-29 29 35-28 12 26 19-66 12-89-9z" />
      <path d="m198 58-52 51 88 19Z" />
      <path d="m199 17 10 18 22-2-18 16 4 24-21-13-22 16 7-26-18-15 25-4Z" />
    </g>
    <path d="M135 178l85 17 29-8 20 25-66 12-89-8Z" fill="var(--success)" />
    <path d="M135 178l108-32 28 35-51 14Z" fill="var(--violet)" />
    <path d="m171 98-50 59 24 7 88-26Z" fill="var(--brand)" />
    <path d="m198 58-52 51 88 19Z" fill="var(--success)" />
    <path d="m199 17 10 18 22-2-18 16 4 24-21-13-22 16 7-26-18-15 25-4Z" fill="var(--brand)" />
    <g fill="var(--background)">
      <path d="M186 28c4-6 8-11 13-11 4 0 8 5 11 10 2 4-1 6-6 5-5-1-9 2-14 2-5 0-7-3-4-6Z" />
      <path d="M145 102c4-9 11-17 20-20 10-3 18-1 28-3 10-2 19-5 28-3 6 1 12 4 14 9 1 3-2 6-7 7-8 2-14 1-22 4-7 2-13 8-22 9-6 0-11-2-17 1-6 2-12 7-18 6-5-1-7-6-4-10Z" />
      <path d="M120 150c5-8 12-13 20-13 9 0 13 6 24 7 8 1 15-2 24-4 9-3 16-3 24-6 9-3 19-4 25 1 5 3 7 8 4 11-4 4-13 3-21 7-8 3-15 7-24 8-8 1-13 0-21 3-7 3-14 8-22 9-6 1-10 0-15 2-6 1-10-1-13-6l-6-10c-2-3-1-6 1-9Z" />
    </g>
    <g fill="var(--background)" strokeWidth="3.5">
      <path d="M211 95v10h7V93" />
      <path d="M166 125v13h7v-14" />
      <path d="M217 158v16h7v-18" />
    </g>
    <g strokeWidth="3.5">
      <circle cx="214.5" cy="114" r="10.5" fill="var(--error)" />
      <circle cx="169.5" cy="143" r="10.5" fill="var(--accent)" />
      <circle cx="220.5" cy="179" r="11" fill="var(--brand)" />
    </g>
    <g fill="var(--foreground)" transform="translate(4 4)">
      <path d="M104 216h59v18h-4v22h-51v-22h-4Z" />
      <path d="M224 221h57v16h-4v19h-49v-19h-4Z" />
    </g>
    <g strokeWidth="4">
      <path d="M108 224h51v32h-51z" fill="var(--brand)" />
      <path d="M128 228h12v28h-12z" fill="var(--background)" strokeWidth="3.5" />
      <path d="M104 216h59v18h-59z" fill="var(--brand)" />
      <path d="M128 216h12v18h-12z" fill="var(--background)" strokeWidth="3.5" />
      <path d="M228 229h49v27h-49z" fill="var(--violet)" />
      <path d="M246 231h12v25h-12z" fill="var(--background)" strokeWidth="3.5" />
      <path d="M224 221h57v16h-57z" fill="var(--violet)" />
      <path d="M246 221h12v16h-12z" fill="var(--background)" strokeWidth="3.5" />
    </g>
    <g fill="var(--background)">
      <path d="M101 210c3-6 6-10 12-12 5-4 11-3 17 1 5-3 11-3 16 1 7 0 11 3 14 7 4 2 7 6 6 9-2 6-11 3-15 4-8 1-11 4-17 1-6 4-10 2-15 1-5-1-12 3-17 0-5-2-4-7-1-12Z" />
      <path d="M224 216c4-5 9-8 15-7 5-3 10-2 15 1 8-4 15-2 21 3 4 1 7 4 7 8-1 5-7 5-12 4-5 0-8 5-14 6-5 1-7-5-12-6-5-1-9 2-14 0-5-1-7-5-6-9Z" />
    </g>
    <path
      className={styles.ground}
      d="M45 263c8-16 23-25 39-25 12 0 18 7 28 9 11 2 16 0 24 3 10 3 20 2 29-2 15-6 28-6 42 0 11 5 22 3 31 2 13-2 24 2 37-2 21-7 42 0 49 15 2 4 0 6-4 6H49c-4 0-6-2-4-6Z"
      fill="var(--background)"
    />
  </svg>
)
