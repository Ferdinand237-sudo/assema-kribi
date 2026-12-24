import { requireRedacteur } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierArticle, uploaderImageContenu } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'

export default async function PageModifierArticle({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase, profile } = await requireRedacteur()
  const estAdminOuPresident = ['admin', 'president'].includes(profile.role)

  const { data: article } = await supabase
    .from('articles')
    .select('id, title, content, status, author_id')
    .eq('id', id)
    .single()

  if (!article || article.author_id !== profile.id) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-8">Modifier l'article</h1>

      <form action={modifierArticle} className="cadre space-y-4">
        <input type="hidden" name="articleId" value={article.id} />
        <label className="block">
          <span className="etiquette">Titre</span>
          <input name="title" defaultValue={article.title} required className="champ" />
        </label>
        <EditeurFormatte name="content" defaultValue={article.content} etiquette="Contenu de l'article" required televerserImage={uploaderImageContenu} />
        <div className="flex flex-wrap gap-2">
          {article.status === 'published' ? (
            <BoutonEnvoi name="_action" value="publier_directement" className="bouton bouton-primaire" texteEnvoi="Enregistrement...">
              Enregistrer les modifications
            </BoutonEnvoi>
          ) : (
            <>
              <BoutonEnvoi name="_action" value="brouillon" className="bouton bouton-secondaire" texteEnvoi="Enregistrement...">
                Enregistrer en brouillon
              </BoutonEnvoi>
              {estAdminOuPresident ? (
                <BoutonEnvoi name="_action" value="publier_directement" className="bouton bouton-primaire" texteEnvoi="Publication...">
                  Publier directement
                </BoutonEnvoi>
              ) : (
                <BoutonEnvoi name="_action" value="soumettre" className="bouton bouton-primaire" texteEnvoi="Envoi...">
                  Soumettre au président
                </BoutonEnvoi>
              )}
            </>
          )}
        </div>
      </form>
    </div>
  )
}