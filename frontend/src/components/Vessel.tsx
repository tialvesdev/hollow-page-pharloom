/** Retrato do vessel da pessoa: máscara (chifres) e cor da capa. Desenho provisório. */

const CHIFRES = [
  <>
    <path
      d="M17 12 C 15 6, 10 4, 8 7"
      fill="none"
      stroke="#F3EEE8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M31 12 C 33 6, 38 4, 40 7"
      fill="none"
      stroke="#F3EEE8"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </>,
  <path
    d="M19 12 L 16 1 M29 12 L 32 1"
    fill="none"
    stroke="#F3EEE8"
    strokeWidth="2.2"
    strokeLinecap="round"
  />,
  <path
    d="M18 12 C 14 9, 14 4, 19 3 C 18 6, 19 9, 21 10Z M30 12 C 34 9, 34 4, 29 3 C 30 6, 29 9, 27 10Z"
    fill="#F3EEE8"
  />,
];

export function Vessel({ mascara = 0, capa = '#7a2a2a' }: { mascara?: number; capa?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {CHIFRES[mascara % CHIFRES.length]}
      <path d="M10 48 C 12 36, 16 32, 24 32 C 32 32, 36 36, 38 48Z" fill={capa} />
      <path d="M24 9 C 35 17, 34 33, 24 33 C 14 33, 13 17, 24 9Z" fill="#F3EEE8" />
      <ellipse cx="20.3" cy="23" rx="2.4" ry="3.6" fill="#0C0706" />
      <ellipse cx="27.7" cy="23" rx="2.4" ry="3.6" fill="#0C0706" />
    </svg>
  );
}

/**
 * O mesmo vessel de corpo inteiro, para andar pelas salas do mapa.
 * As pernas têm as classes peregrino__perna, que a página anima enquanto ele anda.
 */
export function Peregrino({ mascara = 0, capa = '#7a2a2a' }: { mascara?: number; capa?: string }) {
  return (
    <svg viewBox="0 0 48 64" aria-hidden="true" focusable="false" overflow="visible">
      <g stroke="#0C0706" strokeWidth="3" strokeLinecap="round">
        <path className="peregrino__perna" d="M21 50 L 20 62" />
        <path className="peregrino__perna peregrino__perna--b" d="M27 50 L 28 62" />
      </g>
      {CHIFRES[mascara % CHIFRES.length]}
      <path
        d="M11 53 C 12 41, 16 31, 24 31 C 32 31, 36 41, 37 53 C 32 50, 28 55, 24 51 C 20 55, 16 50, 11 53Z"
        fill={capa}
      />
      <path d="M24 9 C 35 17, 34 33, 24 33 C 14 33, 13 17, 24 9Z" fill="#F3EEE8" />
      <ellipse cx="20.3" cy="23" rx="2.4" ry="3.6" fill="#0C0706" />
      <ellipse cx="27.7" cy="23" rx="2.4" ry="3.6" fill="#0C0706" />
    </svg>
  );
}
