import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { creerCategorie } from './actions'
import { EnTete, Page, Vide } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageForum() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  let estAdminOuPresident = false
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    estAdminOuPresident = !!profile && ['admin', 'president'].includes(profile.role)
  }

  const { data: categories } = await supabase
    .from('forum_categories')
    .select('id, nom, description, forum_topics(id)')
    .order('nom')

  return (
    <Page largeur="texte">
      <EnTete titre="Forum communautaire" intro="Les échanges entre membres de l'ASSEMA, par catégorie." />
      <div className="space-y-3">
        {categories?.map((c: any) => (
          <a key={c.id} href={`/forum/${c.id}`} className="ligne-interactive justify-between">
            <span className="min-w-0">
              <span className="titre-carte block">{c.nom}</span>
              {c.description && <span className="mt-1 block text-encre/75">{c.description}</span>}
            </span>
            <span className="flex-shrink-0 font-medium text-primaire-fonce">
              {c.forum_topics?.length ?? 0} sujet{(c.forum_topics?.length ?? 0) > 1 ? 's' : ''}
            </span>
          </a>
        ))}
        {(!categories || categories.length === 0) && (
          <Vide icone="bulle">Aucune catégorie pour le moment{estAdminOuPresident ? ', crée la première !' : '.'}</Vide>
        )}
      </div>

      {estAdminOuPresident && (
        <form action={creerCategorie} className="mt-14 space-y-4 border-t border-trait pt-10">
          <h2 className="titre-section">Créer une catégorie</h2>
          <div>
            <label htmlFor="nom" className="etiquette">Nom</label>
            <input id="nom" name="nom" placeholder="ex : Entraide" required className="champ" />
          </div>
          <div>
            <label htmlFor="description" className="etiquette">Description</label>
            <textarea id="description" name="description" rows={2} className="champ" />
          </div>
          <button type="submit" className="bouton bouton-primaire">Créer</button>
        </form>
      )}
    </Page>
  )
}
