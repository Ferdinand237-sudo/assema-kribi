import { requireAdminOuPresident } from '@/lib/auth/guards'
import { creerCommission, modifierCommission, supprimerCommission, ajouterMembreCommission, retirerMembreCommission } from './actions'
import BoutonConfirmation from '@/components/bouton-confirmation'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Alerte, Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageAdminCommissions({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>
}) {
  const { erreur } = await searchParams
  const { supabase } = await requireAdminOuPresident()

  const [{ data: commissions }, { data: profiles }] = await Promise.all([
    supabase
      .from('commissions')
      .select('id, nom, description, commission_members(id, role_commission, profiles(id, first_name, last_name))')
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, first_name, last_name').order('first_name'),
  ])

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-8">Gestion des commissions</h1>

      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      <form action={creerCommission} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Créer une commission</h2>
        <label className="block">
          <span className="etiquette">Nom de la commission</span>
          <input name="nom" required className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Rôle et missions</span>
          <textarea name="description" rows={2} className="champ" />
        </label>
        <button type="submit" className="bouton bouton-primaire">
          Créer
        </button>
      </form>

      <div className="space-y-6">
        {commissions?.map((c) => (
          <div key={c.id} className="cadre">
            <div className="mb-1 flex items-start justify-between gap-2">
              <h3 className="titre-carte">{c.nom}</h3>
              <form action={supprimerCommission}>
                <input type="hidden" name="id" value={c.id} />
                <BoutonConfirmation message={`Supprimer la commission "${c.nom}" ?`} className="action action-danger flex-shrink-0">
                  Supprimer
                </BoutonConfirmation>
              </form>
            </div>
            <p className="mb-2 text-encre/75">{c.description}</p>

            <details className="mb-3">
              <summary className="action">Modifier le nom / la description</summary>
              <form action={modifierCommission} className="mt-2 space-y-2">
                <input type="hidden" name="id" value={c.id} />
                <input aria-label="Nom" name="nom" defaultValue={c.nom} required className="champ" />
                <textarea aria-label="Description" name="description" defaultValue={c.description ?? ''} rows={2} className="champ" />
                <BoutonEnvoi className="bouton bouton-secondaire bouton-petit" texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
              </form>
            </details>

            <ul className="mb-3 space-y-1">
              {(c.commission_members ?? []).map((m: any) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
                  <span className="text-encre/75">
                    {m.profiles?.first_name} {m.profiles?.last_name}
                    {m.role_commission === 'responsable' && (
                      <span className="ml-2 text-sm text-primaire-fonce">(responsable)</span>
                    )}
                  </span>
                  <form action={retirerMembreCommission}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="action action-danger">Retirer</button>
                  </form>
                </li>
              ))}
            </ul>

            <form action={ajouterMembreCommission} className="flex flex-wrap gap-2">
              <input type="hidden" name="commissionId" value={c.id} />
              <select aria-label="Membre" name="profileId" required className="champ !w-auto flex-1">
                <option value="">Ajouter un membre...</option>
                {profiles?.map((p) => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                ))}
              </select>
              <select aria-label="Rôle dans la commission" name="roleCommission" className="champ !w-auto">
                <option value="membre">Membre</option>
                <option value="responsable">Responsable</option>
              </select>
              <button type="submit" className="bouton bouton-secondaire bouton-petit">
                Ajouter
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  )
}