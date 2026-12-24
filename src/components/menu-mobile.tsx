'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import { deconnecter } from '@/app/(auth)/actions'
import { estLienActif } from './nav-link'
import Icone from './icone'
import { Portrait } from './page'

type Lien = { href: string; label: string; badge?: number }

export default function MenuMobile({
  liensPublics,
  liensInformations,
  liensGestion,
  connecte,
  prenom,
  avatarUrl,
}: {
  liensPublics: Lien[]
  liensInformations: Lien[]
  liensGestion: Lien[]
  connecte: boolean
  prenom?: string
  avatarUrl?: string
}) {
  const [ouvert, setOuvert] = useState(false)
  const pathname = usePathname()

  // La page ne défile pas derrière le menu ouvert, et Échap le referme.
  useEffect(() => {
    if (!ouvert) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
    const overflowInitial = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflowInitial
      document.removeEventListener('keydown', onKey)
    }
  }, [ouvert])

  const totalBadges = liensInformations.reduce((total, l) => total + (l.badge ?? 0), 0)

  const groupe = (titre: string, liens: Lien[]) =>
    liens.length > 0 && (
      <details className="group border-t border-trait" open={liens.some((l) => estLienActif(pathname, l.href))}>
        <summary className="flex min-h-14 list-none items-center gap-2 text-lg font-medium [&::-webkit-details-marker]:hidden">
          {titre}
          {liens.some((l) => !!l.badge) && <span className="pastille">{totalBadges}</span>}
          <Icone nom="bas" className="ml-auto h-5 w-5 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-3">
          {liens.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOuvert(false)}
              className={`nav-lien justify-between !px-4 ${estLienActif(pathname, l.href) ? 'nav-actif' : ''}`}
            >
              {l.label}
              {!!l.badge && <span className="pastille">{l.badge}</span>}
            </a>
          ))}
        </div>
      </details>
    )

  return (
    <div className="min-[1360px]:hidden">
      <button
        type="button"
        onClick={() => setOuvert(!ouvert)}
        aria-expanded={ouvert}
        className="relative flex min-h-11 items-center gap-2 rounded-full bg-fond-clair px-4 font-medium text-encre"
      >
        {ouvert ? 'Fermer' : 'Menu'}
        <Icone nom={ouvert ? 'fermer' : 'menu'} />
        {!ouvert && totalBadges > 0 && <span className="pastille pastille-vivante absolute -right-1 -top-1.5">{totalBadges}</span>}
      </button>

      {ouvert && createPortal(
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-white px-5 pb-8 pt-2 sm:px-8">
          <nav aria-label="Menu" className="mx-auto max-w-xl">
            {liensPublics.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOuvert(false)}
                aria-current={estLienActif(pathname, l.href) ? 'page' : undefined}
                className={`flex min-h-12 items-center font-display text-2xl font-semibold tracking-tight ${
                  estLienActif(pathname, l.href) ? 'text-primaire-fonce' : ''
                }`}
              >
                {l.label}
              </a>
            ))}

            <div className="mt-4">
              {groupe('Informations', liensInformations)}
              {groupe('Gestion', liensGestion)}
            </div>

            {connecte ? (
              <div className="flex items-center justify-between gap-3 border-t border-trait pt-4">
                <a href="/profil" onClick={() => setOuvert(false)} className="flex min-h-12 items-center gap-3 text-lg font-medium">
                  <Portrait src={avatarUrl} nom={prenom} className="h-11 w-11 text-lg" />
                  {prenom}
                </a>
                <form action={deconnecter}>
                  <button type="submit" className="bouton bouton-secondaire">Déconnexion</button>
                </form>
              </div>
            ) : (
              <div className="grid gap-3 border-t border-trait pt-6 min-[380px]:grid-cols-2">
                <a href="/inscription" onClick={() => setOuvert(false)} className="bouton bouton-primaire">S'inscrire</a>
                <a href="/connexion" onClick={() => setOuvert(false)} className="bouton bouton-secondaire">Connexion</a>
              </div>
            )}
          </nav>
        </div>,
        document.body
      )}
    </div>
  )
}
