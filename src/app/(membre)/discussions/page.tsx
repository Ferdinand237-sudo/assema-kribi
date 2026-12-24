import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { creerForumPrive } from './actions'
import { EnTete, Page, Vide } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageDiscussionsPrivees() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: participations } = await supabase
    .from('forum_prive_participants')
    .select('forum_id')
    .eq('profile_id', user.id)

  const idsParticipe = (participations ?? []).map((p) => p.forum_id)
  const filtre = idsParticipe.length > 0
    ? `created_by.eq.${user.id},id.in.(${idsParticipe.join(',')})`
    : `created_by.eq.${user.id}`

  const [{ data: forums }, { data: profils }] = await Promise.all([
    supabase
      .from('forums_prives')
      .select('id, titre, created_at, created_by, forum_prive_participants(id, profiles(first_name, last_name))')
      .or(filtre)
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, first_name, last_name').neq('id', user.id).order('first_name'),
  ])

  return (
    <Page largeur="texte">
      <EnTete
        titre="Discussions privées"
        intro="Crée une discussion et choisis librement qui peut y participer : elle n'est visible que par les membres ajoutés."
      />
      <div className="space-y-3">
        {forums?.map((f: any) => {
          const autresParticipants = (f.forum_prive_participants ?? [])
            .map((p: any) => p.profiles)
            .filter(Boolean)
          return (
            <a key={f.id} href={`/discussions/${f.id}`} className="ligne-interactive flex-wrap justify-between !gap-y-2">
              <span className="min-w-0">
                <span className="titre-carte block">{f.titre}</span>
                <span className="text-encre/75">
                  {autresParticipants.length > 0
                    ? `Avec ${autresParticipants.map((p: any) => `${p.first_name} ${p.last_name}`).join(', ')}`
                    : "Aucun autre participant pour l'instant"}
                </span>
              </span>
              {f.created_by === user.id && <span className="badge-statut bg-white">Créée par toi</span>}
            </a>
          )
        })}
        {(!forums || forums.length === 0) && <Vide icone="bulle">Aucune discussion privée pour le moment.</Vide>}
      </div>

      <form action={creerForumPrive} className="mt-14 space-y-4 border-t border-trait pt-10">
        <h2 className="titre-section">Nouvelle discussion</h2>
        <div>
          <label htmlFor="titre" className="etiquette">Titre de la discussion</label>
          <input id="titre" name="titre" required className="champ" />
        </div>
        <fieldset>
          <legend className="etiquette">Participants</legend>
          <div className="max-h-64 overflow-y-auto rounded-3xl border border-[#8CA0B5] px-4 py-2">
            {profils?.map((p) => (
              <label key={p.id} className="choix">
                <input type="checkbox" name="participantIds" value={p.id} />
                {p.first_name} {p.last_name}
              </label>
            ))}
            {(!profils || profils.length === 0) && <p className="py-2 text-encre/75">Aucun autre membre pour l'instant.</p>}
          </div>
        </fieldset>
        <button type="submit" className="bouton bouton-primaire">Créer la discussion</button>
      </form>
    </Page>
  )
}
