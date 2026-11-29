import { useState, type ReactNode } from 'react'

export function Collapsible({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center gap-3 py-3 text-left text-[19px] font-semibold"
      >
        <span aria-hidden className={`text-xs transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
        {title}
      </button>
      {open && <div className="animate-fade-in pb-2">{children}</div>}
    </section>
  )
}
