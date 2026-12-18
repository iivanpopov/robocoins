import { getGroupReasonsView } from '../-lib/reasons-store'

import { useReasons } from './use-reasons'

export const useGroupReasons = (groupId: number | string) => {
  const store = useReasons()
  return getGroupReasonsView(store, groupId)
}
