import { requireModuleManager } from '@/lib/auth/guards'
import {
  creerPartenaire,
  supprimerPartenaire,
  creerAnnonce,
  togglePublicationAnnonce,
  supprimerAnnonce,
} from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonConfirmation from '@/components/bouton-confirmation'

export const dynamic = 'force-dynamic'

export default async function PageGestionPartenaires() {
  const { supabase } = await requireModuleManager('partenaires')

  const { data: partenaires } = await supabase
    .from('partenaires')
    .select('id, nom, logo_url, description, lien, annonces_partenaires(id, title, status, image_url, created_at)')
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-8">Gestion des partenaires</h1>

      <form action={creerPartenaire} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouveau partenaire</h2>
        <label className="block">
          <span className="etiquette">Nom du partenaire</span>
          <input name="nom" required className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Description</span>
          <textarea name="description" rows={2} className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Site web</span>
          <input name="lien" type="url" placeholder="https://..." className="champ" />
        </label>
        <div>
          <label htmlFor="logo" className="etiquette">Logo</label>
          <input id="logo" type="file" name="logo" accept="image/*" className="champ-fichier" />
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Ajouter
        </button>
      </form>

      <div className="space-y-6">
        {partenaires?.map((p: any) => (
          <div key={p.id} className="cadre">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
              <div className="flex items-center gap-3">
                {p.logo_url && <img src={p.logo_url} alt="" className="h-14 w-14 rounded-xl bg-white object-contain p-1" />}
                <div>
                  <p className="titre-carte">{p.nom}</p>
                  {p.description && <p className="text-sm text-encre/75">{p.description}</p>}
                </div>
              </div>
              <div className="flex gap-3">
                <a href={`/gestion/partenaires/${p.id}`} className="action">Modifier</a>
                <form action={supprimerPartenaire}>
                  <input type="hidden" name="id" value={p.id} />
                  <BoutonConfirmation message={`Supprimer définitivement le partenaire "${p.nom}" et ses annonces ?`} className="action action-danger">
                    Supprimer
                  </BoutonConfirmation>
                </form>
              </div>
            </div>

            {/* Annonces de ce partenaire */}
            <div className="space-y-3 border-t border-trait pt-5">
              <p className="text-sm font-medium text-encre/75">Annonces</p>
              {(p.annonces_partenaires ?? []).map((a: any) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 rounded-2xl bg-white px-4 py-2">
                  <span className="text-encre/75">
                    {a.title}{' '}
                    <span className={`badge-statut ${a.status === 'published' ? 'badge-succes' : 'badge-neutre'}`}>
                      {a.status === 'published' ? 'Publiée' : 'Brouillon'}
                    </span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <a href={`/gestion/partenaires/annonces/${a.id}`} className="action">
                      Modifier
                    </a>
                    <form action={togglePublicationAnnonce}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="nouveauStatut" value={a.status === 'published' ? 'draft' : 'published'} />
                      <button type="submit" className="action">
                        {a.status === 'published' ? 'Dépublier' : 'Publier'}
                      </button>
                    </form>
                    <form action={supprimerAnnonce}>
                      <input type="hidden" name="id" value={a.id} />
                      <BoutonConfirmation message={`Supprimer définitivement l'annonce "${a.title}" ?`} className="action action-danger">
                        Supprimer
                      </BoutonConfirmation>
                    </form>
                  </div>
                </div>
              ))}

              <form action={creerAnnonce} className="space-y-2 pt-2">
                <input type="hidden" name="partenaireId" value={p.id} />
                <label className="block">
                  <span className="etiquette">Titre de l'annonce</span>
                  <input name="title" required className="champ" />
                </label>
                <EditeurFormatte name="content" etiquette="Contenu de l'annonce" rows={3} required />
                <input aria-label="Image de l'annonce" type="file" name="image" accept="image/*" className="champ-fichier" />
                <label className="choix">
                  <input type="checkbox" name="publier" /> Publier immédiatement
                </label>
                <button type="submit" className="bouton bouton-secondaire bouton-petit">
                  Ajouter l'annonce
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}