import { createClient } from '@/lib/supabase/server'
import { Page, Retour, Rencontre } from '@/components/page'
import { notFound } from 'next/navigation'
import ContenuFormatte from '@/components/contenu-formatte'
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

  const { data: communique } = await supabase
    .from('communiques')
    .select('title, content')
    .eq('id', id)
    .eq('canal_public', true)
    .single()

  if (!communique) return {}

  const description = extraireTexte(communique.content, 160)
  const url = `/communiques/${id}`

  return {
    title: communique.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: communique.title, description, url, type: 'article' },
    twitter: { title: communique.title, description },
  }
}

export default async function PageCommuniquePublic({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: communique } = await supabase
    .from('communiques')
    .select('id, title, content, created_at, date_evenement, lieu_evenement')
    .eq('id', id)
    .eq('canal_public', true)
    .single()

  if (!communique) notFound()

  return (
    <Page largeur="texte">
      <Retour href="/">Accueil</Retour>
      <article>
        <h1 className="titre-page">{communique.title}</h1>
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-encre/75">
          <span className="font-medium text-primaire-fonce">Communiqué du président</span>
          <span>{new Date(communique.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </p>
        <div className="mt-8"><Rencontre date={communique.date_evenement} lieu={communique.lieu_evenement} /></div>
        <div className="mt-8 text-lg">
          <ContenuFormatte texte={communique.content} />
        </div>
      </article>

      <div className="mt-12 border-t border-trait pt-6">
        <BoutonsPartage url={`${process.env.NEXT_PUBLIC_SITE_URL}/communiques/${communique.id}`} titre={communique.title} />
      </div>
    </Page>
  )
}
