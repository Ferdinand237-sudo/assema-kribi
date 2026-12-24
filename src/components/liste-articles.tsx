import Reveal from '@/components/reveal'
import { Vide, Vignette } from '@/components/page'
import type { NomIcone } from '@/components/icone'
import { extraireTexte } from '@/lib/texte'

/** Liste des articles publiés d'une rubrique culturelle : le plus récent en grand. */
export default function ListeArticles({ articles, icone, vide }: { articles: any[] | null; icone: NomIcone; vide: string }) {
  if (!articles || articles.length === 0) return <Vide icone={icone}>{vide}</Vide>

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a, i) => {
        const enGrand = i === 0 && articles.length !== 2 && articles.length !== 3
        return (
          <Reveal key={a.id} delayMs={(i % 3) * 80} className={enGrand ? 'sm:col-span-full' : ''}>
            <a href={`/articles/${a.id}`} className={`carte-interactive ${enGrand ? 'lg:!grid lg:grid-cols-2 lg:items-center lg:gap-12' : ''}`}>
              <Vignette src={a.cover_image_url} icone={icone} className="aspect-[4/3]" />
              <div className="mt-4">
                <h2 className={enGrand ? 'titre-section' : 'titre-carte'}>{a.title}</h2>
                <p className="mt-2 line-clamp-3 text-encre/80">{extraireTexte(a.content, 160)}</p>
                <p className="mt-3 text-encre/70">
                  Par {a.profiles?.first_name} {a.profiles?.last_name}, le {new Date(a.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </a>
          </Reveal>
        )
      })}
    </div>
  )
}
