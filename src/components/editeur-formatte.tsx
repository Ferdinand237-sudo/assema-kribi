'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { useRef, useState } from 'react'
import Icone from './icone'

function BoutonBarre({
  actif,
  desactive,
  titre,
  onClick,
  children,
}: {
  actif?: boolean
  desactive?: boolean
  titre: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={titre}
      disabled={desactive}
      onClick={onClick}
      className={`flex h-10 min-w-10 items-center justify-center rounded-full px-1 transition-colors disabled:opacity-30 ${
        actif ? 'bg-primaire-fonce text-white' : 'hover:bg-white'
      }`}
      aria-label={titre}
      aria-pressed={actif}
    >
      {children}
    </button>
  )
}

export default function EditeurFormatte({
  name,
  defaultValue,
  placeholder,
  etiquette,
  rows = 6,
  required = false,
  televerserImage,
}: {
  name: string
  defaultValue?: string
  placeholder?: string
  /** Nom du champ, affiché au-dessus et lu par les lecteurs d'écran */
  etiquette?: string
  rows?: number
  required?: boolean
  televerserImage?: (formData: FormData) => Promise<{ url: string } | { erreur: string }>
}) {
  const [html, setHtml] = useState(defaultValue ?? '')
  const [envoiImageEnCours, setEnvoiImageEnCours] = useState(false)
  const entreeFichierRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Placeholder.configure({ placeholder: placeholder ?? '' }),
    ],
    content: defaultValue ?? '',
    editorProps: {
      attributes: {
        class: 'contenu-riche focus:outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': etiquette ?? placeholder ?? 'Texte',
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  })

  if (!editor) {
    return (
      <div className="overflow-hidden rounded-3xl border border-[#8CA0B5] bg-white focus-within:border-primaire-fonce focus-within:shadow-[0_0_0_3px_rgb(46_155_224/0.3)]">
        <div style={{ minHeight: `${rows * 1.6}rem` }} className="p-3 text-sm text-encre/40">Chargement de l'éditeur...</div>
      </div>
    )
  }

  function definirLien() {
    const url = window.prompt('Adresse du lien (https://...)', editor!.getAttributes('link').href ?? 'https://')
    if (url === null) return
    if (url === '') {
      editor!.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor!.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  async function gererSelectionImage(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0]
    e.target.value = ''
    if (!fichier || !televerserImage) return

    const donnees = new FormData()
    donnees.append('image', fichier)

    setEnvoiImageEnCours(true)
    const resultat = await televerserImage(donnees)
    setEnvoiImageEnCours(false)

    if ('url' in resultat) {
      editor!.chain().focus().setImage({ src: resultat.url }).run()
    } else {
      window.alert(resultat.erreur)
    }
  }

  return (
    <div>
      {etiquette && <p className="etiquette">{etiquette}</p>}
    <div className="overflow-hidden rounded-3xl border border-[#8CA0B5] bg-white focus-within:border-primaire-fonce focus-within:shadow-[0_0_0_3px_rgb(46_155_224/0.3)]">
      <div className="flex flex-wrap items-center gap-1 border-b border-trait bg-fond-clair p-1.5">
        <select
          value={
            editor.isActive('heading', { level: 1 }) ? '1'
            : editor.isActive('heading', { level: 2 }) ? '2'
            : editor.isActive('heading', { level: 3 }) ? '3'
            : 'p'
          }
          onChange={(e) => {
            const v = e.target.value
            if (v === 'p') editor.chain().focus().setParagraph().run()
            else editor.chain().focus().toggleHeading({ level: Number(v) as 1 | 2 | 3 }).run()
          }}
          aria-label="Style du texte"
          className="h-10 rounded-full border-0 bg-white px-3"
        >
          <option value="p">Texte normal</option>
          <option value="1">Titre 1</option>
          <option value="2">Titre 2</option>
          <option value="3">Titre 3</option>
        </select>

        <span className="mx-1 h-5 w-px bg-trait" />

        <BoutonBarre titre="Gras" actif={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <span className="font-semibold">G</span>
        </BoutonBarre>
        <BoutonBarre titre="Italique" actif={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <span className="italic">I</span>
        </BoutonBarre>

        <span className="mx-1 h-5 w-px bg-trait" />

        <BoutonBarre titre="Aligner à gauche" actif={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
          <Icone nom="gauche" />
        </BoutonBarre>
        <BoutonBarre titre="Centrer" actif={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
          <Icone nom="centre" />
        </BoutonBarre>
        <BoutonBarre titre="Justifier" actif={editor.isActive({ textAlign: 'justify' })} onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
          <Icone nom="justifie" />
        </BoutonBarre>

        <span className="mx-1 h-5 w-px bg-trait" />

        <BoutonBarre titre="Liste à puces" actif={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <Icone nom="liste" />
        </BoutonBarre>
        <BoutonBarre titre="Liste numérotée" actif={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1.
        </BoutonBarre>
        <BoutonBarre titre="Citation" actif={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          ”
        </BoutonBarre>
        <BoutonBarre titre="Ligne de séparation" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          ―
        </BoutonBarre>
        <BoutonBarre titre="Lien" actif={editor.isActive('link')} onClick={definirLien}>
          <Icone nom="lien" />
        </BoutonBarre>

        {televerserImage && (
          <>
            <span className="mx-1 h-5 w-px bg-trait" />
            <BoutonBarre
              titre="Insérer une image"
              desactive={envoiImageEnCours}
              onClick={() => entreeFichierRef.current?.click()}
            >
              {envoiImageEnCours ? '…' : <Icone nom="photo" />}
            </BoutonBarre>
            <input
              ref={entreeFichierRef}
              type="file"
              accept="image/*"
              onChange={gererSelectionImage}
              className="hidden"
            />
          </>
        )}
      </div>

      <EditorContent editor={editor} style={{ minHeight: `${rows * 1.6}rem` }} className="px-4 py-3" />

      {/* Champ réellement soumis avec le formulaire : masqué visuellement mais toujours
          validable (contrairement à display:none / type=hidden, exclus de la validation native). */}
      <textarea
        name={name}
        value={html}
        required={required}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />
    </div>
    </div>
  )
}
