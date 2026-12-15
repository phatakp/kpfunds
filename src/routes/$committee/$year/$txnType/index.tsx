import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/$committee/$year/$txnType/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/$committee/$year/$txnType/"!</div>
}
