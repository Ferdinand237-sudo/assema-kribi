import { createClient } from '@/lib/supabase/server'
import { Page, Portrait, TitreSection, Vide, Vignette } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Icone from '@/components/icone'
import Reveal from '@/components/reveal'
import { extraireTexte } from '@/lib/texte'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Nos partenaires',
  description: "Les partenaires de l'ASSEMA à Kribi et dans le Sud Cameroun : institutions, entreprises et acteurs locaux qui soutiennent la jeunesse Mabi.",
  alternates: { canonical: '/partenaires' },
}

export default async function PagePartenaires() {
  const supabase = await createClient()

  const [{ data: partenaires }, { data: annonces }] = await Promise.all([
    supabase.from('partenaires').select('id, nom, logo_url, description, lien').order('created_at', { ascending: false }),
    supabase
      .from('annonces_partenaires')
      .select('id, title, content, image_url, created_at, partenaires(nom)')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(6),
  ])

  return (
    <Page banniere={<Banniere photo="lobe-pirogue" titre="Nos partenaires" intro="Celles et ceux qui avancent avec les étudiants Mabi." />}>
      {partenaires && partenaires.length > 0 ? (
        <div className="mb-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {partenaires.map((p, i) => {
            const contenu = (
              <>
                {p.logo_url ? (
                  <img src={p.logo_url} alt="" className="h-20 w-20 flex-shrink-0 rounded-2xl bg-white object-contain p-2" />
                ) : (
                  <Portrait nom={p.nom} className="h-20 w-20 !bg-white text-3xl" />
                )}
                <span className="min-w-0">
                  <span className="titre-carte flex items-center gap-2">
                    {p.nom}
                    {p.lien && <Icone nom="externe" className="h-4 w-4 text-primaire-fonce" />}
                  </span>
                  {p.description && <span className="mt-1 block text-encre/75">{p.description}</span>}
                </span>
              </>
            )
            return (
              <Reveal key={p.id} delayMs={(i % 3) * 80}>
                {p.lien ? (
                  <a href={p.lien} target="_blank" rel="noopener noreferrer" className="ligne-interactive h-full">{contenu}</a>
                ) : (
                  <div className="ligne-interactive h-full hover:!bg-fond-clair/60">{contenu}</div>
                )}
              </Reveal>
            )
          })}
        </div>
      ) : (
        <div className="mb-20"><Vide icone="partenaire">Aucun partenaire à afficher pour le moment.</Vide></div>
      )}

      {annonces && annonces.length > 0 && (
        <section>
          <TitreSection titre="Actualités de nos partenaires" />
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {annonces.map((a: any) => (
              <a key={a.id} href={`/partenaires/annonces/${a.id}`} className="carte-interactive">
                <Vignette src={a.image_url} icone="partenaire" className="aspect-[4/3]" />
                <h3 className="titre-carte mt-4">{a.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-encre/75">{extraireTexte(a.content, 160)}</p>
                <p className="mt-2 font-medium text-primaire-fonce">{a.partenaires?.nom}</p>
              </a>
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}
