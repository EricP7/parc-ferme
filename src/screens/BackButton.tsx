import { useNavigate } from 'react-router-dom'
import { ChevronLeftIcon } from '../components/Icons'

/** Goes back in history, or to a fallback route when the page was opened directly. */
export function BackButton({ fallback = '/' }: { fallback?: string }) {
  const navigate = useNavigate()
  return (
    <button
      className="back"
      onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback))}
    >
      <ChevronLeftIcon />
      Back
    </button>
  )
}
