import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { envoyerMessagePrive, ajouterParticipant, retirerParticipant } from '../actions'
import DiscussionPriveeFil from '@/components/discussion-privee-fil'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageDiscussionPrivee({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: forumId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: forum } = await supabase
    .from('forums_prives')
    .select('id, titre, created_by, profiles(first_name, last_name)')
    .eq('id', forumId)
    .single()

  if (!forum) notFound()

  const { data: participants } = await supabase
    .from('forum_prive_participants')
    .select('id, profile_id, profiles(id, first_name, last_name)')
    .eq('forum_id', forumId)

  const estCreateur = forum.created_by === user.id
  const estParticipant = (participants ?? []).some((p: any) => p.profile_id === user.id)
  if (!estCreateur && !estParticipant) redirect('/discussions')

  const { data: messages } = await supabase
    .from('forum_prive_messages')
    .select('id, author_id, content, created_at, profiles(first_name, last_name)')
    .eq('forum_id', forumId)
    .order('created_at', { ascending: true })

  let profilsAAjouter: { id: string; first_name: string | null; last_name: string | null }[] = []
  if (estCreateur) {
    const idsExclus = [user.id, ...(participants ?? []).map((p: any) => p.profile_id)]
    const { data } = await supabase
      .from('profiles')
      .select('id, first_name, last_name')
      .not('id', 'in', `(${idsExclus.join(',')})`)
      .order('first_name')
    profilsAAjouter = data ?? []
  }

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-5 pb-4 pt-3 sm:px-8">
        <div className="mb-2 border-b border-trait pb-3">
          <Retour href="/discussions">Discussions privées</Retour>
          <h1 className="titre-carte !text-2xl">{forum.titre}</h1>
          <p className="mt-1 text-encre/75">
            Créée par {(forum as any).profiles?.first_name} {(forum as any).profiles?.last_name}
            {participants && participants.length > 0 && (
              <>, avec {(participants as any[]).map((p) => `${p.profiles?.first_name} ${p.profiles?.last_name}`).join(', ')}</>
            )}
          </p>

          {estCreateur && (
            <details>
              <summary className="action">Gérer les participants</summary>
              <div className="cadre max-h-[40dvh] overflow-y-auto !py-3">
                {(participants ?? []).map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">{p.profiles?.first_name} {p.profiles?.last_name}</span>
                    <form action={retirerParticipant}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="forumId" value={forumId} />
                      <button type="submit" className="action action-danger">Retirer</button>
                    </form>
                  </div>
                ))}
                {profilsAAjouter.length > 0 && (
                  <form action={ajouterParticipant} className="flex items-center gap-2 pt-2">
                    <input type="hidden" name="forumId" value={forumId} />
                    <select name="profileId" required aria-label="Membre à ajouter" className="champ min-w-0 flex-1">
                      {profilsAAjouter.map((p) => (
                        <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                      ))}
                    </select>
                    <button type="submit" className="bouton bouton-secondaire">Ajouter</button>
                  </form>
                )}
              </div>
            </details>
          )}
        </div>

        <DiscussionPriveeFil
          messages={(messages ?? []) as any}
          userId={user.id}
          forumId={forumId}
          envoyerMessagePrive={envoyerMessagePrive}
        />
      </div>
    </div>
  )
}
