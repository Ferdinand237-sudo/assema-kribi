import { requireModuleManager } from '@/lib/auth/guards'
import { creerFigure, supprimerFigure } from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonConfirmation from '@/components/bouton-confirmation'

export const dynamic = 'force-dynamic'

export default async function PageGestionFigures() {
  const { supabase } = await requireModuleManager('culture_figures')

  const { data: figures } = await supabase
    .from('figures_mabi')
    .select('id, nom, photo_url, vivant, date_naissance, date_deces, village')
    .order('nom')

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-2">Grandes figures Mabi</h1>
      <p className="mb-6 text-encre/75">Les élites et héros historiques de la communauté.</p>

      <form action={creerFigure} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouvelle figure</h2>
        <label className="block">
          <span className="etiquette">Nom complet</span>
          <input name="nom" required className="champ" />
        </label>
        <EditeurFormatte name="biographie" etiquette="Biographie" rows={5} />
        <label className="block">
          <span className="etiquette">Village d'origine</span>
          <input name="village" className="champ" />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dateNaissance" className="etiquette">Date de naissance</label>
            <input id="dateNaissance" name="dateNaissance" type="date" className="champ" />
          </div>
          <div>
            <label htmlFor="dateDeces" className="etiquette">Date de décès (si applicable)</label>
            <input id="dateDeces" name="dateDeces" type="date" className="champ" />
          </div>
        </div>
        <label className="choix">
          <input type="checkbox" name="vivant" defaultChecked  /> Toujours en vie
        </label>
        <div>
          <label htmlFor="photo" className="etiquette">Photo</label>
          <input id="photo" type="file" name="photo" accept="image/*" className="champ-fichier" />
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Ajouter
        </button>
      </form>

      <div className="space-y-2">
        {figures?.map((f) => (
          <div key={f.id} className="cadre flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
            <div className="flex items-center gap-3">
              {f.photo_url && <img src={f.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />}
              <div>
                <p className="font-medium">{f.nom}</p>
                <p className="text-sm text-encre/75">
                  {[f.village, f.vivant ? 'en vie' : 'décédé(e)'].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <a href={`/gestion/figures-mabi/${f.id}`} className="action">Modifier</a>
              <form action={supprimerFigure}>
                <input type="hidden" name="id" value={f.id} />
                <BoutonConfirmation message={`Supprimer définitivement "${f.nom}" ?`} className="action action-danger">
                  Supprimer
                </BoutonConfirmation>
              </form>
            </div>
          </div>
        ))}
        {(!figures || figures.length === 0) && (
          <p className="text-encre/75">Aucune figure enregistrée pour le moment.</p>
        )}
      </div>
    </div>
  )
}