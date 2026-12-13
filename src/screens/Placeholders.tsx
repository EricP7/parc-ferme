// Phase 1 placeholders. Each screen is replaced in its own build phase (PLAN.md §7).

import './Placeholders.css'

function Pending({ title, phase, children }: { title: string; phase: number; children?: React.ReactNode }) {
  return (
    <section className="pending">
      <h1 className="screen-title">{title}</h1>
      {children}
      <p className="pending__note">This screen is built in phase {phase}.</p>
    </section>
  )
}

export function HomeScreen() {
  return <Pending title="Home" phase={4} />
}

export function DriverScreen() {
  return <Pending title="Driver" phase={5} />
}

export function TeamScreen() {
  return <Pending title="Team" phase={5} />
}
