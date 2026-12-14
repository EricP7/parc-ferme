export function Flag({ src, country }: { src: string | null; country: string }) {
  if (!src) return null
  return <img className="flag" src={src} alt={country} width={22} height={15} loading="lazy" />
}
