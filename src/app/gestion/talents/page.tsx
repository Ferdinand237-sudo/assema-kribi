import { requireModuleManager } from '@/lib/auth/guards'
import { epinglerTalent, retirerTalent, deplacerTalent } from './actions'
import Icone from '@/components/icone'

export const dynamic = 'force-dynamic'

export default async function PageGestionTalents() {
  const { supabase } = await requireModuleManager('talents')

  const [{ data: epingles }, { data: tousLesMembres }] = await Promise.all([
    supabase
      .from('talents_mis_en_avant')
      .select('id, ordre, profiles!talents_mis_en_avant_profile_id_fkey(id, first_name, last_name, filiere, avatar_url)')
      .order('ordre'),
    supabase.from('profiles').select('id, first_name, last_name, filiere').order('first_name'),
  ])

  const idsEpingles = new Set((epingles ?? []).map((e: any) => e.profiles?.id))
  const disponibles = (tousLesMembres ?? []).filter((m) => !idsEpingles.has(m.id))

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-2">Talents mis en avant</h1>
      <p className="mb-6 text-encre/75">
        Choisis des membres à épingler en priorité sur l'accueil, dans "Talents à découvrir".
        Sans épingle, la section reste automatique (basée sur les réglages de confidentialité des membres).
      </p>

      <form action={epinglerTalent} className="cadre mb-12 flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="profileId" className="etiquette">Membre à épingler</label>
          <select id="profileId" name="profileId" required className="champ">
            {disponibles.map((m) => (
              <option key={m.id} value={m.id}>{m.first_name} {m.last_name} ({m.filiere})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Épingler
        </button>
      </form>

      <div className="space-y-2">
        {epingles?.map((e: any, index: number) => (
          <div key={e.id} className="cadre flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
            <div className="flex items-center gap-3">
              {e.profiles?.avatar_url && (
                <img src={e.profiles.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
              )}
              <div>
                <p className="font-medium">{e.profiles?.first_name} {e.profiles?.last_name}</p>
                <p className="text-sm text-encre/75">{e.profiles?.filiere}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {index > 0 && (
                <form action={deplacerTalent}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="idVoisin" value={epingles[index - 1].id} />
                  <button type="submit" aria-label="Monter" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white"><Icone nom="bas" className="h-5 w-5 -rotate-180" /></button>
                </form>
              )}
              {index < epingles.length - 1 && (
                <form action={deplacerTalent}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="idVoisin" value={epingles[index + 1].id} />
                  <button type="submit" aria-label="Descendre" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white"><Icone nom="bas" className="h-5 w-5" /></button>
                </form>
              )}
              <form action={retirerTalent}>
                <input type="hidden" name="id" value={e.id} />
                <button type="submit" className="action action-danger">Retirer</button>
              </form>
            </div>
          </div>
        ))}
        {(!epingles || epingles.length === 0) && (
          <p className="text-encre/75">Aucun talent épinglé : la section affiche automatiquement des profils.</p>
        )}
      </div>
    </div>
  )
}