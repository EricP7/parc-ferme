import type { Round } from './calendar'

/** Championship rounds (cancelled and testing left out), how many are done, and this round's index. */
export function seasonTicks(rounds: Round[], round?: Round) {
  const counted = rounds.filter((r) => r.round)
  const done = counted.filter((r) => r.state === 'completed').length
  const at = round ? counted.indexOf(round) : -1
  return { total: counted.length, done, current: at >= done ? at : undefined }
}
