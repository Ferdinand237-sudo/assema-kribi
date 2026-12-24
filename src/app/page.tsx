import { createClient } from '@/lib/supabase/server'
import Reveal from '@/components/reveal'
import Icone from '@/components/icone'
import { Photo } from '@/components/banniere'
import { TitreSection, Vide, Vignette } from '@/components/page'
import type { NomPhoto } from '@/lib/photos'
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
      .limit(6),
    supabase
      .from('articles')
      .select('id, title, content, published_at, categorie, commission_id, cover_image_url, commissions(nom)')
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
      image: a.cover_image_url as string | null,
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
      image: null,
      extrait: extraireTexte(c.content, 140),
      date: c.created_at,
      source: 'Communiqué du président',
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4)

  const [aLaUne, ...autresActualites] = actualites
  const dateLongue = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  // Les chapitres de la culture Mabi : une photo publiée par l'association si elle existe,
  // sinon une vue de la région.
  const photoVillage = (villagesRecents ?? []).map((v: any) => v.village_medias?.[0]?.url).find(Boolean)
  const photoFigure = (figuresRecentes ?? []).map((f: any) => f.photo_url).find(Boolean)
  const couverture = (categorie: string) => (articles ?? []).find((a) => a.categorie === categorie && a.cover_image_url)?.cover_image_url

  const chapitres: { href: string; titre: string; texte: string; lien: string; image?: string | null; photo: NomPhoto; ton: string }[] = [
    {
      href: '/culture-mabi/villages',
      titre: 'Nos villages',
      texte: "L'histoire, la chefferie et la vie de chaque village de la côte, racontées et situées sur la carte.",
      lien: 'Explorer les villages',
      image: photoVillage,
      photo: 'lobe-riviere',
      ton: 'bg-encre text-white',
    },
    {
      href: '/culture-mabi/figures',
      titre: 'Nos grandes figures',
      texte: "Les élites, sages et héros qui ont marqué l'histoire de notre peuple.",
      lien: 'Rencontrer les figures',
      image: photoFigure,
      photo: 'lobe-cascade',
      ton: 'bg-primaire-fonce text-white',
    },
    {
      href: '/culture-mabi/contes',
      titre: 'Nos contes et légendes',
      texte: 'Le folklore Mabi, transmis de génération en génération, à lire et à faire lire.',
      lien: 'Lire les contes',
      image: couverture('culture_contes'),
      photo: 'lobe-pirogue',
      ton: 'bg-soleil text-encre',
    },
    {
      href: '/culture-mabi/culinaire',
      titre: 'Nos saveurs',
      texte: 'Recettes et traditions culinaires de notre peuple, pour retrouver le goût de la maison partout.',
      lien: 'Goûter nos recettes',
      image: couverture('culture_culinaire'),
      photo: 'lobe-rapides',
      ton: 'bg-fond-clair text-encre',
    },
  ]

  const MANIFESTE =
    "Nous sommes les étudiants d'un peuple fier de la côte kribienne. Ici, nous gardons vivantes son histoire et sa langue, nous nous entraidons dans nos études et nous bâtissons des projets pour les nôtres."

  return (
    <div>
      {/* Ouverture : les chutes de la Lobé, là où la rivière tombe dans la mer */}
      <section className="banniere flex min-h-[max(38rem,100svh)] items-end pt-28">
        <div className="banniere-fond">
          <Photo nom="lobe-aerienne" prioritaire className="banniere-photo" />
        </div>
        <div className="mx-auto w-full max-w-7xl px-5 pb-24 sm:px-8 lg:pb-28">
          <h1 className="titre-geant titre-heros">
            <span className="ligne"><span>Association</span></span>{' '}
            <span className="ligne"><span>des Étudiants Mabi</span></span>
          </h1>
          <div className="mt-6 flex flex-col gap-7 lg:mt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <p className="arrivee-douce max-w-xl text-lg sm:text-xl" style={{ animationDelay: '450ms' }}>
              Un espace communautaire pour connecter, valoriser et faire grandir les étudiants Mabi, à Kribi comme dans la diaspora.
            </p>
            <div className="arrivee-douce flex flex-shrink-0 flex-wrap gap-3" style={{ animationDelay: '600ms' }}>
              <a href="/inscription" className="bouton bouton-soleil">Rejoindre l'association</a>
              <a href="#manifeste" className="bouton bouton-verre">Découvrir</a>
            </div>
          </div>
        </div>
      </section>

      <section id="manifeste" className="feuille scroll-mt-10">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-40">
          <p className="manifeste">
            {MANIFESTE.split(' ').map((mot, i, mots) => (
              <span key={i} style={{ '--i': i / mots.length } as React.CSSProperties}>{mot} </span>
            ))}
          </p>
          <Reveal className="mt-10">
            <a href="/a-propos" className="bouton bouton-primaire">Découvrir l'ASSEMA</a>
          </Reveal>
        </div>
      </section>

      {/* Culture Mabi : des chapitres qui se posent les uns sur les autres */}
      <section className="mx-auto max-w-7xl px-3 pb-20 sm:px-8 lg:pb-28">
        <Reveal className="px-2 pb-10 sm:px-0 lg:pb-14">
          <h2 className="titre-grand max-w-[14ch]">Voyage au cœur de la culture Mabi</h2>
        </Reveal>
        <div className="pile">
          {chapitres.map((c) => (
            <article key={c.href} className={`chapitre ${c.ton}`}>
              <a href={c.href} className="group grid h-full grid-rows-[1fr_auto] md:grid-cols-2 md:grid-rows-1">
                <div className="overflow-hidden md:order-2">
                  {c.image ? (
                    <img src={c.image} alt="" loading="lazy" className="chapitre-image" />
                  ) : (
                    <Photo nom={c.photo} className="chapitre-image" />
                  )}
                </div>
                <div className="flex flex-col gap-3 p-6 sm:p-10 md:justify-between lg:p-14">
                  <h3 className="titre-grand">{c.titre}</h3>
                  <div>
                  <p className="max-w-md text-lg lg:text-xl">{c.texte}</p>
                  <span className="mt-3 inline-flex min-h-11 items-center gap-2 text-lg font-semibold underline-offset-4 group-hover:underline">
                    {c.lien}
                    <Icone nom="suite" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </span>
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:pb-32">
        <TitreSection titre="Les nouvelles de l'association" />
        {aLaUne ? (
          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
            <Reveal>
              <a href={aLaUne.href} className="une group">
                {aLaUne.image ? <img src={aLaUne.image} alt="" loading="lazy" /> : <Photo nom="lobe-cascade" />}
                <div className="relative">
                  <h3 className="titre-section">{aLaUne.titre}</h3>
                  <p className="mt-3 line-clamp-3 max-w-xl text-lg">{aLaUne.extrait}...</p>
                  <p className="mt-4 flex flex-wrap gap-x-4">
                    <span className="font-semibold">{aLaUne.source}</span>
                    {aLaUne.date && <span>{dateLongue(aLaUne.date)}</span>}
                  </p>
                </div>
              </a>
            </Reveal>
            {autresActualites.length > 0 && (
              <div className="flex flex-col justify-between">
                {autresActualites.map((a, i) => (
                  <Reveal key={a.id} delayMs={i * 90} className={i > 0 ? 'border-t border-trait' : ''}>
                    <a href={a.href} className={`carte-interactive flex-1 py-7 ${i === 0 ? 'lg:!pt-0' : ''}`}>
                      <h3 className="titre-carte sm:!text-2xl">{a.titre}</h3>
                      <p className="mt-2 line-clamp-2 text-encre/80">{a.extrait}...</p>
                      <p className="mt-3 flex flex-wrap gap-x-4 text-encre/70">
                        <span className="font-medium text-primaire-fonce">{a.source}</span>
                        {a.date && <span>{dateLongue(a.date)}</span>}
                      </p>
                    </a>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Vide icone="conte">Aucune actualité pour le moment.</Vide>
        )}
      </section>

      <section className="overflow-hidden bg-encre py-20 text-white lg:py-28">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
          <Reveal>
            <h2 className="titre-grand max-w-[13ch]">Des idées devenues projets</h2>
          </Reveal>
          <a href="/projets" className="bouton bouton-verre">Tous les projets</a>
        </div>
        {projets && projets.length > 0 ? (
          <div className="defile mt-10 lg:mt-14" tabIndex={0} role="region" aria-label="Projets réalisés, à faire défiler">
            {projets.map((p: any, i) => (
              <Reveal key={p.id} delayMs={Math.min(i, 3) * 90} className="defile-carte">
                <a href={`/projets/${p.id}`} className="carte-interactive">
                  <Vignette src={p.projet_medias?.[0]?.url} icone="projet" className="aspect-[4/5] !bg-white/10" />
                  <h3 className="titre-carte mt-5 !text-2xl">{p.titre}</h3>
                  <p className="mt-2 line-clamp-2 text-white/80">{extraireTexte(p.description ?? '', 160)}</p>
                </a>
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mx-auto mt-8 max-w-7xl px-5 text-lg text-white/80 sm:px-8">Aucun projet publié pour le moment. Revenez bientôt !</p>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-2 lg:items-end">
          <Reveal><h2 className="titre-grand max-w-[12ch]">Des talents à découvrir</h2></Reveal>
          <p className="max-w-lg text-lg text-encre/80 lg:justify-self-end">
            Ils étudient, créent, entreprennent. Visite leur profil, écris-leur, avance avec eux.
          </p>
        </div>
        {talents.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {talents.map((t: any, i: number) => (
              <Reveal key={t.id} delayMs={i * 90} className={i % 2 ? 'lg:mt-12' : ''}>
                <a href={`/membres/${t.id}`} className={`talent ${t.avatar_url ? '' : ['bg-primaire-fonce', 'bg-encre', 'bg-primaire-fonce', 'bg-encre'][i % 4]}`}>
                  {t.avatar_url ? (
                    <img src={t.avatar_url} alt="" loading="lazy" />
                  ) : (
                    <span aria-hidden="true" className="talent-initiale">{t.first_name?.trim()?.[0]?.toUpperCase() ?? '?'}</span>
                  )}
                  <div className="relative">
                    <h3 className="titre-carte">{t.first_name} {t.last_name}</h3>
                    <p>{t.filiere}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        ) : (
          <Vide icone="personne">Les profils des étudiants apparaîtront ici au fur et à mesure des inscriptions.</Vide>
        )}
      </section>

      {dernierAlbum && mediasRecents.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:pb-32">
          <TitreSection titre="Nos derniers souvenirs" lien={{ href: '/galerie', label: 'Toute la galerie' }} />
          <a href={`/galerie/${dernierAlbum.id}`} aria-label={`Voir l'album ${dernierAlbum.nom}`} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {mediasRecents.slice(0, 5).map((m: any, i: number) => (
              <Reveal key={m.id} delayMs={i * 70} className={i === 0 && mediasRecents.length > 3 ? 'col-span-2 row-span-2' : ''}>
                <div className="vignette aspect-square">
                  {m.type === 'video' ? (
                    <video src={m.url} muted className="h-full w-full object-cover" />
                  ) : (
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
              </Reveal>
            ))}
          </a>
          <p className="mt-4 text-encre/75">Quelques images de « {dernierAlbum.nom} ».</p>
        </section>
      )}

      {annoncesPartenaires && annoncesPartenaires.length > 0 && (
        <section className="bg-fond-clair py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <TitreSection titre="Avec nos partenaires" lien={{ href: '/partenaires', label: 'Tous nos partenaires' }} />
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {annoncesPartenaires.map((an: any, i: number) => (
                <Reveal key={an.id} delayMs={i * 90} className={annoncesPartenaires.length === 1 ? 'sm:col-span-full' : ''}>
                  <a href={`/partenaires/annonces/${an.id}`} className={`carte-interactive ${annoncesPartenaires.length === 1 ? 'md:!grid md:grid-cols-2 md:items-center md:gap-12' : ''}`}>
                    <Vignette src={an.image_url} icone="partenaire" className="aspect-[3/2] !bg-white" />
                    <div className="mt-5">
                      <h3 className="titre-carte sm:!text-2xl">{an.title}</h3>
                      <p className="mt-2 line-clamp-3 text-encre/80">{extraireTexte(an.content, 160)}</p>
                      <p className="mt-3 font-medium text-primaire-fonce">{an.partenaires?.nom}</p>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="banniere banniere-dense banniere-finale !mt-0 flex min-h-[90svh] items-center py-28">
        <div className="banniere-fond">
          <Photo nom="lobe-pirogue" className="banniere-photo" />
        </div>
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <Reveal>
            <h2 className="titre-geant max-w-[11ch]">Monte à bord avec nous</h2>
            <p className="mt-6 max-w-lg text-lg sm:text-xl">
              Étudiant Mabi à Kribi ou ailleurs, ta place est ici. Crée ton profil et retrouve les tiens.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/inscription" className="bouton bouton-soleil">Rejoindre l'association</a>
              <a href="/contact" className="bouton bouton-verre">Nous écrire</a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
