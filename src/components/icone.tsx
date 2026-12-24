const TRACES = {
  sortie: 'M10 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M14 8l4 4-4 4M18 12H9',
  suite: 'M9 6l6 6-6 6',
  retour: 'M15 6l-6 6 6 6',
  bas: 'M6 9l6 6 6-6',
  menu: 'M4 8h16M4 16h16',
  fermer: 'M6 6l12 12M18 6 6 18',
  calendrier: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM4 11h16M8 3v5M16 3v5',
  lieu: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  fichier: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v5h5M9 13h6M9 17h6',
  lien: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1',
  bulle: 'M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  photo: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8.5 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM3.5 17.5l5-4.5 3.5 3 4-4 4.5 4',
  repondre: 'M9 8 4 13l5 5M4 13h10a6 6 0 0 0 6-6V6',
  externe: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  village: 'M3 12 9 5l6 7M5 10.5V20h8v-9.5M8 20v-5h2v5M14 8l2-2.5 5 6M19 9.5V20h-6',
  personne: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6',
  conte: 'M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5ZM12 6.5V20',
  cuisine: 'M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-4ZM2 12.5h2M20 12.5h2M9 8c-1-1.5 1-2.5 0-4M14 8c-1-1.5 1-2.5 0-4',
  courrier: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM3.5 7l8.5 6 8.5-6',
  projet: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3ZM19 17v4M17 19h4',
  partenaire: 'M3 8l4-2 5 2 5-2 4 2v7l-3 1-5 4-3-2.5L5 15l-2 .5V8ZM12 8l-3 4c1.5 1.5 3.5 1 4.5-.5L18 16',
  gauche: 'M4 6h16M4 12h10M4 18h13',
  centre: 'M4 6h16M7 12h10M5.5 18h13',
  justifie: 'M4 6h16M4 12h16M4 18h16',
  liste: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
} as const

export type NomIcone = keyof typeof TRACES

export default function Icone({ nom, className = 'h-5 w-5' }: { nom: NomIcone; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`flex-shrink-0 ${className}`}
    >
      <path d={TRACES[nom]} />
    </svg>
  )
}
