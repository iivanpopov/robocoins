import { useMutation } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { type SyntheticEvent } from 'react'

import { useLoginAuthLoginPost } from '#/api/hooks/useLoginAuthLoginPost'
import { useDisclosure } from '#/hooks/use-disclosure'
import { useField } from '#/hooks/use-field'
import { useKeyboardInset } from '#/hooks/use-keyboard-inset'
import { getHomePath } from '#/routes/-lib/get-home-path'
import { startGoogleOAuth } from '#/routes/-lib/google-oauth'

import { LoginStateSchema } from '../-schemas/schemas'

export const useLoginPage = () => {
  const search = useSearch({ from: '/_auth/login/' })

  const googleNotice = useDisclosure(true)
  const passwordVisibility = useDisclosure()
  const keyboardInset = useKeyboardInset()

  const loginMutation = useLoginAuthLoginPost({
    mutation: {
      onSuccess: (response) => window.location.assign(getHomePath(response.user.role)),
    },
  })
  const googleMutation = useMutation({ mutationFn: () => startGoogleOAuth('login') })

  const passwordField = useField('', {
    schema: LoginStateSchema.entries.password,
    onChange: () => loginMutation.reset(),
    onSubmit: (value) => loginMutation.mutate({ body: { code: value } }),
  })

  const isSignInDisabled = loginMutation.isPending || googleMutation.isPending
  const hasPasswordError = !!(passwordField.error || loginMutation.isError)
  const passwordType = passwordVisibility.isOpen ? 'text' : 'password'

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSignInDisabled) return
    void passwordField.handleSubmit()
  }

  const handleGoogleLogin = () => {
    if (googleMutation.isPending || loginMutation.isPending) return
    googleNotice.close()
    googleMutation.mutate()
  }

  const handleTogglePassword = () => {
    passwordVisibility.toggle()
  }

  return {
    state: {
      isSignInDisabled,
      googleNotice: googleNotice.isOpen && search.google,
      isPasswordVisible: passwordVisibility.isOpen,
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
