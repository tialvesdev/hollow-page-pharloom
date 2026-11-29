/** Conteúdo de exemplo da página inicial. Nomes e lugares inventados para as prévias. */

export const NOMES = [
  'lira',
  'tecelã',
  'maru',
  'pinmaster_fã',
  'oruga',
  'sino_torto',
  'vel',
  'agulhinha',
  'casca',
  'fiandeira',
  'bruma',
  'carretel',
];

export const LUGARES = [
  'Moss Grotto',
  'Bone Bottom',
  'Bellhart',
  'Deep Docks',
  'The Marrow',
  'Far Fields',
  'Greymoor',
  'Shellwood',
  'The Citadel',
  'Hunter’s March',
];

/** Imagens de exemplo: "p" são paisagens (720x315), "r" são retratos (420x519). */
export function foto(tipo: 'p' | 'r', i: number) {
  return `/img/exemplos/${tipo}${String(i).padStart(2, '0')}.webp`;
}

/** Aleatório com semente, para o desenho não mudar a cada renderização. */
export function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const faixa = (p: number, a: number, b: number) => limitar((p - a) / (b - a));

export function movimentoReduzido() {
  return (
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/** Cores de capa do vessel. */
export const CAPAS = [
  { nome: 'Ferrugem', cor: '#b8612e' },
  { nome: 'Carmim', cor: '#9c2a30' },
  { nome: 'Musgo', cor: '#376742' },
  { nome: 'Névoa', cor: '#4a5a6a' },
  { nome: 'Osso', cor: '#cfc4b8' },
];
