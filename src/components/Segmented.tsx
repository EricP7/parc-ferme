// Segmented tabs with an orange thumb that slides to the selected tab.

import type { CSSProperties, ReactNode } from 'react'

export function Segmented<T extends string | number>({
  items,
  value,
  onChange,
  label,
}: {
  items: { key: T; label: ReactNode }[]
  value: T
  onChange: (key: T) => void
  label: string
}) {
  const i = Math.max(0, items.findIndex((x) => x.key === value))
  return (
    <div className="tabs" role="tablist" aria-label={label} style={{ '--n': items.length, '--at': i } as CSSProperties}>
      <span className="tabs__thumb" aria-hidden="true" />
      {items.map((it) => (
        <button key={String(it.key)} role="tab" aria-selected={it.key === value} className="tabs__tab" onClick={() => onChange(it.key)}>
          {it.label}
        </button>
      ))}
    </div>
  )
}
