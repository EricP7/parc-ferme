// An enamel plate. Its face flips like a split-flap whenever the value changes.

import type { ReactNode } from 'react'

type Tone = 'yellow' | 'row' | 'label' | 'muted'

export function Plate({
  children,
  tone,
  className,
  flipKey,
  label,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  /** Changing this flips the plate. Defaults to the text content. */
  flipKey?: string | number
  /** Accessible text when the visible text is abbreviated. */
  label?: string
}) {
  const key = flipKey ?? (typeof children === 'string' || typeof children === 'number' ? children : undefined)
  return (
    <span
      className={`plate${tone ? ` plate--${tone}` : ''}${className ? ` ${className}` : ''}`}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <span key={key} className="plate__face">
        {children}
      </span>
    </span>
  )
}

/** "2d 4h" / "20h 30m" with the unit letters set small. */
export function UnitText({ text }: { text: string }) {
  if (!/\d/.test(text)) return <>{text}</>
  return (
    <>
      {text
        .split(/(\d+)/)
        .filter((p) => p.trim())
        .map((p, i) =>
          /^\d+$/.test(p) ? (
            <span key={i}>{p}</span>
          ) : (
            <span key={i} className="plate__unit">
              {p.trim()}
            </span>
          ),
        )}
    </>
  )
}
