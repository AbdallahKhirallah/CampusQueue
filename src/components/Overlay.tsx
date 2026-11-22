import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Renders above the current screen but inside the phone frame (see AppShell's #overlay-root). */
export function Overlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const root = document.getElementById('overlay-root')
  if (!root) return null
  return createPortal(
    <div className="pointer-events-auto absolute inset-0">
      <div className="animate-fade-in absolute inset-0 bg-black/30" onClick={onClose} aria-hidden />
      {children}
    </div>,
    root,
  )
}

export function BottomSheet({
  children,
  onClose,
  label,
}: {
  children: ReactNode
  onClose: () => void
  label: string
}) {
  return (
    <Overlay onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="animate-sheet-up absolute inset-x-0 bottom-0 max-h-[85%] overflow-y-auto rounded-t-3xl bg-white px-6 pt-3 pb-8 shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-300" />
        {children}
      </div>
    </Overlay>
  )
}
