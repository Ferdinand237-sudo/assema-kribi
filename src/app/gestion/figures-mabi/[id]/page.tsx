import { requireModuleManager } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierFigure } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierFigure({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireModuleManager('culture_figures')

  const { data: figure } = await supabase
    .from('figures_mabi')
    .select('id, nom, biographie, date_naissance, date_deces, vivant, village, photo_url')
    .eq('id', id)
    .single()

  if (!figure) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/gestion/figures-mabi">Grandes figures Mabi</Retour>
      <h1 className="titre-section mb-8">Modifier la figure</h1>

      <form action={modifierFigure} className="cadre space-y-4">
        <input type="hidden" name="id" value={figure.id} />
        <label className="block">
          <span className="etiquette">Nom complet</span>
          <input name="nom" defaultValue={figure.nom} required className="champ" />
        </label>
        <EditeurFormatte name="biographie" defaultValue={figure.biographie ?? ''} etiquette="Biographie" rows={5} />
        <label className="block">
          <span className="etiquette">Village d'origine</span>
          <input name="village" defaultValue={figure.village ?? ''} className="champ" />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dateNaissance" className="etiquette">Date de naissance</label>
            <input id="dateNaissance" name="dateNaissance" type="date" defaultValue={figure.date_naissance ?? ''} className="champ" />
          </div>
          <div>
            <label htmlFor="dateDeces" className="etiquette">Date de décès (si applicable)</label>
            <input id="dateDeces" name="dateDeces" type="date" defaultValue={figure.date_deces ?? ''} className="champ" />
          </div>
        </div>
        <label className="choix">
          <input type="checkbox" name="vivant" defaultChecked={figure.vivant}  /> Toujours en vie
        </label>
        <div>
          <label htmlFor="photo" className="etiquette">Photo</label>
          {figure.photo_url && <img src={figure.photo_url} alt="" className="mb-2 h-16 w-16 rounded-full object-cover" />}
          <input id="photo" type="file" name="photo" accept="image/*" className="champ-fichier" />
          <p className="mt-1 text-sm text-encre/75">Laisser vide pour conserver la photo actuelle.</p>
        </div>
        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
