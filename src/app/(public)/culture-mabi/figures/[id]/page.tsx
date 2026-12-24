import { createClient } from '@/lib/supabase/server'
import { Page, Portrait, Retour, Vide } from '@/components/page'
import { notFound } from 'next/navigation'
import ContenuFormatte from '@/components/contenu-formatte'
import ZoomableImage from '@/components/zoomable-image'
import { extraireTexte } from '@/lib/texte'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

function formaterDate(date: string | null) {
  if (!date) return null
  return new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: figure } = await supabase
    .from('figures_mabi')
    .select('nom, biographie, village, photo_url')
    .eq('id', id)
    .single()

  if (!figure) return {}

  const description = figure.biographie
    ? extraireTexte(figure.biographie, 160)
    : `${figure.nom}, grande figure du peuple Mabi${figure.village ? ` originaire de ${figure.village}` : ''}, Kribi, Sud Cameroun.`
  const url = `/culture-mabi/figures/${id}`
  const images = figure.photo_url ? [figure.photo_url] : undefined

  return {
    title: `${figure.nom} — Grande figure Mabi`,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${figure.nom} — Grande figure Mabi`, description, url, type: 'profile', images },
  }
}

export default async function PageFigure({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: figure } = await supabase
    .from('figures_mabi')
    .select('id, nom, photo_url, biographie, date_naissance, date_deces, vivant, village')
    .eq('id', id)
    .single()

  if (!figure) notFound()

  return (
    <Page largeur="moyenne">
      <Retour href="/culture-mabi/figures">Grandes figures Mabi</Retour>
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
        {figure.photo_url ? (
          <ZoomableImage src={figure.photo_url} alt={figure.nom} className="h-44 w-44 flex-shrink-0 rounded-full object-cover sm:h-60 sm:w-60" />
        ) : (
          <Portrait nom={figure.nom} className="h-44 w-44 text-7xl sm:h-60 sm:w-60" />
        )}
        <div className="min-w-0">
          <h1 className="titre-page">{figure.nom}</h1>
          <p className="mt-3 text-lg text-encre/80">
            {[figure.village, figure.vivant ? 'en vie' : 'décédé(e)'].filter(Boolean).join(', ')}
          </p>
          {(figure.date_naissance || figure.date_deces) && (
            <p className="text-lg text-encre/80">
              {formaterDate(figure.date_naissance)}
              {!figure.vivant && figure.date_deces && ` – ${formaterDate(figure.date_deces)}`}
            </p>
          )}
        </div>
      </div>

      {figure.biographie ? (
        <div className="max-w-3xl text-lg"><ContenuFormatte texte={figure.biographie} /></div>
      ) : (
        <Vide icone="conte">Aucune biographie renseignée pour le moment.</Vide>
      )}
    </Page>
  )
}
