import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function SiteFooter() {
  const supabase = await createClient()
  const { data } = await supabase.from('pages_contenu').select('contenu').eq('slug', 'contact').single()
  const c = data?.contenu ?? {}

  return (
    <footer className="pied relative z-10 text-white">
      <svg viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true" className="block h-10 w-full sm:h-16">
        <path d="M0 71V30c120-34 240-34 360 0s240 34 360 0 240-34 360 0 240 34 360 0v41Z" fill="var(--couleur-encre)" />
      </svg>
      <div className="-mt-px bg-encre">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-8 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <a href="/" className="inline-flex items-center gap-3">
              <img src="/logo-assema.jpeg" alt="" className="h-14 w-14 rounded-full object-cover" />
              <span className="font-display text-2xl font-bold tracking-tight">ASSEMA</span>
            </a>
            <p className="mt-4 max-w-sm text-white/80">
              Association des Étudiants Mabi. Un espace communautaire pour connecter, valoriser
              et faire grandir les étudiants Mabi, à Kribi comme dans la diaspora.
            </p>
          </div>

          <nav aria-label="Pied de page" className="grid grid-cols-2 content-start gap-x-4 md:grid-cols-1">
            <a href="/culture-mabi" className="pied-lien">Culture Mabi</a>
            <a href="/projets" className="pied-lien">Projets</a>
            <a href="/bureau-executif" className="pied-lien">Bureau exécutif</a>
            <a href="/partenaires" className="pied-lien">Partenaires</a>
            <a href="/galerie" className="pied-lien">Galerie</a>
            <a href="/forum" className="pied-lien">Forum</a>
          </nav>

          <div>
            <p className="font-display text-xl font-semibold">Nous écrire</p>
            <div className="mb-5 mt-2 space-y-1 text-white/80">
              {c.adresse && <p>{c.adresse}</p>}
              {c.reseaux_sociaux && <p>{c.reseaux_sociaux}</p>}
            </div>
            <a href="/contact" className="bouton bouton-blanc">Nous contacter</a>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col gap-x-6 px-5 pb-8 text-white/80 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p className="order-last pt-2 md:order-first md:pt-0">© {new Date().getFullYear()} ASSEMA Kribi. Tous droits réservés.</p>
          <div className="flex flex-wrap gap-x-6">
            <a href="/confidentialite" className="pied-lien">Confidentialité et propriétés</a>
            <a href="/conditions-utilisation" className="pied-lien">Conditions d'utilisation</a>
            <a href="/confidentialite#credits-photo" className="pied-lien">Crédits photo</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
