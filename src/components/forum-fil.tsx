'use client'

import { useRef, useState } from 'react'
import ZoomableImage from '@/components/zoomable-image'
import ContenuFormatte from '@/components/contenu-formatte'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import Icone from '@/components/icone'
import { Portrait, Vide } from '@/components/page'
import { extraireTexte } from '@/lib/texte'

type Auteur = { first_name: string | null; last_name: string | null; avatar_url?: string | null }
type MessageCite = { id: string; content: string; profiles: Auteur | null }

type Message = {
  id: string
  content: string
  created_at: string
  author_id: string
  profiles: Auteur | null
  // PostgREST renvoie l'embed auto-référencé sous forme de tableau (0 ou 1 élément)
  message_cite: MessageCite[]
}

function nomComplet(a: Auteur | null | undefined) {
  if (!a) return 'Membre'
  return `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() || 'Membre'
}

export default function ForumFil({
  messages,
  topicId,
  categoryId,
  repondreSujet,
}: {
  messages: Message[]
  topicId: string
  categoryId: string
  repondreSujet: (formData: FormData) => void
}) {
  const [citeId, setCiteId] = useState<string | null>(null)
  const formulaireRef = useRef<HTMLFormElement>(null)
  const messageCite = messages.find((m) => m.id === citeId) ?? null

  return (
    <div>
      <div className="mb-10">
        {messages.map((m) => {
          const cite = m.message_cite?.[0]
          return (
            <div key={m.id} id={`message-${m.id}`} className="flex gap-3 border-t border-trait py-6 first:border-t-0 first:pt-0 sm:gap-4">
              {m.profiles?.avatar_url ? (
                <ZoomableImage src={m.profiles.avatar_url} alt="" className="h-11 w-11 flex-shrink-0 rounded-full object-cover" />
              ) : (
                <Portrait nom={m.profiles?.first_name} className="h-11 w-11 text-lg" />
              )}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-baseline gap-x-3">
                  <p className="font-semibold">{nomComplet(m.profiles)}</p>
                  <p className="text-sm text-encre/70">
                    {new Date(m.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {cite && (
                  <a href={`#message-${cite.id}`} className="mb-2 block rounded-2xl bg-fond-clair px-4 py-2.5 hover:bg-[#DCEDF9]">
                    <span className="font-medium text-primaire-fonce">{nomComplet(cite.profiles)}</span>
                    <span className="line-clamp-1">{extraireTexte(cite.content, 160)}</span>
                  </a>
                )}

                <ContenuFormatte texte={m.content} />

                <button
                  type="button"
                  onClick={() => {
                    setCiteId(m.id)
                    formulaireRef.current?.scrollIntoView({ block: 'center' })
                  }}
                  className="action"
                >
                  <Icone nom="repondre" />
                  Répondre
                </button>
              </div>
            </div>
          )
        })}
        {messages.length === 0 && <Vide icone="bulle">Aucun message pour l'instant, sois le premier à répondre !</Vide>}
      </div>

      <form ref={formulaireRef} action={repondreSujet} className="cadre space-y-4">
        <input type="hidden" name="topicId" value={topicId} />
        <input type="hidden" name="categoryId" value={categoryId} />
        <input type="hidden" name="replyToId" value={citeId ?? ''} />

        {messageCite && (
          <div className="flex items-start justify-between gap-2 rounded-2xl bg-white py-2 pl-4 pr-2">
            <div className="min-w-0">
              <span className="font-medium text-primaire-fonce">Réponse à {nomComplet(messageCite.profiles)}</span>
              <p className="line-clamp-1">{extraireTexte(messageCite.content, 160)}</p>
            </div>
            <button type="button" onClick={() => setCiteId(null)} aria-label="Annuler la réponse" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full hover:bg-fond-clair">
              <Icone nom="fermer" />
            </button>
          </div>
        )}

        <EditeurFormatte name="content" etiquette="Ta réponse" rows={3} required />
        <BoutonEnvoi texteEnvoi="Envoi...">Répondre</BoutonEnvoi>
      </form>
    </div>
  )
}
