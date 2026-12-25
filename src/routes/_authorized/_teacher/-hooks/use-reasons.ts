import { useSyncExternalStore } from "react"

import { getReasonsSnapshot, subscribeReasons } from "../-lib/reasons-store"

export const useReasons = () =>
  useSyncExternalStore(subscribeReasons, getReasonsSnapshot, getReasonsSnapshot)
