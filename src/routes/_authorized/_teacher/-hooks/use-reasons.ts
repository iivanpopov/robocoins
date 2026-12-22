import { useSyncExternalStore } from "react"

import { getReasonsSnapshot, subscribeReasons } from "../-lib/reasons-store"

export const useReasons = () => {
  return useSyncExternalStore(subscribeReasons, getReasonsSnapshot, getReasonsSnapshot)
}
