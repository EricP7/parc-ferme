// Colour helpers.

/** WCAG relative luminance of a #rrggbb colour. */
function luminance(hex: string): number {
  const n = hex.replace('#', '')
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Team colour when it holds 3:1 against the card in both themes, else the accent. */
export function chartColour(teamHex: string | null | undefined): string {
  if (!teamHex) return 'var(--accent)'
  const hex = teamHex.startsWith('#') ? teamHex : `#${teamHex}`
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return 'var(--accent)'
  const L = luminance(hex)
  const onWhite = 1.05 / (L + 0.05)
  const onNavy = (L + 0.05) / (luminance('#132840') + 0.05)
  return onWhite >= 3 && onNavy >= 3 ? hex : 'var(--accent)'
}
