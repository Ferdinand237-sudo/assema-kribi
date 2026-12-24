import { requireAdminOuPresident } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierCommunique } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierCommunique({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireAdminOuPresident()

  const [{ data: commissions }, { data: communique }] = await Promise.all([
    supabase.from('commissions').select('id, nom'),
    supabase
      .from('communiques')
      .select('id, title, content, date_evenement, lieu_evenement, canal_public, canal_bureau, canal_commission_id, canal_groupe_cible, criteres_ciblage')
      .eq('id', id)
      .single(),
  ])

  if (!communique) notFound()

  const criteres = (communique.criteres_ciblage ?? {}) as { niveau_etude?: string; filiere?: string; commission_id?: string }
  const dateEvenementLocale = communique.date_evenement
    ? new Date(communique.date_evenement).toISOString().slice(0, 16)
    : ''

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin/communiques">Communiqués & diffusion</Retour>
      <h1 className="titre-section mb-8">Modifier le communiqué</h1>

      <form action={modifierCommunique} className="cadre space-y-4">
        <input type="hidden" name="communiqueId" value={communique.id} />
        <label className="block">
          <span className="etiquette">Titre</span>
          <input name="title" defaultValue={communique.title} required className="champ" />
        </label>
        <EditeurFormatte name="content" defaultValue={communique.content} etiquette="Contenu" rows={5} required />

        <div className="space-y-3 border-t border-trait pt-5">
          <p className="font-medium">Rencontre liée (optionnel)</p>
          <p className="text-sm text-encre/75">Si ce communiqué annonce un évènement, indique la date et le lieu pour qu'ils soient bien visibles.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date_evenement" className="etiquette">Date de l'évènement</label>
              <input id="date_evenement" name="date_evenement" type="datetime-local" defaultValue={dateEvenementLocale} className="champ" />
            </div>
            <div>
              <label htmlFor="lieu_evenement" className="etiquette">Lieu</label>
              <input id="lieu_evenement" name="lieu_evenement" defaultValue={communique.lieu_evenement ?? ''} placeholder="ex : Salle des fêtes de Kribi" className="champ" />
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-trait pt-5">
          <p className="font-medium">Canaux de diffusion (cumulables)</p>

          <label className="choix">
            <input type="checkbox" name="canal_public" defaultChecked={communique.canal_public}  /> Public (visible sur l'accueil)
          </label>
          <label className="choix">
            <input type="checkbox" name="canal_bureau" defaultChecked={communique.canal_bureau}  /> Bureau exécutif uniquement
          </label>

          <div>
            <label htmlFor="canal_commission_id" className="etiquette">Commission spécifique</label>
            <select id="canal_commission_id" name="canal_commission_id" defaultValue={communique.canal_commission_id ?? ''} className="champ">
              <option value="">Aucune</option>
              {commissions?.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </div>

          <label className="choix">
            <input type="checkbox" name="canal_groupe_cible" defaultChecked={communique.canal_groupe_cible}  /> Message de groupe ciblé (messagerie)
          </label>

          <div className="space-y-4 rounded-3xl bg-white p-4 sm:p-5">
            <p className="text-sm text-encre/75">Filtres pour le groupe ciblé (laisser vide = tout le monde) :</p>
            <label className="block">
              <span className="etiquette">Niveau d'étude</span>
              <input name="critere_niveau" defaultValue={criteres.niveau_etude ?? ''} placeholder="ex : Terminale" className="champ" />
            </label>
            <label className="block">
              <span className="etiquette">Filière</span>
              <input name="critere_filiere" defaultValue={criteres.filiere ?? ''} placeholder="ex : Génie Numérique" className="champ" />
            </label>
            <select aria-label="Commission à cibler" name="critere_commission_id" defaultValue={criteres.commission_id ?? ''} className="champ">
              <option value="">Toutes les commissions</option>
              {commissions?.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </div>
        </div>

        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
