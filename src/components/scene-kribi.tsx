// Le décor du site, repris du blason : le soleil, la mer, le palmier de Kribi et la toque
// de l'étudiant. Purement décoratif, donc masqué aux lecteurs d'écran.
export default function SceneKribi({ className = '', serre = false }: { className?: string; serre?: boolean }) {
  // « serre » : cadrage sur le soleil et le palmier, pour un panneau étroit
  const sol = serre ? '#FFE3A1' : '#fff'

  return (
    <svg viewBox={serre ? '800 0 640 460' : '0 0 1440 460'} preserveAspectRatio={serre ? 'xMidYMax meet' : 'xMaxYMax slice'} aria-hidden="true" className={className}>
      <circle className="scene-soleil" cx="1010" cy="218" r="150" fill="var(--couleur-soleil)" />
      <path d="M0 262 130 214l84 26 120-64 96 52 88-30 150 64H0Z" fill="#BBDDF4" />
      <path d="M-60 460V256q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0q60 -7 120 0t120 0V460Z" fill="#7CC3EE" />
      <path d="M-150 460V296q80 -10 160 0t160 0q80 -10 160 0t160 0q80 -10 160 0t160 0q80 -10 160 0t160 0q80 -10 160 0t160 0q80 -10 160 0t160 0V460Z" fill="var(--couleur-primaire)" />
      <path d="M-40 460V350q95 -12 190 0t190 0q95 -12 190 0t190 0q95 -12 190 0t190 0q95 -12 190 0t190 0q95 -12 190 0t190 0V460Z" fill="var(--couleur-primaire-fonce)" />
      <path d="M1330 372c-6-92-34-176-94-244l-14 6c50 74 72 154 70 242Z" fill="var(--couleur-encre)" />
      <path d="M1232 128Q1139 58 1046 174Q1139 98 1232 128ZM1232 128Q1161 107 1089 294Q1161 147 1232 128ZM1232 128Q1167 27 1102 39Q1167 65 1232 128ZM1232 128Q1222 34 1211 6Q1222 66 1232 128ZM1232 128Q1275 25 1318 19Q1275 61 1232 128ZM1232 128Q1312 52 1392 154Q1312 92 1232 128ZM1232 128Q1300 100 1369 275Q1300 140 1232 128Z" fill="var(--couleur-encre)" />
      <path d="M1440 316c-120-6-214 22-300 62-104 48-240 66-420 68-260 3-520 0-720 14v40h1440Z" fill={sol} />
      <g transform="translate(92 -22)">
      <g className="scene-toque" fill="var(--couleur-encre)">
        <path d="m846 62 78-30 74 40-80 32Z" />
        <path d="m874 86 44 23 52-21-3 30c-14 14-34 20-52 16-18-3-33-14-39-28Z" />
        <path d="m986 76 5 40" fill="none" stroke="var(--couleur-soleil-fonce)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="992" cy="122" r="8" fill="var(--couleur-soleil-fonce)" />
      </g>
      </g>
      <path d="M690 172q12-14 24 0 12-14 24 0M752 206q9-11 18 0 9-11 18 0" fill="none" stroke="var(--couleur-encre)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
