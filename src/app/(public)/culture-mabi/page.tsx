import { createClient } from '@/lib/supabase/server'
import { Banniere, Photo } from '@/components/banniere'
import Icone from '@/components/icone'
import Reveal from '@/components/reveal'

export const dynamic = 'force-dynamic'

function compter(n: number | null, nom: string) {
  const total = n ?? 0
  return `${total} ${nom}${total > 1 ? 's' : ''}`
}

export default async function PageCultureMabi() {
  const supabase = await createClient()

  const [{ count: nbVillages }, { count: nbFigures }, { count: nbContes }, { count: nbCulinaire }] = await Promise.all([
    supabase.from('villages_mabi').select('id', { count: 'exact', head: true }),
    supabase.from('figures_mabi').select('id', { count: 'exact', head: true }),
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('categorie', 'culture_contes').eq('status', 'published'),
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('categorie', 'culture_culinaire').eq('status', 'published'),
  ])

  const rubriques = [
    {
      href: '/culture-mabi/villages',
      icone: 'village' as const,
      photo: 'lobe-aerienne' as const,
      titre: 'Villages Mabi',
      description: 'Le recensement et la mémoire de nos villages : histoire, chefferie et population.',
      compte: compter(nbVillages, 'village'),
    },
    {
      href: '/culture-mabi/figures',
      icone: 'personne' as const,
      photo: 'lobe-cascade' as const,
      titre: 'Grandes figures Mabi',
      description: 'Les élites, sages et héros qui ont marqué l\'histoire de notre peuple.',
      compte: compter(nbFigures, 'figure'),
    },
    {
      href: '/culture-mabi/contes',
      icone: 'conte' as const,
      photo: 'lobe-pirogue' as const,
      titre: 'Contes & légendes',
      description: 'Le folklore Mabi transmis de génération en génération.',
      compte: compter(nbContes, 'récit'),
    },
    {
      href: '/culture-mabi/culinaire',
      icone: 'cuisine' as const,
      photo: 'lobe-rapides' as const,
      titre: 'Arts culinaires',
      description: 'Recettes, saveurs et traditions culinaires de notre peuple.',
      compte: compter(nbCulinaire, 'article'),
    },
  ]

  return (
    <div>
      <Banniere
        photo="lobe-riviere"
        titre="Culture Mabi"
        intro="Un peuple fier de la côte kribienne. Cet espace est dédié à la préservation et à la transmission de notre histoire, de nos traditions et de notre mémoire collective, pour que chaque jeune Mabi, où qu'il se trouve, puisse se reconnecter à ses racines."
      />

      <section className="feuille">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 pb-20 pt-10 sm:grid-cols-2 sm:gap-6 sm:px-8 sm:pt-16 lg:pb-28">
          {rubriques.map((r, i) => (
            <Reveal key={r.href} delayMs={(i % 2) * 90}>
              <a href={r.href} className="une">
                <Photo nom={r.photo} />
                <div className="relative">
                  <Icone nom={r.icone} className="mb-4 h-10 w-10 text-soleil" />
                  <h2 className="titre-grand">{r.titre}</h2>
                  <p className="mt-3 max-w-md text-lg">{r.description}</p>
                  <p className="mt-4 flex items-center gap-1.5 text-lg font-semibold">
                    {r.compte}
                    <Icone nom="suite" />
                  </p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="banniere banniere-dense banniere-finale !mt-0 flex min-h-[80svh] items-center py-28">
        <div className="banniere-fond">
          <Photo nom="lobe-aerienne" className="banniere-photo" />
        </div>
        <Reveal className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <h2 className="titre-grand max-w-[16ch]">Notre histoire, notre langue, notre patrimoine</h2>
          <p className="mt-6 max-w-2xl text-lg sm:text-xl">
            Le peuple Mabi possède une histoire riche ancrée dans la région de Kribi, marquée par des
            traditions transmises de génération en génération. Danses, rites, gastronomie et savoir-faire
            traditionnels constituent une part importante de notre identité, que l'ASSEMA s'efforce de
            documenter et de faire vivre à travers cette plateforme.
          </p>
        </Reveal>
      </section>
    </div>
  )
}
