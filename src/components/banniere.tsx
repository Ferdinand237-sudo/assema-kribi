import type { ReactNode } from 'react'
import type { NomPhoto } from '@/lib/photos'
import { Retour } from './page'

/** Photo de la région, en deux tailles. Décorative par défaut. */
export function Photo({ nom, alt = '', prioritaire = false, className = '' }: { nom: NomPhoto; alt?: string; prioritaire?: boolean; className?: string }) {
  return (
    <img
      src={`/photos/${nom}-1920.webp`}
      srcSet={`/photos/${nom}-900.webp 900w, /photos/${nom}-1920.webp 1920w`}
      sizes="100vw"
      alt={alt}
      loading={prioritaire ? 'eager' : 'lazy'}
      fetchPriority={prioritaire ? 'high' : undefined}
      className={className}
    />
  )
}

/**
 * Ouverture en pleine image des grandes pages. Elle passe sous l'en-tête du site,
 * transparent tant qu'on n'a pas défilé (voir coquille-entete.tsx : y déclarer la page).
 */
export function Banniere({ titre, intro, retour, photo }: { titre: ReactNode; intro?: ReactNode; retour?: { href: string; label: string }; photo: NomPhoto }) {
  return (
    <section className="banniere flex min-h-[26rem] items-end pt-28 sm:min-h-[30rem] lg:min-h-[34rem]">
      <div className="banniere-fond">
        <Photo nom={photo} prioritaire className="banniere-photo" />
      </div>
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24">
        {retour && <Retour href={retour.href} clair>{retour.label}</Retour>}
        <h1 className="titre-geant arrivee-douce max-w-[16ch]">{titre}</h1>
        {intro && <p className="arrivee-douce mt-5 max-w-2xl text-lg sm:text-xl" style={{ animationDelay: '140ms' }}>{intro}</p>}
      </div>
    </section>
  )
}
