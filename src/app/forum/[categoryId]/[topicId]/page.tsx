import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { repondreSujet } from '../../actions'
import ForumFil from '@/components/forum-fil'
import { EnTete, Page } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageSujet({
  params,
}: {
  params: Promise<{ categoryId: string; topicId: string }>
}) {
  const { categoryId, topicId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: sujet } = await supabase
    .from('forum_topics')
    .select('id, title, profiles(first_name, last_name)')
    .eq('id', topicId)
    .single()

  if (!sujet) notFound()

  const { data: messages, error: erreurMessages } = await supabase
    .from('forum_posts')
    .select(
      'id, content, created_at, author_id, profiles(first_name, last_name, avatar_url), message_cite:forum_posts!reply_to_id(id, content, profiles(first_name, last_name))'
    )
    .eq('topic_id', topicId)
    .order('created_at', { ascending: true })

  if (erreurMessages) {
    console.error('Erreur chargement messages du forum :', erreurMessages)
  }

  return (
    <Page largeur="texte">
      <EnTete
        titre={sujet.title}
        intro={`Lancé par ${(sujet.profiles as any)?.first_name} ${(sujet.profiles as any)?.last_name}`}
        retour={{ href: `/forum/${categoryId}`, label: 'Retour à la catégorie' }}
      />
      <ForumFil
        messages={(messages ?? []) as any}
        topicId={topicId}
        categoryId={categoryId}
        repondreSujet={repondreSujet}
      />
    </Page>
  )
}
