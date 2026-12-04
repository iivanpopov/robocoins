import { TranslateProvider } from '@kanjou/react'
import { type ReactNode, useState, useSyncExternalStore } from 'react'
import messages from 'virtual:kanjou/uk/common'

import { LoadingBlockGame } from './components'
import type { createStartupGame } from './utils'

interface StartupGameProps {
  children: ReactNode
  startup: ReturnType<typeof createStartupGame>
}

export const StartupGame = (props: StartupGameProps) => {
  const [isPointerDown, setIsPointerDown] = useState(false)
  const phase = useSyncExternalStore(props.startup.subscribe, props.startup.getSnapshot)

  const isVisible = phase === 'playing' || isPointerDown

  return (
    <>
      <div inert={isVisible}>{props.children}</div>

      {isVisible && (
        <TranslateProvider locale="uk" messages={messages}>
          <LoadingBlockGame
            isRouteReady={phase === 'finished'}
            onPointerDownChange={setIsPointerDown}
          />
        </TranslateProvider>
      )}
    </>
  )
}
