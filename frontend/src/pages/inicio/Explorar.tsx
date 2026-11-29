import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Ornamento } from '../../components/Ornamento';
import { foto, movimentoReduzido } from './dados';

/**
 * O mapa micro: dentro de uma sala, a pessoa anda pelo cenário e para em cada agulha.
 * Sozinho, o exemplo percorre as agulhas e troca de sala; ao clicar, a pessoa assume.
 */

type Post =
  | { tipo: 'arte'; quem: string; img: string; texto: string }
  | { tipo: 'audio' | 'texto' | 'video'; quem: string; texto: string; img?: string };

type Pino = { x: number; y: number; nome: string; total: number; posts: Post[] };

type Sala = { nome: string; regiao: string; img: string; proporcao: number; pinos: Pino[] };

const SALAS: Sala[] = [
  {
    nome: 'Clareira da gaiola',
    regiao: 'Moss Grotto',
    img: '/img/sala-musgo.webp',
    proporcao: 1600 / 720,
    pinos: [
      {
        x: 15,
        y: 55,
        nome: 'Cogumelo grande',
        total: 3,
        posts: [
          { tipo: 'arte', quem: 'lira', img: foto('r', 6), texto: 'deixou uma fanart' },
          { tipo: 'audio', quem: 'maru', texto: 'postou um cover da música da gruta' },
        ],
      },
      {
        x: 33,
        y: 65,
        nome: 'Cogumelo pequeno',
        total: 2,
        posts: [
          { tipo: 'texto', quem: 'vel', texto: 'pule daqui para alcançar a saliência de cima.' },
          { tipo: 'arte', quem: 'agulhinha', img: foto('p', 3), texto: 'deixou uma fanart' },
        ],
      },
      {
        x: 68,
        y: 37,
        nome: 'A gaiola',
        total: 5,
        posts: [
          { tipo: 'arte', quem: 'tecelã', img: foto('r', 3), texto: 'deixou uma fanart' },
          {
            tipo: 'texto',
            quem: 'bruma',
            texto: 'a gaiola parece feita da mesma seda das tecelãs.',
          },
        ],
      },
    ],
  },
  {
    nome: 'A forja',
    regiao: 'Deep Docks',
    img: '/img/sala-forja.webp',
    proporcao: 984 / 422,
    pinos: [
      {
        x: 34,
        y: 58,
        nome: 'Argola da ponte',
        total: 2,
        posts: [
          { tipo: 'video', quem: 'casca', img: foto('p', 6), texto: 'postou a travessia sem dano' },
          {
            tipo: 'texto',
            quem: 'oruga',
            texto: 'dá pra ficar pendurada na argola e esperar a lava baixar.',
          },
        ],
      },
      {
        x: 72,
        y: 46,
        nome: 'Perto da forjadora',
        total: 4,
        posts: [
          { tipo: 'arte', quem: 'fiandeira', img: foto('r', 8), texto: 'deixou uma fanart' },
          { tipo: 'audio', quem: 'sino_torto', texto: 'postou um cover no violão' },
        ],
      },
      {
        x: 86,
        y: 40,
        nome: 'As mariposas',
        total: 1,
        posts: [{ tipo: 'arte', quem: 'carretel', img: foto('p', 9), texto: 'deixou uma fanart' }],
      },
    ],
  },
  {
    nome: 'Chegada ao cais',
    regiao: 'Deep Docks',
    img: '/img/sala-docas.webp',
    proporcao: 1600 / 900,
    pinos: [
      {
        x: 33,
        y: 60,
        nome: 'O lampião',
        total: 3,
        posts: [
          { tipo: 'arte', quem: 'lira', img: foto('p', 5), texto: 'deixou uma fanart' },
          {
            tipo: 'texto',
            quem: 'vel',
            texto: 'o lampião acende se você ficar parada embaixo dele.',
          },
        ],
      },
      {
        x: 67,
        y: 82,
        nome: 'O poste',
        total: 1,
        posts: [{ tipo: 'audio', quem: 'maru', texto: 'postou um cover da música do cais' }],
      },
      {
        x: 88,
        y: 77,
        nome: 'As correntes',
        total: 2,
        posts: [
          { tipo: 'arte', quem: 'casca', img: foto('r', 10), texto: 'deixou uma fanart' },
          { tipo: 'texto', quem: 'bruma', texto: 'as correntes balançam no ritmo da música.' },
        ],
      },
    ],
  },
];

const ICONE = { audio: '♪', texto: '❝', video: '▶' } as const;
const PAUSA_PINO = 2600;

