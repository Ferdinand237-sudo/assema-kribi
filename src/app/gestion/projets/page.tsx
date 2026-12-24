import { requireModuleManager } from '@/lib/auth/guards'
import { creerProjet, ajouterMediasProjet, supprimerMediaProjet, supprimerProjet } from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonConfirmation from '@/components/bouton-confirmation'
import { extraireTexte } from '@/lib/texte'
import Icone from '@/components/icone'

export const dynamic = 'force-dynamic'

export default async function PageGestionProjets() {
  const { supabase } = await requireModuleManager('projets')

  const { data: projets } = await supabase
    .from('projets')
    .select('id, titre, description, resultats, projet_medias(id, url, type)')
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-8">Gestion des projets réalisés</h1>

      <form action={creerProjet} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouveau projet</h2>
        <label className="block">
          <span className="etiquette">Titre du projet</span>
          <input name="titre" required className="champ" />
        </label>
        <EditeurFormatte name="description" etiquette="Description" rows={3} />
        <EditeurFormatte name="resultats" etiquette="Résultats et impacts" rows={3} />
        <div>
          <label htmlFor="medias" className="etiquette">Photos / vidéos</label>
          <input id="medias" type="file" name="medias" accept="image/*,video/*" multiple className="champ-fichier" />
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Créer
        </button>
      </form>

      <div className="space-y-6">
        {projets?.map((p: any) => (
          <div key={p.id} className="cadre">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
              <h3 className="titre-carte">{p.titre}</h3>
              <div className="flex gap-3">
                <a href={`/gestion/projets/${p.id}`} className="action">Modifier</a>
                <form action={supprimerProjet}>
                  <input type="hidden" name="id" value={p.id} />
                  <BoutonConfirmation message={`Supprimer définitivement le projet "${p.titre}" ?`} className="action action-danger">
                    Supprimer
                  </BoutonConfirmation>
                </form>
              </div>
            </div>
            {p.description && <p className="mb-2 text-encre/75">{extraireTexte(p.description, 200)}</p>}
            {p.resultats && <p className="mb-3 text-sm text-encre/75">Résultats : {extraireTexte(p.resultats, 200)}</p>}

            {(p.projet_medias ?? []).length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {p.projet_medias.map((m: any) => (
                  <div key={m.id} className="relative overflow-hidden rounded-2xl">
                    {m.type === 'video' ? (
                      <video src={m.url} className="h-28 w-full object-cover" />
                    ) : (
                      <img src={m.url} alt="" className="h-28 w-full object-cover" />
                    )}
                    <form action={supprimerMediaProjet} className="absolute right-1 top-1">
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" aria-label="Supprimer cette image" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-erreur">
                        <Icone nom="fermer" />
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}

            <form action={ajouterMediasProjet} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input type="hidden" name="projetId" value={p.id} />
              <input aria-label="Photos ou vidéos à ajouter" type="file" name="medias" accept="image/*,video/*" multiple className="champ-fichier flex-1" />
              <button type="submit" className="bouton bouton-secondaire bouton-petit">
                Ajouter
              </button>
            </form>
          </div>
        ))}
        {(!projets || projets.length === 0) && (
          <p className="text-encre/75">Aucun projet pour le moment.</p>
        )}
      </div>
    </div>
  )
}