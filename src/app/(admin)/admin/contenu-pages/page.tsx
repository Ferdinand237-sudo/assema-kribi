import { requireAdminOuPresident } from '@/lib/auth/guards'
import {
  mettreAJourAPropos,
  mettreAJourContact,
  mettreAJourConfidentialite,
  mettreAJourConditionsUtilisation,
} from './actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

const ONGLETS = [
  { ancre: 'a-propos', label: 'À propos' },
  { ancre: 'contact', label: 'Contact' },
  { ancre: 'confidentialite', label: 'Confidentialité' },
  { ancre: 'conditions-utilisation', label: "Conditions d'utilisation" },
]

export default async function PageContenuPages() {
  const { supabase } = await requireAdminOuPresident()

  const { data: pages } = await supabase.from('pages_contenu').select('slug, contenu')

  const aPropos = pages?.find((p) => p.slug === 'a-propos')?.contenu ?? {}
  const contact = pages?.find((p) => p.slug === 'contact')?.contenu ?? {}
  const confidentialite = pages?.find((p) => p.slug === 'confidentialite')?.contenu ?? {}
  const conditions = pages?.find((p) => p.slug === 'conditions-utilisation')?.contenu ?? {}

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/admin">Tableau de bord</Retour>
      <h1 className="titre-section mb-2">Contenu des pages</h1>
      <p className="mb-6 text-encre/75">Rédige et mets en forme les pages fixes du site.</p>

      <nav className="mb-8 flex flex-wrap gap-2">
        {ONGLETS.map((o) => (
          <a
            key={o.ancre}
            href={`#${o.ancre}`}
            className="bouton bouton-secondaire bouton-petit"
          >
            {o.label}
          </a>
        ))}
      </nav>

      <section id="a-propos" className="cadre mb-12 scroll-mt-6">
        <h2 className="titre-carte mb-1">Page "À propos"</h2>
        <p className="mb-4 text-sm text-encre/75">Présentation générale, vision et valeurs bénéficient de la mise en forme riche (titres, gras, alignement...).</p>
        <form action={mettreAJourAPropos} className="space-y-4">
          <div>
            <p className="etiquette">Présentation générale</p>
            <EditeurFormatte name="histoire" defaultValue={aPropos.histoire ?? ''} placeholder="Qui est l'ASSEMA, son siège, sa devise, son slogan..." rows={4} />
          </div>
          <div>
            <p className="etiquette">Vision</p>
            <EditeurFormatte name="vision" defaultValue={aPropos.vision ?? ''} placeholder="La vision de l'association" rows={4} />
          </div>
          <div>
            <label htmlFor="missions" className="etiquette">Missions (une par ligne)</label>
            <textarea id="missions" name="missions" defaultValue={aPropos.missions ?? ''} rows={4} className="champ" />
          </div>
          <div>
            <label htmlFor="objectifs" className="etiquette">Objectifs (un par ligne)</label>
            <textarea id="objectifs" name="objectifs" defaultValue={aPropos.objectifs ?? ''} rows={4} className="champ" />
          </div>
          <div>
            <p className="etiquette">Valeurs</p>
            <EditeurFormatte name="valeurs" defaultValue={aPropos.valeurs ?? ''} placeholder="Une valeur par paragraphe, ex : Unité, puis sa description" rows={3} />
          </div>
          <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
        </form>
      </section>

      <section id="contact" className="cadre mb-12 scroll-mt-6">
        <h2 className="titre-carte mb-1">Page "Contact"</h2>
        <p className="mb-4 text-sm text-encre/75">L'introduction bénéficie de la mise en forme riche.</p>
        <form action={mettreAJourContact} className="space-y-4">
          <div>
            <p className="etiquette">Introduction (optionnel)</p>
            <EditeurFormatte name="intro" defaultValue={contact.intro ?? ''} placeholder="Quelques mots d'introduction" rows={3} />
          </div>
          <div>
            <label htmlFor="adresse" className="etiquette">Adresse</label>
            <input id="adresse" name="adresse" defaultValue={contact.adresse ?? ''} className="champ" />
          </div>
          <div>
            <label htmlFor="reseaux_sociaux" className="etiquette">Réseaux sociaux</label>
            <input id="reseaux_sociaux" name="reseaux_sociaux" defaultValue={contact.reseaux_sociaux ?? ''} className="champ" />
          </div>
          <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
        </form>
      </section>

      <section id="confidentialite" className="cadre mb-12 scroll-mt-6">
        <h2 className="titre-carte mb-1">Page "Confidentialité et propriétés"</h2>
        <p className="mb-4 text-sm text-encre/75">Accessible depuis le pied de page du site.</p>
        <form action={mettreAJourConfidentialite} className="space-y-4">
          <EditeurFormatte name="contenu" defaultValue={confidentialite.contenu ?? ''} placeholder="Politique de confidentialité et de propriété intellectuelle" rows={8} />
          <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
        </form>
      </section>

      <section id="conditions-utilisation" className="cadre scroll-mt-6">
        <h2 className="titre-carte mb-1">Page "Conditions d'utilisation"</h2>
        <p className="mb-4 text-sm text-encre/75">Accessible depuis le pied de page du site.</p>
        <form action={mettreAJourConditionsUtilisation} className="space-y-4">
          <EditeurFormatte name="contenu" defaultValue={conditions.contenu ?? ''} placeholder="Conditions d'utilisation du site" rows={8} />
          <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
        </form>
      </section>
    </div>
  )
}
