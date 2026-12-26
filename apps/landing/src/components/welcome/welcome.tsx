import { Button } from "@robocoins/ui/button"
import { Logo } from "@robocoins/ui/logo"

import styles from "./welcome.module.css"

interface WelcomeProps {
  appUrl: string
}

export const Welcome = ({ appUrl }: WelcomeProps) => (
  <main className={styles.root}>
    <h1 className={styles.title}>
      <Logo />
    </h1>
    <p className={styles.description}>
      Заробляй робокоїни за навчання в&nbsp;Robocode та обмінюй їх на призи.
    </p>
    <div className={styles.actions}>
      <Button
        size="lg"
        nativeButton={false}
        role="link"
        render={<a href={new URL("/register", appUrl).href} />}
      >
        Зареєструватися
      </Button>
      <Button
        size="lg"
        data-variant="light"
        nativeButton={false}
        role="link"
        render={<a href={new URL("/login", appUrl).href} />}
      >
        Увійти
      </Button>
    </div>
  </main>
)
