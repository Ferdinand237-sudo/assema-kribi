import { requireAdminOuPresident } from '@/lib/auth/guards'
import { changerRole, changerPosteBureau } from './actions'
import { Page, Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageAdminMembres() {
  const { supabase, profile: moi } = await requireAdminOuPresident()

  const { data: membres } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, filiere, role, poste_bureau')
    .order('first_name')

  return (
    <Page largeur="moyenne">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-8">Membres et rôles</h1>

      <ul className="border-t border-trait">
        {membres?.map((m) => (
          <li key={m.id} className="grid gap-x-6 gap-y-3 border-b border-trait py-5 md:grid-cols-[1.1fr_1.2fr_1.2fr] md:items-end">
            <div className="min-w-0 self-center">
              <p className="text-lg font-semibold">{m.first_name} {m.last_name}</p>
              <p className="text-encre/75">{m.filiere}</p>
            </div>
            <form action={changerRole} className="flex items-end gap-2">
              <input type="hidden" name="profileId" value={m.id} />
              <label className="min-w-0 flex-1">
                <span className="etiquette">Rôle</span>
                <select
                  name="role"
                  defaultValue={m.role}
                  disabled={moi.role !== 'admin' && (m.role === 'president' || m.role === 'admin')}
                  className="champ"
                >
                  <option value="membre">Membre</option>
                  <option value="responsable_commission">Responsable commission</option>
                  {moi.role === 'admin' && <option value="president">Président</option>}
                  {moi.role === 'admin' && <option value="admin">Admin</option>}
                </select>
              </label>
              <button type="submit" className="bouton bouton-secondaire !px-4">OK</button>
            </form>
            <form action={changerPosteBureau} className="flex items-end gap-2">
              <input type="hidden" name="profileId" value={m.id} />
              <label className="min-w-0 flex-1">
                <span className="etiquette">Poste au bureau</span>
                <input name="poste" defaultValue={m.poste_bureau ?? ''} placeholder="ex : Trésorier" className="champ" />
              </label>
              <button type="submit" className="bouton bouton-secondaire !px-4">OK</button>
            </form>
          </li>
        ))}
      </ul>
    </Page>
  )
}
