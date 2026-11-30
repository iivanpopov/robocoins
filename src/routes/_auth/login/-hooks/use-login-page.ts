import { useMutation } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { type SyntheticEvent, useState } from 'react'

import { useLoginAuthLoginPost } from '#/api/hooks/useLoginAuthLoginPost'
import { useField } from '#/hooks/use-field'
import { useKeyboardInset } from '#/hooks/use-keyboard-inset'
import { startGoogleOAuth } from '#/lib/google-oauth'
import { getHomePath } from '#/routes/-utils'

import { LoginStateSchema } from '../-schemas'

export function useLoginPage() {
  const search = useSearch({ from: '/_auth/login/' })

  const [showGoogleNotice, setShowGoogleNotice] = useState(true)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const keyboardInset = useKeyboardInset()

  const loginMutation = useLoginAuthLoginPost()
  const googleMutation = useMutation({ mutationFn: () => startGoogleOAuth('login') })

  const passwordField = useField('', {
    schema: LoginStateSchema.entries.password,
    onChange: () => loginMutation.reset(),
    onSubmit: async (value) => {
      try {
        const response = await loginMutation.mutateAsync({ body: { code: value } })
        window.location.assign(getHomePath(response.user.role))
      } catch {
        return
      }
    },
  })

  const isSignInDisabled = loginMutation.isPending || googleMutation.isPending
  const hasPasswordError = Boolean(passwordField.error || loginMutation.isError)
  const passwordType = isPasswordVisible ? 'text' : 'password'

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (googleMutation.isPending) return
    void passwordField.handleSubmit()
  }

  function handleGoogleLogin() {
    if (googleMutation.isPending || loginMutation.isPending) return
    setShowGoogleNotice(false)
    googleMutation.mutate()
  }

  function handleTogglePassword() {
    setIsPasswordVisible((isVisible) => !isVisible)
  }

  return {
    state: {
      isSignInDisabled,
      googleNotice: showGoogleNotice && search.google,
      isPasswordVisible,
      passwordType,
      hasPasswordError,
      keyboardInset,
    },
    mutations: {
      login: loginMutation,
      google: googleMutation,
    },
    functions: {
      handleSubmit,
      handleGoogleLogin,
      handleTogglePassword,
    },
    features: {
      passwordField,
    },
  }
}
