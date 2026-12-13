// Authored tab and UI icons: 24px grid, 1.75 stroke, round joins.

import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

/** Home: a race ticket with its perforated stub. */
export function TicketIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 7a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 7v2.25a2.75 2.75 0 0 0 0 5.5V17a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17v-2.25a2.75 2.75 0 0 0 0-5.5Z" />
      <path d="M15.5 6v1.5M15.5 11.25v1.5M15.5 16.5V18" />
    </svg>
  )
}

/** Standings: a podium. */
export function PodiumIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M9 19V8.5h6V19M3 19v-6.5h6M15 19v-8.5h6V19M2 19h20" />
    </svg>
  )
}

/** Calendar. */
export function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 16.5h2M11 16.5h2" />
    </svg>
  )
}

export function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={14} height={14} viewBox="0 0 14 14" strokeWidth={2} {...props}>
      <path d="m3.5 5.5 3.5 3.5 3.5-3.5" />
    </svg>
  )
}

export function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={20} height={20} viewBox="0 0 20 20" strokeWidth={2} {...props}>
      <path d="m12.5 4.5-5.5 5.5 5.5 5.5" />
    </svg>
  )
}

/** Position change marker: a small filled triangle pointing up or down. */
export function ChangeIcon({ dir, ...props }: SVGProps<SVGSVGElement> & { dir: 'up' | 'down' }) {
  return (
    <svg width={8} height={8} viewBox="0 0 8 8" aria-hidden="true" {...props}>
      <path d={dir === 'up' ? 'M4 1 7.5 7h-7Z' : 'M4 7 .5 1h7Z'} fill="currentColor" />
    </svg>
  )
}

export function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={16} height={16} viewBox="0 0 16 16" strokeWidth={2} {...props}>
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}
