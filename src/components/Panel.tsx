// A pit-wall module: a bordered panel with a header strip (label left, value or link right).

import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from './Icons'

export function Panel({
  title,
  aside,
  link,
  accent,
  className,
  children,
  titleAs: Title = 'h2',
}: {
  title: ReactNode
  /** Right side of the header strip, usually a mono value. */
  aside?: ReactNode
  /** Right side as a link ("Full result >"). */
  link?: { to: string; text: string }
  /** Amber border and label: the next / live item. */
  accent?: boolean
  className?: string
  children?: ReactNode
  titleAs?: 'h1' | 'h2' | 'h3'
}) {
  return (
    <section className={`panel${accent ? ' panel--accent' : ''}${className ? ` ${className}` : ''}`}>
      <header className="panel__head">
        <Title className="label">{title}</Title>
        {link ? (
          <Link to={link.to} className="panel__link">
            {link.text}
            <ChevronRightIcon />
          </Link>
        ) : (
          aside != null && <span className="panel__value">{aside}</span>
        )}
      </header>
      {children}
    </section>
  )
}

/** Team colour as a data-channel stripe. */
export function Stripe({ colour, tall }: { colour: string; tall?: boolean }) {
  return <span className={`stripe${tall ? ' stripe--tall' : ''}`} style={{ '--team': colour } as CSSProperties} aria-hidden="true" />
}
