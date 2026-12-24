import { createClient } from '@/lib/supabase/server'
import { Page, Vide, Vignette } from '@/components/page'
import { Banniere } from '@/components/banniere'
import { extraireTexte } from '@/lib/texte'
import Reveal from '@/components/reveal'

export const dynamic = 'force-dynamic'

export default async function PageProjets() {
  const supabase = await createClient()

  const { data: projets } = await supabase
    .from('projets')
    .select('id, titre, description, projet_medias(url)')
    .order('created_at', { ascending: false })

  return (
    <Page banniere={<Banniere photo="lobe-riviere" titre="Projets réalisés" intro="Ce que l'ASSEMA a mené à bien, sur le terrain et avec ses membres." />}>
      {projets && projets.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {projets.map((p: any, i: number) => (
            <Reveal key={p.id} delayMs={(i % 3) * 80}>
              <a href={`/projets/${p.id}`} className="carte-interactive">
                <Vignette src={p.projet_medias?.[0]?.url} icone="projet" className="aspect-[4/3]" />
                <h2 className="titre-carte mt-4">{p.titre}</h2>
                {p.description && <p className="mt-1.5 line-clamp-3 text-encre/75">{extraireTexte(p.description, 160)}</p>}
              </a>
            </Reveal>
          ))}
        </div>
      ) : (
        <Vide icone="projet">Aucun projet publié pour le moment.</Vide>
      )}
    </Page>
  )
}
