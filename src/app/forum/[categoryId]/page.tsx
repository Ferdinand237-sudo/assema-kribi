import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { creerSujet } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import { EnTete, Page, Vide } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageCategorie({
  params,
}: {
  params: Promise<{ categoryId: string }>
}) {
  const { categoryId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: categorie } = await supabase
    .from('forum_categories')
    .select('id, nom, description')
    .eq('id', categoryId)
    .single()

  if (!categorie) notFound()

  const { data: sujets } = await supabase
    .from('forum_topics')
    .select('id, title, created_at, profiles(first_name, last_name), forum_posts(id)')
    .eq('category_id', categoryId)
    .order('created_at', { ascending: false })

  return (
    <Page largeur="texte">
      <EnTete
        titre={categorie.nom}
        intro={categorie.description}
        retour={{ href: '/forum', label: 'Toutes les catégories' }}
        action={<a href="#nouveau" className="bouton bouton-primaire">Lancer un sujet</a>}
      />
      <div className="space-y-3">
        {sujets?.map((s: any) => (
          <a key={s.id} href={`/forum/${categoryId}/${s.id}`} className="ligne-interactive flex-wrap justify-between !gap-y-1">
            <span className="min-w-0">
              <span className="titre-carte block">{s.title}</span>
              <span className="text-encre/75">
                Par {s.profiles?.first_name} {s.profiles?.last_name}, le {new Date(s.created_at).toLocaleDateString('fr-FR')}
              </span>
            </span>
            <span className="font-medium text-primaire-fonce">
              {s.forum_posts?.length ?? 0} réponse{(s.forum_posts?.length ?? 0) > 1 ? 's' : ''}
            </span>
          </a>
        ))}
        {(!sujets || sujets.length === 0) && <Vide icone="bulle">Aucun sujet pour le moment, sois le premier à en lancer un !</Vide>}
      </div>

      <form id="nouveau" action={creerSujet} className="mt-14 space-y-4 border-t border-trait pt-10">
        <input type="hidden" name="categoryId" value={categoryId} />
        <h2 className="titre-section">Nouveau sujet</h2>
        <div>
          <label htmlFor="title" className="etiquette">Titre du sujet</label>
          <input id="title" name="title" required className="champ" />
        </div>
        <EditeurFormatte name="content" etiquette="Ton message" rows={4} required />
        <button type="submit" className="bouton bouton-primaire">Publier</button>
      </form>
    </Page>
  )
}
