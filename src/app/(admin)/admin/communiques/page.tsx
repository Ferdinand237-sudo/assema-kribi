import { requireAdminOuPresident } from '@/lib/auth/guards'
import { creerCommunique, supprimerCommunique } from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import BoutonConfirmation from '@/components/bouton-confirmation'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageAdminCommuniques() {
  const { supabase } = await requireAdminOuPresident()

  const [{ data: commissions }, { data: communiques }] = await Promise.all([
    supabase.from('commissions').select('id, nom'),
    supabase
      .from('communiques')
      .select('id, title, canal_public, canal_bureau, canal_groupe_cible, created_at, date_evenement, lieu_evenement, commissions(nom), communique_destinataires(id)')
      .order('created_at', { ascending: false }),
  ])

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-8">Communiqués & diffusion</h1>

      <form action={creerCommunique} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouveau communiqué</h2>
        <label className="block">
          <span className="etiquette">Titre</span>
          <input name="title" required className="champ" />
        </label>
        <EditeurFormatte name="content" etiquette="Contenu" rows={5} required />

        <div className="space-y-3 border-t border-trait pt-5">
          <p className="font-medium">Rencontre liée (optionnel)</p>
          <p className="text-sm text-encre/75">Si ce communiqué annonce un évènement, indique la date et le lieu pour qu'ils soient bien visibles.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date_evenement" className="etiquette">Date de l'évènement</label>
              <input id="date_evenement" name="date_evenement" type="datetime-local" className="champ" />
            </div>
            <div>
              <label htmlFor="lieu_evenement" className="etiquette">Lieu</label>
              <input id="lieu_evenement" name="lieu_evenement" placeholder="ex : Salle des fêtes de Kribi" className="champ" />
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-trait pt-5">
          <p className="font-medium">Canaux de diffusion (cumulables)</p>

          <label className="choix">
            <input type="checkbox" name="canal_public" /> Public (visible sur l'accueil)
          </label>
          <label className="choix">
            <input type="checkbox" name="canal_bureau" /> Bureau exécutif uniquement
          </label>

          <div>
            <label htmlFor="canal_commission_id" className="etiquette">Commission spécifique</label>
            <select id="canal_commission_id" name="canal_commission_id" className="champ">
              <option value="">Aucune</option>
              {commissions?.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </div>

          <label className="choix">
            <input type="checkbox" name="canal_groupe_cible" /> Message de groupe ciblé (messagerie)
          </label>

          <div className="space-y-4 rounded-3xl bg-white p-4 sm:p-5">
            <p className="text-sm text-encre/75">Filtres pour le groupe ciblé (laisser vide = tout le monde) :</p>
            <label className="block">
              <span className="etiquette">Niveau d'étude</span>
              <input name="critere_niveau" placeholder="ex : Terminale" className="champ" />
            </label>
            <label className="block">
              <span className="etiquette">Filière</span>
              <input name="critere_filiere" placeholder="ex : Génie Numérique" className="champ" />
            </label>
            <select aria-label="Commission à cibler" name="critere_commission_id" className="champ">
              <option value="">Toutes les commissions</option>
              {commissions?.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </div>
        </div>

        <BoutonEnvoi texteEnvoi="Envoi en cours...">Envoyer</BoutonEnvoi>
      </form>

      <h2 className="titre-carte mb-4 mt-12">Historique</h2>
      <div className="space-y-4">
        {communiques?.map((c: any) => (
          <div key={c.id} className="cadre">
            <p className="font-medium">{c.title}</p>
            <p className="text-sm text-encre/75">
              {new Date(c.created_at).toLocaleDateString('fr-FR')},{' '}
              {[
                c.canal_public && 'Public',
                c.canal_bureau && 'Bureau',
                c.commissions?.nom && `Commission: ${c.commissions.nom}`,
                c.canal_groupe_cible && `Groupe ciblé (${c.communique_destinataires?.length ?? 0} destinataires)`,
              ].filter(Boolean).join(', ')}
            </p>
            {(c.date_evenement || c.lieu_evenement) && (
              <p className="mt-1 text-sm font-medium text-primaire-fonce">
                {c.date_evenement && new Date(c.date_evenement).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                {c.date_evenement && c.lieu_evenement && ', '}
                {c.lieu_evenement && c.lieu_evenement}
              </p>
            )}
            <div className="mt-2 flex gap-3 border-t border-trait pt-2">
              <a href={`/admin/communiques/${c.id}`} className="action">Modifier</a>
              {c.canal_public && (
                <a href={`/communiques/${c.id}`} target="_blank" rel="noopener noreferrer" className="action">
                  Voir et partager
                </a>
              )}
              <form action={supprimerCommunique}>
                <input type="hidden" name="communiqueId" value={c.id} />
                <BoutonConfirmation message="Supprimer définitivement ce communiqué ?" className="action action-danger">
                  Supprimer
                </BoutonConfirmation>
              </form>
            </div>
          </div>
        ))}
        {(!communiques || communiques.length === 0) && (
          <p className="text-encre/75">Aucun communiqué envoyé pour le moment.</p>
        )}
      </div>
    </div>
  )
}