import { createClient } from '@/lib/supabase/server'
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
      titre: 'Villages Mabi',
      description: 'Le recensement et la mémoire de nos villages : histoire, chefferie et population.',
      compte: compter(nbVillages, 'village'),
    },
    {
      href: '/culture-mabi/figures',
      icone: 'personne' as const,
      titre: 'Grandes figures Mabi',
      description: 'Les élites, sages et héros qui ont marqué l\'histoire de notre peuple.',
      compte: compter(nbFigures, 'figure'),
    },
    {
      href: '/culture-mabi/contes',
      icone: 'conte' as const,
      titre: 'Contes & légendes',
      description: 'Le folklore Mabi transmis de génération en génération.',
      compte: compter(nbContes, 'récit'),
    },
    {
      href: '/culture-mabi/culinaire',
      icone: 'cuisine' as const,
      titre: 'Arts culinaires',
      description: 'Recettes, saveurs et traditions culinaires de notre peuple.',
      compte: compter(nbCulinaire, 'article'),
    },
  ]

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-primaire">
        <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-soleil sm:h-[26rem] sm:w-[26rem] lg:right-[6%] lg:top-16 lg:h-[34rem] lg:w-[34rem]" />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-28 sm:px-8 lg:pb-24 lg:pt-24">
          <h1 className="max-w-[8ch] font-display text-[clamp(3.25rem,2rem+6vw,7rem)] font-bold leading-[0.92] tracking-[-0.045em]">Culture Mabi</h1>
          <p className="mt-6 max-w-xl text-lg sm:text-xl">
            Un peuple fier de la côte kribienne. Cet espace est dédié à la préservation et à la
            transmission de notre histoire, de nos traditions et de notre mémoire collective,
            pour que chaque jeune Mabi, où qu'il se trouve, puisse se reconnecter à ses racines.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-16">
        {rubriques.map((r, i) => (
          <Reveal key={r.href} delayMs={i * 60}>
            <a
              href={r.href}
              className={`carte-interactive !grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1 py-8 sm:gap-x-8 lg:grid-cols-[auto_1.1fr_1.4fr_auto] ${i > 0 ? 'border-t border-trait' : ''}`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-fond-clair text-primaire-fonce sm:h-20 sm:w-20">
                <Icone nom={r.icone} className="h-8 w-8 sm:h-10 sm:w-10" />
              </span>
              <h2 className="titre-section">{r.titre}</h2>
              <p className="col-start-2 text-lg text-encre/80 lg:col-start-3">{r.description}</p>
              <p className="col-start-2 flex items-center gap-1 font-medium text-primaire-fonce lg:col-start-4">
                {r.compte}
                <Icone nom="suite" />
              </p>
            </a>
          </Reveal>
        ))}
      </section>

      <section className="bg-fond-clair">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <h2 className="titre-section">Notre histoire, notre langue, notre patrimoine</h2>
          <p className="text-lg">
            Le peuple Mabi possède une histoire riche ancrée dans la région de Kribi, marquée par des
            traditions transmises de génération en génération. Danses, rites, gastronomie et savoir-faire
            traditionnels constituent une part importante de notre identité, que l'ASSEMA s'efforce de
            documenter et de faire vivre à travers cette plateforme.
          </p>
        </div>
      </section>
    </div>
  )
}
