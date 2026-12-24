import { requireModuleManager } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierVillage } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import CartePosition from '@/components/carte-position'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierVillage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireModuleManager('culture_villages')

  const { data: village } = await supabase
    .from('villages_mabi')
    .select('id, nom, description, histoire, population_estimee, chef_nom, chef_bio, chef_photo_url, latitude, longitude')
    .eq('id', id)
    .single()

  if (!village) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/gestion/villages-mabi">Villages Mabi</Retour>
      <h1 className="titre-section mb-8">Modifier le village</h1>

      <form action={modifierVillage} className="cadre space-y-4">
        <input type="hidden" name="id" value={village.id} />
        <label className="block">
          <span className="etiquette">Nom du village</span>
          <input name="nom" defaultValue={village.nom} required className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Description courte</span>
          <textarea name="description" defaultValue={village.description ?? ''} rows={2} className="champ" />
        </label>
        <EditeurFormatte name="histoire" defaultValue={village.histoire ?? ''} etiquette="Histoire du village" rows={4} />
        <label className="block">
          <span className="etiquette">Population estimée</span>
          <input name="populationEstimee" type="number" defaultValue={village.population_estimee ?? ''} className="champ" />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="etiquette">Nom du chef</span>
            <input name="chefNom" defaultValue={village.chef_nom ?? ''} className="champ" />
          </label>
          <div>
            <label htmlFor="chefPhoto" className="etiquette">Photo du chef</label>
            {village.chef_photo_url && <img src={village.chef_photo_url} alt="" className="mb-2 h-10 w-10 rounded-full object-cover" />}
            <input id="chefPhoto" type="file" name="chefPhoto" accept="image/*" className="champ-fichier" />
          </div>
        </div>
        <EditeurFormatte name="chefBio" defaultValue={village.chef_bio ?? ''} etiquette="Petite bio du chef" rows={2} />
        <div>
          <p className="etiquette">Position sur la carte</p>
          <CartePosition modifiable latitude={village.latitude} longitude={village.longitude} />
        </div>
        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
