import { requireAdminOuPresident } from '@/lib/auth/guards'
import { validerArticle, rejeterArticle } from './actions'
import ContenuFormatte from '@/components/contenu-formatte'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageAdminArticles() {
  const { supabase } = await requireAdminOuPresident()

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, content, created_at, categorie, commissions(nom), profiles!articles_author_id_fkey(first_name, last_name)')
    .eq('status', 'pending')
    .order('created_at', { ascending: true })

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-8">Articles à valider</h1>

      {articles && articles.length > 0 ? (
        <div className="space-y-4">
          {articles.map((a: any) => (
            <div key={a.id} className="cadre">
              <p className="text-sm text-primaire-fonce">
                {a.categorie === 'commission' ? a.commissions?.nom : (a.categorie === 'culture_contes' ? 'Contes & légendes Mabi' : 'Arts culinaires Mabi')}
              </p>
              <h3 className="titre-carte">{a.title}</h3>
              <p className="text-sm text-encre/75">Par {a.profiles?.first_name} {a.profiles?.last_name}</p>
              <ContenuFormatte texte={a.content} />

              <div className="mt-3 flex flex-wrap gap-2">
                <form action={validerArticle}>
                  <input type="hidden" name="articleId" value={a.id} />
                  <button type="submit" className="bouton bouton-primaire bouton-petit">
                    Valider et publier
                  </button>
                </form>
                <form action={rejeterArticle} className="flex flex-wrap gap-2">
                  <input type="hidden" name="articleId" value={a.id} />
                  <input aria-label="Raison du rejet (optionnel)" placeholder="Raison du rejet (optionnel)" name="raison" className="champ !w-auto flex-1" />
                  <button type="submit" className="bouton bouton-danger bouton-petit">
                    Rejeter
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-encre/75">Aucun article en attente de validation.</p>
      )}
    </div>
  )
}