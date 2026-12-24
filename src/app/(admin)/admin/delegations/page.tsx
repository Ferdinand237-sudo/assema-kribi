import { requireAdminOuPresident } from '@/lib/auth/guards'
import { assignerGestionnaire, retirerGestionnaire } from './actions'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

const MODULES = [
  { valeur: 'partenaires', label: 'Partenaires & annonces' },
  { valeur: 'galerie', label: 'Galerie média' },
  { valeur: 'culture_villages', label: 'Culture Mabi — Villages' },
  { valeur: 'culture_figures', label: 'Culture Mabi — Grandes figures' },
  { valeur: 'culture_contes', label: 'Culture Mabi — Contes & légendes' },
  { valeur: 'culture_culinaire', label: 'Culture Mabi — Arts culinaires' },
]

export default async function PageDelegations() {
  const { supabase } = await requireAdminOuPresident()

  const [{ data: profiles }, { data: gestionnaires }] = await Promise.all([
    supabase.from('profiles').select('id, first_name, last_name').order('first_name'),
    supabase
      .from('gestionnaires_module')
      .select('id, module, profiles(first_name, last_name)')
      .order('module'),
  ])

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-2">Délégations</h1>
      <p className="mb-6 text-encre/75">
        Désigne des membres pour gérer certaines sections du site, indépendamment des commissions.
      </p>

      <form action={assignerGestionnaire} className="cadre mb-12 flex flex-wrap items-end gap-3">
        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="module" className="etiquette">Module</label>
          <select id="module" name="module" required className="champ">
            {MODULES.map((m) => (
              <option key={m.valeur} value={m.valeur}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="profileId" className="etiquette">Membre</label>
          <select id="profileId" name="profileId" required className="champ">
            {profiles?.map((p) => (
              <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="bouton bouton-primaire bouton-petit">
          Assigner
        </button>
      </form>

      <div className="space-y-4">
        {MODULES.map((m) => {
          const assignes = (gestionnaires ?? []).filter((g: any) => g.module === m.valeur)
          return (
            <div key={m.valeur} className="cadre">
              <p className="mb-2 font-semibold">{m.label}</p>
              {assignes.length > 0 ? (
                <ul className="space-y-1">
                  {assignes.map((g: any) => (
                    <li key={g.id} className="flex items-center justify-between text-encre/75">
                      <span>{g.profiles?.first_name} {g.profiles?.last_name}</span>
                      <form action={retirerGestionnaire}>
                        <input type="hidden" name="id" value={g.id} />
                        <button type="submit" className="action action-danger">Retirer</button>
                      </form>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-encre/75">Personne pour le moment : géré par défaut par l'admin/président.</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}