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
