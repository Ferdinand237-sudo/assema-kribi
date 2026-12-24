import { createClient } from '@/lib/supabase/server'
import { deconnecter } from '@/app/(auth)/actions'
import CoquilleEntete from './coquille-entete'
import MenuMobile from './menu-mobile'
import NavDropdown from './nav-dropdown'
import NavLink from './nav-link'
import Icone from './icone'
import { Portrait } from './page'

const LIENS_PUBLICS_BASE = [
  { href: '/', label: 'Accueil' },
  { href: '/bureau-executif', label: 'Bureau' },
  { href: '/culture-mabi', label: 'Culture Mabi' },
  { href: '/partenaires', label: 'Partenaires' },
  { href: '/galerie', label: 'Galerie' },
]

const LIEN_FORUM = { href: '/forum', label: 'Forum' }

const LIENS_PUBLICS_FIN = [
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
]

// Correspondance module -> route de gestion. On ajoute une ligne ici
// à chaque nouveau module construit.
const ROUTES_GESTION: Record<string, { href: string; label: string }> = {
  partenaires: { href: '/gestion/partenaires', label: 'Gérer les partenaires' },
  galerie: { href: '/gestion/galerie', label: 'Gérer la galerie' },
  culture_villages: { href: '/gestion/villages-mabi', label: 'Gérer les villages Mabi' },
  culture_figures: { href: '/gestion/figures-mabi', label: 'Gérer les grandes figures' },
  projets: { href: '/gestion/projets', label: 'Gérer les projets' },
  talents: { href: '/gestion/talents', label: 'Épingler des talents' },
}

export const dynamic = 'force-dynamic'

export default async function SiteHeader() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile: any = null
  let messagesNonLus = 0
  let communiquesNonLus = 0
  let estRedacteur = false
  let estAdminOuPresident = false
  let modulesGeres: string[] = []

  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, role')
      .eq('id', user.id)
      .single()
    profile = data

    if (profile) {
      estAdminOuPresident = ['admin', 'president'].includes(profile.role)

      const [{ count: nbMessages }, { count: nbCommuniques }, { data: commissionsMembre }, { data: gestions }] = await Promise.all([
        supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('receiver_id', user.id)
          .eq('read', false),
        supabase
          .from('communique_destinataires')
          .select('id', { count: 'exact', head: true })
          .eq('profile_id', user.id)
          .eq('read', false),
        supabase.from('commission_members').select('id').eq('profile_id', user.id).limit(1),
        supabase.from('gestionnaires_module').select('module').eq('profile_id', user.id),
      ])

      messagesNonLus = nbMessages ?? 0
      communiquesNonLus = nbCommuniques ?? 0
      estRedacteur = estAdminOuPresident || (commissionsMembre?.length ?? 0) > 0
      modulesGeres = (gestions ?? []).map((g: any) => g.module)
    }
  }

  // Menu "Informations" : messagerie, communiqués, rédaction
  const liensInformations = user
    ? [
        { href: '/messagerie', label: 'Messagerie', badge: messagesNonLus },
        { href: '/discussions', label: 'Discussions privées' },
        { href: '/communiques', label: 'Communiqués', badge: communiquesNonLus },
        ...(estRedacteur ? [{ href: '/redaction', label: 'Rédaction' }] : []),
      ]
    : []
  const badgeInformations = messagesNonLus + communiquesNonLus

  // Menu "Gestion" : administration + tous les modules délégués
  const liensModules = estAdminOuPresident
    ? Object.values(ROUTES_GESTION)
    : modulesGeres.filter((m) => ROUTES_GESTION[m]).map((m) => ROUTES_GESTION[m])

  const liensGestion = [
    ...(estAdminOuPresident
        ? [
            { href: '/admin', label: 'Administration' },
            { href: '/admin/delegations', label: 'Délégations' },
        ]
        : []),
    ...liensModules,
    ]

  // Le forum n'est accessible qu'aux membres connectés (échanges internes) ;
  // "À propos" vient juste après, qu'il soit affiché ou non.
  const liensPublics = [
    ...LIENS_PUBLICS_BASE,
    ...(user ? [LIEN_FORUM] : []),
    ...LIENS_PUBLICS_FIN,
  ]

  return (
    <CoquilleEntete>
      <div className="mx-auto flex h-full max-w-[88rem] items-center justify-between gap-3 px-5 sm:px-8">
        <a href="/" className="flex min-h-11 flex-shrink-0 items-center gap-2.5">
          <img src="/logo-assema.jpeg" alt="" className="h-11 w-11 rounded-full object-cover" />
          <span className="font-display text-xl font-bold tracking-tight">ASSEMA</span>
        </a>

        <nav aria-label="Navigation principale" className="hidden items-center min-[1360px]:flex">
          {liensPublics.map((l) => (
            <NavLink key={l.href} href={l.href} className="nav-lien" activeClassName="nav-actif">
              {l.label}
            </NavLink>
          ))}

          <NavDropdown label="Informations" items={liensInformations} badgeTotal={badgeInformations} />
          <NavDropdown label="Gestion" items={liensGestion} />
        </nav>

        <div className="hidden items-center gap-1 min-[1360px]:flex">
          {user && profile ? (
            <>
              <a href="/profil" className="nav-lien gap-2 !pl-1.5 font-medium">
                <Portrait src={profile.avatar_url} nom={profile.first_name} className="h-8 w-8" />
                <span className="max-w-24 truncate">{profile.first_name}</span>
              </a>
              <form action={deconnecter}>
                <button type="submit" aria-label="Déconnexion" title="Déconnexion" className="nav-lien w-11 justify-center">
                  <Icone nom="sortie" />
                </button>
              </form>
            </>
          ) : (
            <>
              <a href="/connexion" className="nav-lien">Connexion</a>
              <a href="/inscription" className="bouton bouton-primaire bouton-petit">
                S'inscrire
              </a>
            </>
          )}
        </div>

        <MenuMobile
          liensPublics={liensPublics}
          liensInformations={liensInformations}
          liensGestion={liensGestion}
          connecte={!!user}
          prenom={profile?.first_name}
          avatarUrl={profile?.avatar_url}
        />
      </div>
    </CoquilleEntete>
  )
}
