import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { envoyerMessage } from '../actions'
import ZoomableImage from '@/components/zoomable-image'
import MessagerieFil from '@/components/messagerie-fil'
import { Alerte, Portrait } from '@/components/page'
import Icone from '@/components/icone'

export const dynamic = 'force-dynamic'

export default async function PageConversation({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ erreur?: string }>
}) {
  const { id: autreId } = await params
  const { erreur } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: autreProfil } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, avatar_url, allow_messages')
    .eq('id', autreId)
    .single()

  if (!autreProfil) notFound()

  await supabase
    .from('messages')
    .update({ read: true })
    .eq('sender_id', autreId)
    .eq('receiver_id', user.id)
    .eq('read', false)

  const { data: messages } = await supabase
    .from('messages')
    .select('id, sender_id, content, created_at')
    .or(`and(sender_id.eq.${user.id},receiver_id.eq.${autreId}),and(sender_id.eq.${autreId},receiver_id.eq.${user.id})`)
    .order('created_at', { ascending: true })

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-5 pb-4 pt-3 sm:px-8">
        <div className="flex items-center gap-3 border-b border-trait pb-3">
          <a href="/messagerie" aria-label="Toutes les conversations" className="-ml-2 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full hover:bg-fond-clair">
            <Icone nom="retour" />
          </a>
          {autreProfil.avatar_url ? (
            <ZoomableImage src={autreProfil.avatar_url} alt="" className="h-12 w-12 flex-shrink-0 rounded-full object-cover" />
          ) : (
            <Portrait nom={autreProfil.first_name} />
          )}
          <div className="min-w-0">
            <h1 className="titre-carte truncate">{autreProfil.first_name} {autreProfil.last_name}</h1>
            <a href={`/membres/${autreId}`} className="font-medium text-primaire-fonce hover:underline">Voir le profil</a>
          </div>
        </div>

        {erreur === 'refuse' && (
          <div className="mt-4"><Alerte type="erreur">Ce membre n'accepte pas les messages privés pour le moment.</Alerte></div>
        )}

        {autreProfil.allow_messages ? (
          <MessagerieFil messages={messages ?? []} userId={user.id} autreId={autreId} envoyerMessage={envoyerMessage} />
        ) : (
          <>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto py-3">
              {messages?.map((m) => {
                const estMoi = m.sender_id === user.id
                return (
                  <div key={m.id} className={`flex ${estMoi ? 'justify-end' : 'justify-start'}`}>
                    <div className={`bulle ${estMoi ? 'bulle-moi' : 'bulle-autre'}`}>
                      <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      <p className={`mt-1 text-right text-sm ${estMoi ? 'text-white/85' : 'text-encre/70'}`}>
                        {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                )
              })}
              {(!messages || messages.length === 0) && (
                <p className="py-10 text-center text-encre/75">Aucun message pour l'instant.</p>
              )}
            </div>
            <p className="border-t border-trait pt-4 text-encre/75">Ce membre n'accepte pas les messages privés.</p>
          </>
        )}
      </div>
    </div>
  )
}
