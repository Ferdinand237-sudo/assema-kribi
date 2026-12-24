import { createClient } from '@/lib/supabase/server'
import { EnTete, Page } from '@/components/page'
import GalerieMedias from '@/components/galerie-medias'
import { notFound } from 'next/navigation'
import ContenuFormatte from '@/components/contenu-formatte'
import { extraireTexte } from '@/lib/texte'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: projet } = await supabase
    .from('projets')
    .select('titre, description')
    .eq('id', id)
    .single()

  if (!projet) return {}

  const description = projet.description
    ? extraireTexte(projet.description, 160)
    : `Projet réalisé par l'ASSEMA, l'association des étudiants Mabi de Kribi.`
  const url = `/projets/${id}`

  return {
    title: projet.titre,
    description,
    alternates: { canonical: url },
    openGraph: { title: projet.titre, description, url, type: 'article' },
  }
}

export default async function PageProjet({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: projet } = await supabase
    .from('projets')
    .select('id, titre, description, resultats, projet_medias(id, url, type)')
    .eq('id', id)
    .single()

  if (!projet) notFound()

  return (
    <Page>
      <EnTete titre={projet.titre} retour={{ href: '/projets', label: 'Tous les projets' }} />
      {projet.projet_medias?.length > 0 && <GalerieMedias medias={projet.projet_medias} alt={projet.titre} />}
      <div className="max-w-3xl space-y-10 text-lg">
        {projet.description && <ContenuFormatte texte={projet.description} />}
        {projet.resultats && (
          <section>
            <h2 className="titre-section mb-3">Résultats et impacts</h2>
            <ContenuFormatte texte={projet.resultats} />
          </section>
        )}
      </div>
    </Page>
  )
}
