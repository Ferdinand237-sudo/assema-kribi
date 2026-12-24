'use client'

import { useState, useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { estLienActif } from './nav-link'
import Icone from './icone'

type Item = { href: string; label: string; badge?: number }

export default function NavDropdown({
  label,
  items,
  badgeTotal,
}: {
  label: string
  items: Item[]
  badgeTotal?: number
}) {
  const [ouvert, setOuvert] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const contientLienActif = items.some((it) => estLienActif(pathname, it.href))

  useEffect(() => {
    function fermerSiExterieur(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOuvert(false)
    }
    document.addEventListener('mousedown', fermerSiExterieur)
    return () => document.removeEventListener('mousedown', fermerSiExterieur)
  }, [])

  if (items.length === 0) return null

  return (
    <div className="relative" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOuvert(false)}>
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={() => setOuvert(!ouvert)}
        className={`nav-lien gap-1.5 ${contientLienActif ? 'nav-actif' : ''}`}
      >
        {label}
        {!!badgeTotal && <span className="pastille pastille-vivante">{badgeTotal}</span>}
        <Icone nom="bas" className={`h-4 w-4 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
      </button>

      {ouvert && (
        <div className="absolute right-0 top-full z-50 mt-2 min-w-[260px] rounded-3xl bg-white p-2 shadow-[0_18px_50px_-12px_rgb(22_35_63/0.35)]">
          {items.map((it) => (
            <a
              key={it.href}
              href={it.href}
              onClick={() => setOuvert(false)}
              className={`nav-lien justify-between !px-4 ${estLienActif(pathname, it.href) ? 'nav-actif' : ''}`}
            >
              {it.label}
              {!!it.badge && <span className="pastille">{it.badge}</span>}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
