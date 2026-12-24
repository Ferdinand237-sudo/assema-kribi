import { createClient } from '@/lib/supabase/server'
import Reveal from '@/components/reveal'
import SceneKribi from '@/components/scene-kribi'
import { Portrait, TitreSection, Vide, Vignette } from '@/components/page'
import { extraireTexte } from '@/lib/texte'

const LABELS_CATEGORIE_CULTURE: Record<string, string> = {
  culture_contes: 'Contes & légendes Mabi',
  culture_culinaire: 'Arts culinaires Mabi',
}

export default async function PageAccueil() {
  const supabase = await createClient()

  const [
    { data: projets },
    { data: articles },
    { data: communiques },
    { data: talentsEpingles },
    { data: annoncesPartenaires },
    { data: albumsRecents },
    { data: villagesRecents },
    { data: figuresRecentes },
  ] = await Promise.all([
    supabase
      .from('projets')
      .select('id, titre, description, created_at, projet_medias(url)')
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('articles')
      .select('id, title, content, published_at, categorie, commission_id, commissions(nom)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(4),
    supabase
      .from('communiques')
      .select('id, title, content, created_at')
      .eq('canal_public', true)
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('talents_mis_en_avant')
      .select('ordre, profiles!talents_mis_en_avant_profile_id_fkey(id, first_name, last_name, filiere, avatar_url)')
      .order('ordre')
      .limit(4),
    supabase
      .from('annonces_partenaires')
      .select('id, title, content, image_url, created_at, partenaires(nom)')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('galerie_albums')
      .select('id, nom, galerie_medias(id, url, type)')
      .order('created_at', { ascending: false })
      .limit(1),
    supabase
      .from('villages_mabi')
      .select('id, nom, village_medias(url)')
      .order('created_at', { ascending: false })
      .limit(2),
    supabase
      .from('figures_mabi')
      .select('id, nom, photo_url')
      .order('created_at', { ascending: false })
      .limit(2),
  ])

  const dernierAlbum = albumsRecents?.[0] ?? null
  const mediasRecents = (dernierAlbum?.galerie_medias ?? []).slice(0, 6)

  // Complète avec des talents automatiques si moins de 4 épinglés
  const idsEpingles = new Set((talentsEpingles ?? []).map((t: any) => t.profiles?.id))
  let talents = (talentsEpingles ?? []).map((t: any) => t.profiles).filter(Boolean)

  if (talents.length < 4) {
    const { data: automatiques } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, filiere, competences, avatar_url, profile_privacy!inner(show_competences)')
      .eq('profile_privacy.show_competences', true)
      .not('competences', 'is', null)
      .limit(8)

    const complement = (automatiques ?? []).filter((p: any) => !idsEpingles.has(p.id))
    talents = [...talents, ...complement].slice(0, 4)
  }

  const actualites = [
    ...(articles ?? []).map((a) => ({
      id: `article-${a.id}`,
      href: `/articles/${a.id}`,
      titre: a.title,
      extrait: extraireTexte(a.content, 140),
      date: a.published_at,
      source: a.categorie === 'commission'
        ? ((a.commissions as unknown as { nom: string } | null)?.nom ?? 'Commission')
        : (LABELS_CATEGORIE_CULTURE[a.categorie] ?? 'Culture Mabi'),
    })),
    ...(communiques ?? []).map((c) => ({
      id: `communique-${c.id}`,
      href: `/communiques/${c.id}`,
      titre: c.title,
      extrait: extraireTexte(c.content, 140),
      date: c.created_at,
      source: 'Communiqué du président',
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4)

  const patrimoine = [
    ...(villagesRecents ?? []).map((v: any) => ({
      id: v.id, href: `/culture-mabi/villages/${v.id}`, nom: v.nom, type: 'Village', src: v.village_medias?.[0]?.url, icone: 'village' as const,
    })),
    ...(figuresRecentes ?? []).map((f: any) => ({
      id: f.id, href: `/culture-mabi/figures/${f.id}`, nom: f.nom, type: 'Grande figure', src: f.photo_url, icone: 'personne' as const,
    })),
  ]

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-fond-clair">
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-[21rem] pt-12 sm:px-8 sm:pt-16 lg:pb-[19rem] lg:pt-20">
          <h1 className="arrivee-douce max-w-[11ch] font-display text-[clamp(2.9rem,1.7rem+5.4vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.045em]">
            Association des Étudiants Mabi
          </h1>
          <p className="arrivee-douce mt-6 max-w-md text-lg sm:text-xl" style={{ animationDelay: '120ms' }}>
            Un espace communautaire pour connecter, valoriser et faire grandir les étudiants Mabi, à Kribi comme dans la diaspora.
          </p>
          <div className="arrivee-douce mt-8 flex flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
            <a href="/inscription" className="bouton bouton-encre">Rejoindre l'association</a>
            <a href="/a-propos" className="bouton bouton-blanc">En savoir plus</a>
          </div>
        </div>
        <SceneKribi className="absolute inset-x-0 bottom-0 h-[20rem] w-full lg:h-[34rem]" />
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-5 py-14 sm:px-8 lg:space-y-28 lg:py-20">
        <section className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <h2 className="titre-section">Actualités récentes</h2>
            <p className="mt-4 max-w-md text-lg text-encre/75">
              L'ASSEMA fédère les étudiants originaires de la communauté Mabi autour de projets culturels,
              éducatifs et communautaires.
            </p>
          </div>
          {actualites.length > 0 ? (
            <div>
              {actualites.map((a, i) => (
                <Reveal key={a.id} delayMs={i * 80}>
                  <a href={a.href} className={`carte-interactive py-6 ${i === 0 ? '!pt-0 lg:!pt-2' : 'border-t border-trait'}`}>
                    <h3 className="titre-carte sm:!text-2xl">{a.titre}</h3>
                    <p className="mt-2 text-encre/80">{a.extrait}...</p>
                    <p className="mt-3 flex flex-wrap gap-x-4 text-encre/70">
                      <span className="font-medium text-primaire-fonce">{a.source}</span>
                      {a.date && <span>{new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
                    </p>
                  </a>
                </Reveal>
              ))}
            </div>
          ) : (
            <Vide icone="conte">Aucune actualité pour le moment.</Vide>
          )}
        </section>

        <section>
          <TitreSection titre="Projets réalisés" lien={{ href: '/projets', label: 'Tous les projets' }} />
          {projets && projets.length > 0 ? (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {projets.map((p: any, i) => (
                <Reveal key={p.id} delayMs={i * 80}>
                  <a href={`/projets/${p.id}`} className="carte-interactive">
                    <Vignette src={p.projet_medias?.[0]?.url} icone="projet" className="aspect-[4/3]" />
                    <h3 className="titre-carte mt-4">{p.titre}</h3>
                    <p className="mt-1.5 line-clamp-2 text-encre/75">{extraireTexte(p.description ?? '', 160)}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          ) : (
            <Vide icone="projet">Aucun projet publié pour le moment. Revenez bientôt !</Vide>
          )}
        </section>
      </div>

      {patrimoine.length > 0 && (
        <section className="bg-primaire">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-16 lg:py-20">
            <div>
              <h2 className="titre-section">Notre patrimoine</h2>
              <p className="mb-6 mt-4 max-w-md text-lg">Villages et grandes figures de la communauté Mabi, récemment ajoutés.</p>
              <a href="/culture-mabi" className="bouton bouton-encre">Découvrir la culture Mabi</a>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {patrimoine.map((x, i) => (
                <Reveal key={`${x.type}-${x.id}`} delayMs={i * 80}>
                  <a href={x.href} className="group block">
                    <Vignette src={x.src} icone={x.icone} className={`aspect-square ${x.icone === 'personne' ? '!rounded-full' : ''}`} />
                    <h3 className="mt-3 text-lg font-semibold leading-snug group-hover:underline">{x.nom}</h3>
                    <p>{x.type}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl space-y-20 px-5 py-14 sm:px-8 lg:space-y-28 lg:py-20">
        <section>
          <TitreSection titre="Talents à découvrir" />
          {talents.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
              {talents.map((t: any, i: number) => (
                <Reveal key={t.id} delayMs={i * 80}>
                  <a href={`/membres/${t.id}`} className="carte-interactive text-center">
                    <Portrait src={t.avatar_url} nom={t.first_name} className="mx-auto h-28 w-28 text-5xl sm:h-36 sm:w-36" />
                    <h3 className="mt-4 text-lg font-semibold leading-snug">{t.first_name} {t.last_name}</h3>
                    <p className="text-encre/75">{t.filiere}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          ) : (
            <Vide icone="personne">Les profils des étudiants apparaîtront ici au fur et à mesure des inscriptions.</Vide>
          )}
        </section>

        {dernierAlbum && mediasRecents.length > 0 && (
          <section>
            <TitreSection titre="Activités récentes" lien={{ href: '/galerie', label: 'Toute la galerie' }} />
            <a href={`/galerie/${dernierAlbum.id}`} aria-label={`Voir l'album ${dernierAlbum.nom}`} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {mediasRecents.slice(0, 5).map((m: any, i: number) => (
                <div key={m.id} className={`vignette ${i === 0 && mediasRecents.length > 3 ? 'col-span-2 row-span-2' : 'aspect-square'}`}>
                  {m.type === 'video' ? (
                    <video src={m.url} muted className="h-full w-full object-cover" />
                  ) : (
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
              ))}
            </a>
            <p className="mt-4 text-encre/75">Quelques images de « {dernierAlbum.nom} », notre dernier souvenir en date.</p>
          </section>
        )}

        {annoncesPartenaires && annoncesPartenaires.length > 0 && (
          <section>
            <TitreSection titre="Actualités de nos partenaires" lien={{ href: '/partenaires', label: 'Tous nos partenaires' }} />
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {annoncesPartenaires.map((an: any, i: number) => (
                <Reveal key={an.id} delayMs={i * 80}>
                  <a href={`/partenaires/annonces/${an.id}`} className="carte-interactive">
                    <Vignette src={an.image_url} icone="partenaire" className="aspect-[4/3]" />
                    <h3 className="titre-carte mt-4">{an.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-encre/75">{extraireTexte(an.content, 160)}</p>
                    <p className="mt-2 font-medium text-primaire-fonce">{an.partenaires?.nom}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
