'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

// Pages qui s'ouvrent sur une grande photo : l'en-tête y est transparent tant qu'on est en haut.
const PAGES_EN_IMAGE = new Set([
  '/', '/a-propos', '/bureau-executif', '/contact', '/galerie', '/partenaires', '/projets', '/culture-mabi',
  '/culture-mabi/villages', '/culture-mabi/figures', '/culture-mabi/contes', '/culture-mabi/culinaire',
])

export default function CoquilleEntete({ children }: { children: ReactNode }) {
  const enImage = PAGES_EN_IMAGE.has(usePathname())
  const [defile, setDefile] = useState(false)

  useEffect(() => {
    const suivre = () => setDefile(window.scrollY > 40)
    suivre()
    window.addEventListener('scroll', suivre, { passive: true })
    return () => window.removeEventListener('scroll', suivre)
  }, [])

  return (
    <header className={`entete sticky top-0 z-50 h-16 ${enImage && !defile ? 'entete-transparent' : ''}`}>
      {children}
    </header>
  )
}