/** Linha suave que passa pelas agulhas na ordem, no espaço 0 a 100 da cena. */
function caminho(pinos: Pino[]) {
  const p = pinos.map((q) => [q.x, q.y] as const);
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const meio = (x0 + x1) / 2;
    d += ` C ${meio} ${y0 + 12}, ${meio} ${y1 + 12}, ${x1} ${y1}`;
  }
  return d;
}

function Ficha({ sala, pino }: { sala: Sala; pino: Pino }) {
  const resto = pino.total - pino.posts.length;
  return (
    <>
      <div className="ficha-sala__cab">
        <h4>{pino.nome}</h4>
        <small>
          {sala.regiao} · {pino.total} {pino.total === 1 ? 'post' : 'posts'}
        </small>
      </div>
      {pino.posts.map((p, i) => (
        <div key={i} className="mini-post">
          {p.tipo === 'arte' || p.img ? (
            <span className="mini-post__th" style={{ backgroundImage: `url(${p.img})` }} />
          ) : (
            <span className="mini-post__th mini-post__th--ic" aria-hidden="true">
              {ICONE[p.tipo as keyof typeof ICONE]}
            </span>
          )}
          <span>
            <b>@{p.quem}</b>
            {p.tipo === 'texto' ? ': ' : ' '}
            {p.texto}
          </span>
        </div>
      ))}
      {resto > 0 && <span className="ficha-sala__mais">e mais {resto} neste ponto</span>}
    </>
  );
}

export function Explorar() {
  const [salaI, setSalaI] = useState(0);
  const [pinoI, setPinoI] = useState(0);
  const [sozinho, setSozinho] = useState(true);
  const [naTela, setNaTela] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const sala = SALAS[salaI];
  const pino = sala.pinos[pinoI];

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Percorre as agulhas da sala e, no fim, passa para a próxima sala.
  useEffect(() => {
    if (!sozinho || !naTela || movimentoReduzido()) return;
    const id = window.setTimeout(() => {
      if (pinoI < sala.pinos.length - 1) setPinoI(pinoI + 1);
      else {
        setSalaI((salaI + 1) % SALAS.length);
        setPinoI(0);
      }
    }, PAUSA_PINO);
    return () => clearTimeout(id);
  }, [sozinho, naTela, pinoI, salaI, sala.pinos.length]);

  const trocarSala = (i: number) => {
    setSozinho(false);
    setSalaI(i);
    setPinoI(0);
  };
  const escolherPino = (i: number) => {
    setSozinho(false);
    setPinoI(i);
  };

  const progresso = sala.pinos.length > 1 ? pinoI / (sala.pinos.length - 1) : 1;

  return (
    <div className="explorar" ref={ref}>
      <div className="explorar__salas" role="group" aria-label="Escolha uma sala">
        {SALAS.map((s, i) => (
          <button
            key={s.nome}
            type="button"
            className="explorar__sala"
            aria-pressed={i === salaI}
            onClick={() => trocarSala(i)}
          >
            <span className="explorar__miniatura" style={{ backgroundImage: `url(${s.img})` }} />
            <span>
              <b>{s.nome}</b>
              <small>{s.regiao}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="explorar__tela">
        <div
          key={salaI}
          className="explorar__cena"
          style={{ '--proporcao': sala.proporcao } as CSSProperties}
        >
          <img src={sala.img} alt={`${sala.nome}, em ${sala.regiao}`} loading="lazy" />
          <svg
            className="explorar__fio"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d={caminho(sala.pinos)}
              pathLength={1}
              style={{ strokeDashoffset: 1 - progresso }}
            />
          </svg>
          {sala.pinos.map((p, i) => (
            <button
              key={p.nome}
              type="button"
              className={`pino-cena${i === pinoI ? ' pino-cena--ativo' : ''}${i < pinoI ? ' pino-cena--visto' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-pressed={i === pinoI}
              aria-label={`${p.nome}, ${p.total} ${p.total === 1 ? 'post' : 'posts'}`}
              onClick={() => escolherPino(i)}
            >
              <b>{p.total}</b>
              <Ornamento id="agulha" />
            </button>
          ))}
        </div>
        <div
          key={`${salaI}-${pinoI}`}
          className={`ficha-sala ficha-sala--cena${pino.x < 50 ? '' : ' ficha-sala--esquerda'}`}
          aria-live="polite"
        >
          <Ficha sala={sala} pino={pino} />
        </div>
      </div>
      <div className="explorar__ficha-celular" aria-live="polite">
        <div key={`${salaI}-${pinoI}`} className="ficha-sala ficha-sala--solta">
          <Ficha sala={sala} pino={pino} />
        </div>
      </div>
    </div>
  );
}
