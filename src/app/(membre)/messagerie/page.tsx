import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { EnTete, Page, Portrait, Vide } from '@/components/page'

export const dynamic = 'force-dynamic'

function formaterDateConversation(date: string) {
  const d = new Date(date)
  const maintenant = new Date()
  if (d.toDateString() === maintenant.toDateString()) {
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  }
  const hier = new Date(maintenant)
  hier.setDate(hier.getDate() - 1)
  if (d.toDateString() === hier.toDateString()) return 'Hier'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

export default async function PageMessagerie() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: messages } = await supabase
    .from('messages')
    .select('id, sender_id, receiver_id, content, read, created_at')
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const conversationsMap = new Map<string, { dernierMessage: any; nonLus: number }>()

  for (const m of messages ?? []) {
    const autreId = m.sender_id === user.id ? m.receiver_id : m.sender_id
    if (!conversationsMap.has(autreId)) {
      conversationsMap.set(autreId, { dernierMessage: m, nonLus: 0 })
    }
    if (m.receiver_id === user.id && !m.read) {
      conversationsMap.get(autreId)!.nonLus += 1
    }
  }

  const autreIds = Array.from(conversationsMap.keys())
  const { data: profils } = autreIds.length > 0
    ? await supabase.from('profiles').select('id, first_name, last_name, avatar_url').in('id', autreIds)
    : { data: [] as any[] }

  const conversations = autreIds
    .map((id) => {
      const profil = profils?.find((p) => p.id === id)
      const info = conversationsMap.get(id)!
      return { id, profil, ...info }
    })
    .sort((a, b) => new Date(b.dernierMessage.created_at).getTime() - new Date(a.dernierMessage.created_at).getTime())

  return (
    <Page largeur="texte">
      <EnTete titre="Messagerie" />
      {conversations.length > 0 ? (
        <div className="space-y-3">
          {conversations.map((c) => (
            <a key={c.id} href={`/messagerie/${c.id}`} className={`ligne-interactive ${c.nonLus > 0 ? '!bg-fond-clair' : ''}`}>
              <Portrait src={c.profil?.avatar_url} nom={c.profil?.first_name} className="h-14 w-14 !bg-white text-xl" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-lg font-semibold">{c.profil?.first_name} {c.profil?.last_name}</span>
                  <span className="flex-shrink-0 text-sm text-encre/75">{formaterDateConversation(c.dernierMessage.created_at)}</span>
                </span>
                <span className="flex items-center justify-between gap-3">
                  <span className={`truncate ${c.nonLus > 0 ? 'font-medium' : 'text-encre/75'}`}>{c.dernierMessage.content}</span>
                  {c.nonLus > 0 && (
                    <span className="pastille pastille-vivante flex-shrink-0" aria-label={`${c.nonLus} non lu${c.nonLus > 1 ? 's' : ''}`}>{c.nonLus}</span>
                  )}
                </span>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <Vide icone="bulle">Aucune conversation pour le moment. Va sur le profil d'un membre pour lui envoyer un message.</Vide>
      )}
    </Page>
  )
}
