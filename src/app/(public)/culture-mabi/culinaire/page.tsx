import { createClient } from '@/lib/supabase/server'
import { Page } from '@/components/page'
import { Banniere } from '@/components/banniere'
import ListeArticles from '@/components/liste-articles'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Arts culinaires Mabi',
  description: "Recettes, crevettes et traditions culinaires du peuple Mabi de Kribi, Sud Cameroun.",
  alternates: { canonical: '/culture-mabi/culinaire' },
}

export default async function PageArtsCulinaires() {
  const supabase = await createClient()

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, content, cover_image_url, published_at, profiles!articles_author_id_fkey(first_name, last_name)')
    .eq('categorie', 'culture_culinaire')
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <Page banniere={<Banniere photo="lobe-rapides" titre="Arts culinaires Mabi" intro="Recettes, saveurs et traditions culinaires de notre peuple." retour={{ href: '/culture-mabi', label: 'Culture Mabi' }} />}>
      <ListeArticles articles={articles} icone="cuisine" vide="Aucun article culinaire publié pour le moment." />
    </Page>
  )
}
