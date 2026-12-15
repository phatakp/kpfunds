import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/$committee/$year/$txnType/$donationType/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/$committee/$year/$txnType/$donationType/"!</div>
}
