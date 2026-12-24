import { createClient } from '@/lib/supabase/server'
import { Page } from '@/components/page'
import { Banniere } from '@/components/banniere'
import ListeArticles from '@/components/liste-articles'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contes & légendes Mabi',
  description: "Contes, légendes et folklore transmis de génération en génération au sein du peuple Mabi, Kribi, Sud Cameroun.",
  alternates: { canonical: '/culture-mabi/contes' },
}

export default async function PageContesLegendes() {
  const supabase = await createClient()

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, content, cover_image_url, published_at, profiles!articles_author_id_fkey(first_name, last_name)')
    .eq('categorie', 'culture_contes')
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <Page banniere={<Banniere photo="lobe-pirogue" titre="Contes et légendes Mabi" intro="Le folklore et les récits transmis de génération en génération." retour={{ href: '/culture-mabi', label: 'Culture Mabi' }} />}>
      <ListeArticles articles={articles} icone="conte" vide="Aucun conte publié pour le moment." />
    </Page>
  )
}
