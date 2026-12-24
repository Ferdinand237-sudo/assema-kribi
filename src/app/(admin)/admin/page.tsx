import { requireAdminOuPresident } from '@/lib/auth/guards'
import Icone from '@/components/icone'
import { EnTete, Page } from '@/components/page'

export const dynamic = 'force-dynamic'

const LIENS = [
  { href: '/admin/commissions', titre: 'Commissions', description: 'Créer et gérer les commissions' },
  { href: '/admin/membres', titre: 'Membres & rôles', description: 'Gérer les rôles et le bureau' },
  { href: '/admin/articles', titre: 'Articles à valider', description: 'Approuver ou rejeter' },
  { href: '/admin/communiques', titre: 'Communiqués & diffusion', description: 'Rédiger et diffuser un communiqué' },
  { href: '/admin/delegations', titre: 'Délégations', description: 'Désigner des gestionnaires de section' },
  { href: '/admin/contenu-pages', titre: 'Contenu des pages', description: 'Éditer À propos et Contact' },
]

export default async function PageAdminDashboard() {
  const { supabase, profile } = await requireAdminOuPresident()

  const compte = (table: string, filtre?: (q: any) => any) => {
    let requete = supabase.from(table).select('id', { count: 'exact', head: true })
    if (filtre) requete = filtre(requete)
    return requete
  }

  const [
    { count: nbMembres },
    { count: nbArticlesPublies },
    { count: nbArticlesAttente },
    { count: nbProjets },
    { count: nbCommissions },
    { count: nbCommuniques },
    { count: nbSujetsForum },
    { count: nbMessagesPrives },
    { count: nbAlbums },
    { count: nbPartenaires },
  ] = await Promise.all([
    compte('profiles'),
    compte('articles', (q) => q.eq('status', 'published')),
    compte('articles', (q) => q.eq('status', 'pending')),
    compte('projets'),
    compte('commissions'),
    compte('communiques'),
    compte('forum_topics'),
    compte('messages'),
    compte('galerie_albums'),
    compte('partenaires'),
  ])

  const statistiques = [
    { label: 'Membres', valeur: nbMembres ?? 0 },
    { label: 'Articles publiés', valeur: nbArticlesPublies ?? 0 },
    { label: 'Articles en attente', valeur: nbArticlesAttente ?? 0, alerte: (nbArticlesAttente ?? 0) > 0 },
    { label: 'Projets réalisés', valeur: nbProjets ?? 0 },
    { label: 'Commissions', valeur: nbCommissions ?? 0 },
    { label: 'Communiqués envoyés', valeur: nbCommuniques ?? 0 },
    { label: 'Sujets du forum', valeur: nbSujetsForum ?? 0 },
    { label: 'Messages privés', valeur: nbMessagesPrives ?? 0 },
    { label: 'Albums galerie', valeur: nbAlbums ?? 0 },
    { label: 'Partenaires', valeur: nbPartenaires ?? 0 },
  ]

  return (
    <Page largeur="moyenne">
      <EnTete
        titre={`Espace ${profile.role === 'admin' ? 'administrateur' : 'président'}`}
        intro={`Connecté en tant que ${profile.first_name} ${profile.last_name}`}
      />

      <div className="mb-14 grid gap-3 sm:grid-cols-2">
        {LIENS.map((l) => (
          <a key={l.href} href={l.href} className="ligne-interactive justify-between">
            <span className="min-w-0">
              <span className="titre-carte block">{l.titre}</span>
              <span className="mt-1 block text-encre/75">{l.description}</span>
            </span>
            <Icone nom="suite" className="h-5 w-5 text-primaire-fonce" />
          </a>
        ))}
      </div>

      <h2 className="titre-section mb-4">Statistiques du site</h2>
      <dl className="grid gap-x-12 sm:grid-cols-2">
        {statistiques.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-4 border-b border-trait py-3">
            <dt>{s.label}</dt>
            <dd className={`font-display text-2xl font-semibold ${s.alerte ? 'rounded-full bg-soleil px-4' : ''}`}>{s.valeur}</dd>
          </div>
        ))}
      </dl>
    </Page>
  )
}
