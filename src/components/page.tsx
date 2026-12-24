import type { ReactNode } from 'react'
import Icone, { type NomIcone } from './icone'

const LARGEURS = {
  etroite: 'max-w-2xl',
  texte: 'max-w-3xl',
  moyenne: 'max-w-5xl',
  large: 'max-w-7xl',
}

/** Cadre commun des pages : mêmes marges et même alignement partout. */
export function Page({ largeur = 'large', banniere, children }: { largeur?: keyof typeof LARGEURS; banniere?: ReactNode; children: ReactNode }) {
  const contenu = (
    <div className={`mx-auto w-full px-5 pb-20 sm:px-8 ${banniere ? 'pt-12 sm:pt-16' : 'pt-8 sm:pt-12'} ${LARGEURS[largeur]}`}>{children}</div>
  )
  if (!banniere) return contenu
  return (
    <>
      {banniere}
      <div className="feuille">{contenu}</div>
    </>
  )
}

export function Retour({ href, clair = false, children }: { href: string; clair?: boolean; children: ReactNode }) {
  return (
    <a href={href} className={`-ml-1.5 mb-3 inline-flex min-h-11 items-center gap-1 font-medium hover:underline ${clair ? 'text-white' : 'text-primaire-fonce'}`}>
      <Icone nom="retour" />
      {children}
    </a>
  )
}

export function EnTete({
  titre,
  intro,
  retour,
  action,
}: {
  titre: ReactNode
  intro?: ReactNode
  retour?: { href: string; label: string }
  action?: ReactNode
}) {
  return (
    <div className="mb-10 sm:mb-14">
      {retour && <Retour href={retour.href}>{retour.label}</Retour>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titre-page">{titre}</h1>
        {action}
      </div>
      {intro && <p className="mt-4 max-w-2xl text-lg text-encre/75">{intro}</p>}
    </div>
  )
}

/** Titre de section avec, à droite, le lien vers la page complète. */
export function TitreSection({ titre, lien }: { titre: string; lien?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <h2 className="titre-section">{titre}</h2>
      {lien && (
        <a href={lien.href} className="inline-flex min-h-11 items-center gap-1 font-medium text-primaire-fonce hover:underline">
          {lien.label}
          <Icone nom="suite" />
        </a>
      )}
    </div>
  )
}

/** Image de carte, ou aplat avec icône quand il n'y a pas de photo. */
export function Vignette({ src, icone, className = '' }: { src?: string | null; icone: NomIcone; className?: string }) {
  return (
    <div className={`vignette ${className}`}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-primaire">
          <Icone nom={icone} className="h-14 w-14" />
        </div>
      )}
    </div>
  )
}

/** Portrait rond, comme le blason. L'initiale remplace la photo absente. */
export function Portrait({ src, nom, className = 'h-12 w-12 text-lg' }: { src?: string | null; nom?: string | null; className?: string }) {
  return src ? (
    <img src={src} alt="" loading="lazy" className={`flex-shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span aria-hidden="true" className={`flex flex-shrink-0 items-center justify-center rounded-full bg-fond-clair font-display font-semibold text-primaire-fonce ${className}`}>
      {nom?.trim()?.[0]?.toUpperCase() ?? '?'}
    </span>
  )
}

export function Vide({ icone, children }: { icone: NomIcone; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-fond-clair/60 px-6 py-14 text-center text-encre/75">
      <Icone nom={icone} className="h-10 w-10 text-primaire" />
      <p className="max-w-md">{children}</p>
    </div>
  )
}

export function Alerte({ type, children }: { type: 'succes' | 'erreur'; children: ReactNode }) {
  return (
    <p role={type === 'erreur' ? 'alert' : 'status'} className={`confirmation-douce badge-${type} mb-6 rounded-2xl px-5 py-3.5`}>
      {children}
    </p>
  )
}

/** Date et lieu d'une rencontre annoncée par un communiqué. */
export function Rencontre({ date, lieu }: { date?: string | null; lieu?: string | null }) {
  if (!date && !lieu) return null
  return (
    <p className="my-4 flex flex-wrap gap-x-6 gap-y-2 rounded-2xl bg-soleil px-5 py-3.5 font-medium text-encre">
      {date && (
        <span className="flex items-center gap-2">
          <Icone nom="calendrier" />
          {new Date(date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
      {lieu && (
        <span className="flex items-center gap-2">
          <Icone nom="lieu" />
          {lieu}
        </span>
      )}
    </p>
  )
}
