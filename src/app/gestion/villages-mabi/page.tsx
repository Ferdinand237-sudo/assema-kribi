import { requireModuleManager } from '@/lib/auth/guards'
import {
  creerVillage,
  supprimerVillage,
  ajouterPhotosVillage,
  supprimerPhotoVillage,
  ajouterMembreChefferie,
  supprimerMembreChefferie,
} from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonConfirmation from '@/components/bouton-confirmation'
import CartePosition from '@/components/carte-position'
import Icone from '@/components/icone'

export const dynamic = 'force-dynamic'

export default async function PageGestionVillages() {
  const { supabase } = await requireModuleManager('culture_villages')

  const { data: villages } = await supabase
    .from('villages_mabi')
    .select('id, nom, description, population_estimee, chef_nom, chef_photo_url, village_medias(id, url, legende), village_chefferie_membres(id, nom, fonction, photo_url)')
    .order('nom')

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-2">Villages Mabi</h1>
      <p className="mb-6 text-encre/75">Recensement et mémoire des villages du département.</p>

      <form action={creerVillage} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouveau village</h2>
        <label className="block">
          <span className="etiquette">Nom du village</span>
          <input name="nom" required className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Description courte</span>
          <textarea name="description" rows={2} className="champ" />
        </label>
        <EditeurFormatte name="histoire" etiquette="Histoire du village" rows={4} />
        <label className="block">
          <span className="etiquette">Population estimée</span>
          <input name="populationEstimee" type="number" className="champ" />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="etiquette">Nom du chef</span>
            <input name="chefNom" className="champ" />
          </label>
          <div>
            <label htmlFor="chefPhoto" className="etiquette">Photo du chef</label>
            <input id="chefPhoto" type="file" name="chefPhoto" accept="image/*" className="champ-fichier" />
          </div>
        </div>
        <EditeurFormatte name="chefBio" etiquette="Petite bio du chef" rows={2} />
        <div>
          <p className="etiquette">Position sur la carte</p>
          <CartePosition modifiable />
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Créer le village
        </button>
      </form>

      <div className="space-y-8">
        {villages?.map((v: any) => (
          <div key={v.id} className="cadre">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {v.chef_photo_url && <img src={v.chef_photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />}
                <div>
                  <h3 className="titre-carte">{v.nom}</h3>
                  <p className="text-sm text-encre/75">
                    {[v.population_estimee && `Environ ${v.population_estimee} habitants`, v.chef_nom && `Chef : ${v.chef_nom}`].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <a href={`/gestion/villages-mabi/${v.id}`} className="action">Modifier</a>
                <form action={supprimerVillage}>
                  <input type="hidden" name="id" value={v.id} />
                  <BoutonConfirmation message={`Supprimer définitivement le village "${v.nom}" et son contenu associé ?`} className="action action-danger">
                    Supprimer le village
                  </BoutonConfirmation>
                </form>
              </div>
            </div>

            {/* Photos du village */}
            <div className="mb-4 border-t border-trait pt-5">
              <p className="mb-2 text-sm font-medium text-encre/75">Photos du village</p>
              {(v.village_medias ?? []).length > 0 && (
                <div className="mb-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {v.village_medias.map((m: any) => (
                    <div key={m.id} className="relative overflow-hidden rounded-2xl">
                      <img src={m.url} alt={m.legende ?? ''} className="h-28 w-full object-cover" />
                      <form action={supprimerPhotoVillage} className="absolute right-1 top-1">
                        <input type="hidden" name="id" value={m.id} />
                        <button type="submit" aria-label="Supprimer cette image" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-erreur">
                        <Icone nom="fermer" />
                      </button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
              <form action={ajouterPhotosVillage} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input type="hidden" name="villageId" value={v.id} />
                <input aria-label="Légende (optionnel)" placeholder="Légende (optionnel)" name="legende" className="champ sm:!w-auto" />
                <input aria-label="Photos à ajouter" type="file" name="photos" accept="image/*" multiple className="champ-fichier flex-1" />
                <button type="submit" className="bouton bouton-secondaire bouton-petit">Ajouter</button>
              </form>
            </div>

            {/* Chefferie */}
            <div className="border-t border-trait pt-5">
              <p className="mb-2 text-sm font-medium text-encre/75">Autorités traditionnelles / chefferie</p>
              {(v.village_chefferie_membres ?? []).length > 0 && (
                <ul className="mb-2 space-y-1">
                  {v.village_chefferie_membres.map((m: any) => (
                    <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
                      <span className="choix">
                        {m.photo_url && <img src={m.photo_url} alt="" className="h-6 w-6 rounded-full object-cover" />}
                        {m.nom} {m.fonction && <span className="text-sm text-encre/75">{m.fonction}</span>}
                      </span>
                      <form action={supprimerMembreChefferie}>
                        <input type="hidden" name="id" value={m.id} />
                        <button type="submit" className="action action-danger">Retirer</button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              <form action={ajouterMembreChefferie} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="villageId" value={v.id} />
                <input aria-label="Nom" placeholder="Nom" name="nom" required className="champ sm:!w-auto sm:flex-1" />
                <input aria-label="Fonction" placeholder="Fonction" name="fonction" className="champ sm:!w-auto sm:flex-1" />
                <input aria-label="Photo" type="file" name="photo" accept="image/*" className="champ-fichier" />
                <button type="submit" className="bouton bouton-secondaire bouton-petit">Ajouter</button>
              </form>
            </div>
          </div>
        ))}
        {(!villages || villages.length === 0) && (
          <p className="text-encre/75">Aucun village recensé pour le moment.</p>
        )}
      </div>
    </div>
  )
}