import type { SyntheticEvent } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useEffect, useEffectEvent, useState } from "react"

import type { CarouselApi } from "#/components/ui"
import { AVATARS } from "#/routes/-constants"
import { RegisterStep } from "#/routes/_auth/register/-constants"

import { useRegisterDraft } from "../../../register-provider"

export const useStepAvatar = () => {
  const register = useRegisterDraft()

  const navigate = useNavigate({ from: "/register" })

  // oxlint-disable-next-line react/hook-use-state
  const [initialIndex] = useState(() => {
    const savedIndex = AVATARS.findIndex((key) => key === register.state.avatar)
    if (savedIndex === -1) return Math.floor(AVATARS.length / 2)
    return savedIndex
  })

  const [api, setApi] = useState<CarouselApi>()

  const handleSelectionChange = useEffectEvent(() => {
    if (!api) return
    const avatar = AVATARS[api.selectedScrollSnap()]
    if (avatar === register.state.avatar) return
    register.setState({ avatar })
  })

  useEffect(() => {
    if (!api) return

    const handleSelect = () => handleSelectionChange()

    handleSelect()
    api.on("select", handleSelect)

    return () => {
      api.off("select", handleSelect)
    }
  }, [api])

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const avatar = AVATARS[api?.selectedScrollSnap() ?? initialIndex]
    if (avatar !== register.state.avatar) register.setState({ avatar })
    await navigate({
      search: { step: RegisterStep.View },
      viewTransition: { types: ["slide-forward", "register-avatar"] },
    })
  }

  const previousCategory = register.state.categories?.at(-1)
  const previousSearch = previousCategory
    ? { step: RegisterStep.Course, category: previousCategory }
    : { step: RegisterStep.Category }

  return {
    state: {
      initialIndex,
      previousSearch,
    },
    functions: {
      handleApiChange: setApi,
      handleSubmit,
    },
  }
}
