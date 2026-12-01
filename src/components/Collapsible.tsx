import { useState, type ReactNode, type Ref } from 'react'

/**
 * Expandable section: a real button with aria-expanded, so it works with Tab + Enter/Space.
 * R3-03: `size="sm"` for sections inside the result page. R3-04: `open` / `onOpenChange` let Home's
 * "Saved (N)" shortcut open the Saved visits list; `buttonRef` lets it move focus to the heading.
 */
export function Collapsible({
  title,
  children,
  defaultOpen = false,
  size = 'lg',
  open: openProp,
  onOpenChange,
  buttonRef,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  size?: 'lg' | 'sm'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  buttonRef?: Ref<HTMLButtonElement>
}) {
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const toggle = () => {
    setOpenState(!open)
    onOpenChange?.(!open)
  }
  return (
    <section>
      <button
        ref={buttonRef}
        onClick={toggle}
        aria-expanded={open}
        className={`flex min-h-11 w-full items-center gap-3 text-left font-semibold ${size === 'sm' ? 'py-2 text-[16px]' : 'py-3 text-[19px]'}`}
      >
        <span aria-hidden className={`text-xs transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
        {title}
      </button>
      {open && <div className="animate-fade-in pb-2">{children}</div>}
    </section>
  )
}
