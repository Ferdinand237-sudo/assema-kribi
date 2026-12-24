import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { marquerCommuniqueLu } from './actions'
import ContenuFormatte from '@/components/contenu-formatte'
import { EnTete, Page, Rencontre, Vide } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageCommuniques() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: communiques } = await supabase
    .from('communiques')
    .select('id, title, content, created_at, date_evenement, lieu_evenement, canal_public, canal_bureau, commissions(nom), communique_destinataires(id, profile_id, read)')
    .order('created_at', { ascending: false })

  return (
    <Page largeur="texte">
      <EnTete titre="Communiqués" />
      <div className="space-y-4">
        {communiques?.map((c: any) => {
          const destinataire = (c.communique_destinataires ?? []).find((d: any) => d.profile_id === user.id)
          const nonLu = destinataire && !destinataire.read
          const source = c.canal_public
            ? 'Public'
            : c.canal_bureau
            ? 'Bureau exécutif'
            : c.commissions?.nom
            ? `Commission ${c.commissions.nom}`
            : 'Message ciblé'

          return (
            <article key={c.id} className="cadre">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-encre/75">
                  <span className="font-medium text-primaire-fonce">{source}</span>, le {new Date(c.created_at).toLocaleDateString('fr-FR')}
                </p>
                {nonLu && <span className="pastille !px-3">Nouveau</span>}
              </div>
              <h2 className="titre-carte mt-1">{c.title}</h2>
              <Rencontre date={c.date_evenement} lieu={c.lieu_evenement} />
              <ContenuFormatte texte={c.content} />

              {nonLu && (
                <form action={marquerCommuniqueLu} className="mt-3">
                  <input type="hidden" name="destinataireId" value={destinataire.id} />
                  <button type="submit" className="bouton bouton-secondaire bouton-petit">Marquer comme lu</button>
                </form>
              )}
            </article>
          )
        })}
        {(!communiques || communiques.length === 0) && <Vide icone="courrier">Aucun communiqué pour le moment.</Vide>}
      </div>
    </Page>
  )
}
