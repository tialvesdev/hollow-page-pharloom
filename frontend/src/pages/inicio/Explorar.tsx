import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Ornamento } from '../../components/Ornamento';
import { Peregrino } from '../../components/Vessel';
import { foto, movimentoReduzido } from './dados';

/**
 * O mapa micro: a sala do jogo, com o vessel da pessoa andando pelo chão.
 * As agulhas ficam em lugares do cenário; ao clicar numa, o vessel anda até ela e o
 * feed daquele ponto abre no canto. Sozinho, o exemplo visita as agulhas e troca de sala.
 */

type Post = {
  tipo: 'arte' | 'audio' | 'texto' | 'video';
  quem: string;
  texto: string;
  img?: string;
};

type Ponto = { x: number; y: number };

type Pino = Ponto & { nome: string; total: number; chao: Ponto; posts: Post[] };

type Sala = {
  nome: string;
  regiao: string;
  img: string;
  proporcao: number;
  inicio: Ponto;
  pinos: Pino[];
};

export type Visual = { mascara: number; capa: string };

const SALAS: Sala[] = [
  {
    nome: 'A forja',
    regiao: 'Deep Docks',
    img: '/img/sala-forja.webp',
    proporcao: 984 / 422,
    inicio: { x: 18, y: 63 },
    pinos: [
      {
        x: 34,
        y: 54,
        chao: { x: 30, y: 63 },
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
        chao: { x: 63, y: 63 },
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
        chao: { x: 84, y: 63 },
        nome: 'As mariposas',
        total: 1,
        posts: [{ tipo: 'arte', quem: 'carretel', img: foto('p', 9), texto: 'deixou uma fanart' }],
      },
    ],
  },
  {
    nome: 'Correntes do cais',
    regiao: 'Deep Docks',
    img: '/img/sala-cais.webp',
    proporcao: 1280 / 680,
    inicio: { x: 32, y: 87 },
    pinos: [
      {
        x: 40,
        y: 40,
        chao: { x: 42, y: 87 },
        nome: 'Elo solto',
        total: 3,
        posts: [
          { tipo: 'arte', quem: 'lira', img: foto('p', 5), texto: 'deixou uma fanart' },
          { tipo: 'texto', quem: 'vel', texto: 'as correntes balançam no ritmo da música.' },
        ],
      },
      {
        x: 66,
        y: 28,
        chao: { x: 60, y: 87 },
        nome: 'O poste',
        total: 1,
        posts: [{ tipo: 'audio', quem: 'maru', texto: 'postou um cover da música do cais' }],
      },
      {
        x: 88,
        y: 46,
        chao: { x: 84, y: 87 },
        nome: 'Correntes da direita',
        total: 2,
        posts: [
          { tipo: 'arte', quem: 'casca', img: foto('r', 10), texto: 'deixou uma fanart' },
          { tipo: 'texto', quem: 'bruma', texto: 'dá pra subir pelas correntes até o teto.' },
        ],
      },
    ],
  },
  {
    nome: 'Clareira da gaiola',
    regiao: 'Moss Grotto',
    img: '/img/sala-musgo.webp',
    proporcao: 1600 / 720,
    inicio: { x: 6, y: 76 },
    pinos: [
      {
        x: 15,
        y: 54,
        chao: { x: 21, y: 76 },
        nome: 'Cogumelo grande',
        total: 3,
        posts: [
          { tipo: 'arte', quem: 'lira', img: foto('r', 6), texto: 'deixou uma fanart' },
          { tipo: 'audio', quem: 'maru', texto: 'postou um cover da música da gruta' },
        ],
      },
      {
        x: 33,
        y: 64,
        chao: { x: 37, y: 75 },
        nome: 'Cogumelo pequeno',
        total: 2,
        posts: [
          { tipo: 'texto', quem: 'vel', texto: 'pule daqui para alcançar a saliência de cima.' },
          { tipo: 'arte', quem: 'agulhinha', img: foto('p', 3), texto: 'deixou uma fanart' },
        ],
      },
      {
        x: 68,
        y: 36,
        chao: { x: 58, y: 74 },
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
];

const ICONE = { audio: '♪', texto: '❝', video: '▶', arte: '' } as const;
const PAUSA_NO_PINO = 2800;
/** Milissegundos para andar 1% da largura da sala. */
const PASSO = 38;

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
          {p.img ? (
            <span className="mini-post__th" style={{ backgroundImage: `url(${p.img})` }} />
          ) : (
            <span className="mini-post__th mini-post__th--ic" aria-hidden="true">
              {ICONE[p.tipo]}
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

export function Explorar({ visual }: { visual: Visual }) {
  const [salaI, setSalaI] = useState(0);
  const sala = SALAS[salaI];
  const [alvo, setAlvo] = useState(-1);
  const [aberto, setAberto] = useState(-1);
  const [pos, setPos] = useState<Ponto>(SALAS[0].inicio);
  const [andando, setAndando] = useState(0);
  const [olhaEsquerda, setOlhaEsquerda] = useState(false);
  const [sozinho, setSozinho] = useState(true);
  const [naTela, setNaTela] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const chegada = useRef(0);
  const posRef = useRef(pos);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), {
      threshold: 0.35,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(chegada.current), []);

  /** Anda até a agulha i e, ao chegar, abre o feed dela. */
  const irPara = useCallback(
    (i: number) => {
      const destino = SALAS[salaI].pinos[i].chao;
      const de = posRef.current;
      const ms = movimentoReduzido() ? 0 : Math.max(350, Math.abs(destino.x - de.x) * PASSO);
      clearTimeout(chegada.current);
      setAlvo(i);
      setAberto(-1);
      if (destino.x !== de.x) setOlhaEsquerda(destino.x < de.x);
      setAndando(ms);
      posRef.current = destino;
      setPos(destino);
      chegada.current = window.setTimeout(() => {
        setAndando(0);
        setAberto(i);
      }, ms);
    },
    [salaI],
  );

  const entrarNaSala = useCallback((i: number, pelaPessoa: boolean) => {
    clearTimeout(chegada.current);
    if (pelaPessoa) setSozinho(false);
    setSalaI(i);
    setAlvo(-1);
    setAberto(-1);
    setAndando(0);
    setOlhaEsquerda(false);
    posRef.current = SALAS[i].inicio;
    setPos(SALAS[i].inicio);
  }, []);

  // Sozinho: entra, visita as agulhas em ordem e passa para a próxima sala.
  useEffect(() => {
    if (!sozinho || !naTela || movimentoReduzido() || andando) return;
    const ultimo = sala.pinos.length - 1;
    const espera = alvo === -1 ? 700 : PAUSA_NO_PINO;
    const id = window.setTimeout(() => {
      if (alvo < ultimo) irPara(alvo + 1);
      else entrarNaSala((salaI + 1) % SALAS.length, false);
    }, espera);
    return () => clearTimeout(id);
  }, [sozinho, naTela, andando, alvo, salaI, sala.pinos.length, irPara, entrarNaSala]);

  const pinoAberto = aberto >= 0 ? sala.pinos[aberto] : null;

  return (
    <div className="explorar" ref={ref}>
      <div className="explorar__salas" role="group" aria-label="Escolha uma sala">
        {SALAS.map((s, i) => (
          <button
            key={s.nome}
            type="button"
            className="explorar__sala"
            aria-pressed={i === salaI}
            onClick={() => entrarNaSala(i, true)}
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
          {sala.pinos.map((p, i) => (
            <button
              key={p.nome}
              type="button"
              className={`pino-cena${i === aberto ? ' pino-cena--ativo' : ''}${i === alvo && i !== aberto ? ' pino-cena--alvo' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              aria-pressed={i === aberto}
              aria-label={`${p.nome}, ${p.total} ${p.total === 1 ? 'post' : 'posts'}`}
              onClick={() => {
                setSozinho(false);
                irPara(i);
              }}
            >
              <b>{p.total}</b>
              <Ornamento id="agulha" />
            </button>
          ))}
          <div
            className={`peregrino${andando ? ' peregrino--andando' : ''}${olhaEsquerda ? ' peregrino--esquerda' : ''}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, transitionDuration: `${andando}ms` }}
          >
            <Peregrino mascara={visual.mascara} capa={visual.capa} />
          </div>
        </div>
        {!pinoAberto && (
          <p className="explorar__dica explorar__dica--cena">
            Clique numa agulha para o seu vessel ir até ela.
          </p>
        )}
        {pinoAberto && (
          <div
            key={`${salaI}-${aberto}`}
            className={`ficha-sala ficha-sala--cena${pinoAberto.x < 50 ? '' : ' ficha-sala--esquerda'}`}
            aria-live="polite"
          >
            <Ficha sala={sala} pino={pinoAberto} />
          </div>
        )}
      </div>
      <div className="explorar__ficha-celular" aria-live="polite">
        {pinoAberto ? (
          <div key={`${salaI}-${aberto}`} className="ficha-sala ficha-sala--solta">
            <Ficha sala={sala} pino={pinoAberto} />
          </div>
        ) : (
          <p className="explorar__dica">Toque numa agulha para o seu vessel ir até ela.</p>
        )}
      </div>
    </div>
  );
}
