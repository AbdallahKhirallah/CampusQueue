import { useApp } from '../state/context'

export function Toast({ raised }: { raised: boolean }) {
  const { toast } = useApp()
  if (!toast) return null
  return (
    <div
      key={toast.id}
      role="status"
      className={`animate-pop-in pointer-events-none absolute inset-x-6 z-50 rounded-xl bg-neutral-900/90 px-4 py-3 text-center text-sm font-medium text-white shadow-lg ${
        raised ? 'bottom-24' : 'bottom-6'
      }`}
    >
      {toast.message}
    </div>
  )
}
