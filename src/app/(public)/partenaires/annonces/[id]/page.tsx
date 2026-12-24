import { createClient } from '@/lib/supabase/server'
import { Page, Retour } from '@/components/page'
import { notFound } from 'next/navigation'
import ContenuFormatte from '@/components/contenu-formatte'
import ZoomableImage from '@/components/zoomable-image'
import BoutonsPartage from '@/components/boutons-partage'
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

  const { data: annonce } = await supabase
    .from('annonces_partenaires')
    .select('title, content, image_url')
    .eq('id', id)
    .eq('status', 'published')
    .single()

  if (!annonce) return {}

  const description = extraireTexte(annonce.content, 160)
  const url = `/partenaires/annonces/${id}`
  const images = annonce.image_url ? [annonce.image_url] : undefined

  return {
    title: annonce.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: annonce.title, description, url, type: 'article', images },
    twitter: { title: annonce.title, description, images },
  }
}

export default async function PageAnnoncePartenaire({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: annonce } = await supabase
    .from('annonces_partenaires')
    .select('id, title, content, image_url, created_at, partenaires(nom, lien)')
    .eq('id', id)
    .eq('status', 'published')
    .single()

  if (!annonce) notFound()

  return (
    <Page largeur="texte">
      <Retour href="/partenaires">Nos partenaires</Retour>
      <article>
        <h1 className="titre-page">{annonce.title}</h1>
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-encre/75">
          <span className="font-medium text-primaire-fonce">{(annonce.partenaires as any)?.nom}</span>
          <span>{new Date(annonce.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </p>
        {annonce.image_url && (
          <ZoomableImage src={annonce.image_url} alt="" className="mt-8 aspect-[16/9] w-full rounded-[2rem] object-cover" />
        )}
        <div className="mt-8 text-lg">
          <ContenuFormatte texte={annonce.content} />
        </div>
      </article>

      <div className="mt-12 border-t border-trait pt-6">
        <BoutonsPartage url={`${process.env.NEXT_PUBLIC_SITE_URL}/partenaires/annonces/${annonce.id}`} titre={annonce.title} />
      </div>
    </Page>
  )
}
