import { createFileRoute, redirect } from '@tanstack/react-router'

const GroupsIndexRedirect = () => {
  return null
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/groups/')({
  beforeLoad: () => {
    throw redirect({ to: '/admin' })
  },
  component: GroupsIndexRedirect,
})
