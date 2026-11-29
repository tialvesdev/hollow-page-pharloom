import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Ornamento } from '../../components/Ornamento';
import { LUGARES, NOMES, faixa, foto, limitar, movimentoReduzido, sorteio } from './dados';

type TipoCarta = 'arte' | 'texto' | 'audio' | 'mod';
const ORDEM: TipoCarta[] = ['arte', 'arte', 'arte', 'texto', 'audio', 'arte', 'mod'];
const TEXTOS = [
  'Dá pra pular o espinho de Bone Bottom segurando o salto.',
  'Ninguém fala da música da Marrow.',
  'Achei o banco escondido atrás da cachoeira.',
];
const QUANTAS = 26;

function Letras({ texto, atraso, passo }: { texto: string; atraso: number; passo: number }) {
  return (
    <>
      {[...texto].map((c, i) => (
        <span
          key={i}
          className="letra"
          aria-hidden="true"
          style={{ animationDelay: `${(atraso + i * passo).toFixed(2)}s` }}
        >
          {c === ' ' ? ' ' : c}
        </span>
      ))}
    </>
  );
}

function Carta({ i }: { i: number }) {
  const tipo = ORDEM[i % ORDEM.length];
  const nome = NOMES[i % NOMES.length];
  const lugar = LUGARES[(i * 3) % LUGARES.length];
  const quem = (extra?: ReactNode) => (
    <span className="carta__linha">
      <span className="avatar" />
      <b>@{nome}</b>
      {extra}
    </span>
  );
  const barras = useMemo(() => {
    const r = sorteio(i + 7);
    return Array.from({ length: 22 }, () => 20 + r() * 80);
  }, [i]);

  if (tipo === 'arte') {
    const retrato = i % 2 === 1;
    return (
      <div className="carta" style={{ width: retrato ? 170 : 250 }}>
        <div
          className="carta__img"
          style={{
            backgroundImage: `url(${foto(retrato ? 'r' : 'p', (i % 10) + 1)})`,
            aspectRatio: retrato ? '420/519' : '720/315',
          }}
        />
        {quem(<> · {lugar}</>)}
      </div>
    );
  }
  if (tipo === 'texto') {
    return (
      <div className="carta" style={{ width: 220 }}>
        {quem()}
        <p className="carta__txt">{TEXTOS[i % 3]}</p>
        <span>{lugar}</span>
      </div>
    );
  }
  if (tipo === 'audio') {
    return (
      <div className="carta" style={{ width: 210 }}>
        {quem(<> · cover</>)}
        <div className="carta__barras">
          {barras.map((h, k) => (
            <span key={k} style={{ height: `${h}%` }} />
          ))}
        </div>
        <span>2:47 · {lugar}</span>
      </div>
    );
  }
  return (
    <div className="carta" style={{ width: 210 }}>
      {quem(<> · mod</>)}
      <b>Mapa completo v1.2</b>
      <span>{lugar}</span>
    </div>
  );
}

/** Linha que a agulha costura: entra pela esquerda, ziguezagueia sob "Pharloom" e sai pela direita. */
function caminhoDoFio(hero: DOMRect, nome: DOMRect) {
  const W = hero.width;
  const H = hero.height;
  const y = nome.top - hero.top + nome.height * 0.55;
  const x0 = nome.left - hero.left - 30;
  const x1 = nome.right - hero.left + 30;
  let d = `M-40 ${H * 0.78} C ${W * 0.12} ${H * 0.7}, ${x0 - 60} ${y + 80}, ${x0} ${y}`;
  const n = 7;
  const dx = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + dx * i;
    d += ` Q ${a + dx * 0.5} ${y + (i % 2 ? -46 : 46)}, ${a + dx} ${y}`;
  }
  d += ` C ${x1 + 70} ${y - 60}, ${x1 + 90} ${y + 70}, ${x1 + 20} ${y + 40} S ${W * 0.9} ${H * 0.2}, ${W + 40} ${H * 0.12}`;
  return d;
}

export function Hero({ logado }: { logado: boolean }) {
  const heroRef = useRef<HTMLElement>(null);
  const mundoRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const nomeRef = useRef<HTMLSpanElement>(null);
  const fioRef = useRef<SVGSVGElement>(null);
  const caminhoRef = useRef<SVGPathElement>(null);
  const agulhaRef = useRef<SVGGElement>(null);
  const fechasRef = useRef<(HTMLSpanElement | null)[]>([]);
  const cartasRef = useRef<(HTMLDivElement | null)[]>([]);

  // Posts vindo do fundo. Começam rápidos (a entrada) e aceleram quando a pessoa desce.
  useEffect(() => {
    const hero = heroRef.current;
    const mundo = mundoRef.current;
    if (!hero || !mundo) return;
    const calma = movimentoReduzido();
    const toque = window.matchMedia?.('(hover: none)').matches;

    const estado = cartasRef.current.map((el, i) => ({ el, z: -2600 + i * 117, x: 0, y: 0 }));
    const lugar = (c: (typeof estado)[number]) => {
      let x: number;
      let y: number;
      do {
        x = (Math.random() - 0.5) * 1300;
        y = (Math.random() - 0.5) * 800;
      } while (Math.abs(x) < 300 && Math.abs(y) < 230);
      c.x = x;
      c.y = y;
    };
    estado.forEach(lugar);

    let rolagem = 0;
    let inicio = performance.now();
    let ultimo = inicio;
    let quadro = 0;
    const passo = (t: number) => {
      const dt = Math.min(50, t - ultimo);
      ultimo = t;
      if (rolagem < 1.02) {
        const ritmo = calma ? 0 : 1 + 15 * Math.exp(-(t - inicio) / 520) + rolagem * rolagem * 22;
        for (const c of estado) {
          if (!c.el) continue;
          c.z += dt * 0.16 * ritmo;
          if (c.z > 520) {
            c.z -= 3120;
            lugar(c);
          }
          const op = Math.min(1, (c.z + 2600) / 700) * Math.min(1, (520 - c.z) / 260);
          c.el.style.opacity = op.toFixed(3);
          c.el.style.transform = `translate(-50%,-50%) translate3d(${c.x}px,${c.y}px,${c.z}px)`;
        }
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);

    const aoMover = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width - 0.5;
      const my = (e.clientY - r.top) / r.height - 0.5;
      mundo.style.transform = `rotateY(${mx * 10}deg) rotateX(${-my * 8}deg)`;
    };
    if (!toque) hero.addEventListener('pointermove', aoMover);

    // Ao descer, o título sobe, as molduras fecham para o centro e o fio some.
    let pedido = 0;
    const aoRolar = () => {
      pedido = 0;
      rolagem = limitar(window.scrollY / hero.offsetHeight);
      const k = faixa(rolagem, 0.08, 0.55);
      const lockup = lockupRef.current;
      if (lockup) {
        lockup.style.transform = `translateY(${-k * 50}px) scale(${1 - k * 0.06})`;
        lockup.style.opacity = String(1 - faixa(rolagem, 0.3, 0.7));
      }
      fechasRef.current.forEach((f) => {
        if (f) f.style.clipPath = `inset(0 ${k * 50}% 0 ${k * 50}%)`;
      });
      if (fioRef.current) fioRef.current.style.opacity = String(1 - faixa(rolagem, 0.05, 0.4));
    };
    const pedirRolagem = () => {
      if (!pedido) pedido = requestAnimationFrame(aoRolar);
    };
    window.addEventListener('scroll', pedirRolagem, { passive: true });
    aoRolar();

    // A costura começa quando as fontes carregam, para o fio passar no lugar certo.
    let costura = 0;
    let vivo = true;
    const desenharFio = () => {
      const fio = fioRef.current;
      const caminho = caminhoRef.current;
      const nome = nomeRef.current;
      if (!fio || !caminho || !nome || typeof caminho.getTotalLength !== 'function') return 0;
      const r = hero.getBoundingClientRect();
      fio.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      caminho.setAttribute('d', caminhoDoFio(r, nome.getBoundingClientRect()));
      return caminho.getTotalLength();
    };
    const costurar = () => {
      if (!vivo) return;
      inicio = performance.now();
      hero.classList.add('rodando');
      const L = desenharFio();
      const caminho = caminhoRef.current;
      const agulha = agulhaRef.current;
      if (!L || !caminho || !agulha) return;
      caminho.style.strokeDasharray = String(L);
      caminho.style.strokeDashoffset = String(L);
      const dur = calma ? 1 : 2600;
      const t0 = performance.now();
      const anda = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 2.2);
        caminho.style.strokeDashoffset = String(L * (1 - e));
        const p = caminho.getPointAtLength(L * e);
        const p2 = caminho.getPointAtLength(Math.max(0, L * e - 2));
        const ang = (Math.atan2(p.y - p2.y, p.x - p2.x) * 180) / Math.PI;
        agulha.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${ang})`);
        if (k < 1) costura = requestAnimationFrame(anda);
        else {
          agulha.style.opacity = '0';
          caminho.style.opacity = '0.35';
        }
      };
      costura = requestAnimationFrame(anda);
    };
    const fontes = document.fonts?.ready ?? Promise.resolve();
    fontes.then(costurar);

    const aoRedimensionar = () => {
      const L = desenharFio();
      if (L && caminhoRef.current) {
        caminhoRef.current.style.strokeDasharray = String(L);
        caminhoRef.current.style.strokeDashoffset = '0';
      }
    };
    window.addEventListener('resize', aoRedimensionar);

    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      cancelAnimationFrame(costura);
      cancelAnimationFrame(pedido);
      hero.removeEventListener('pointermove', aoMover);
      window.removeEventListener('scroll', pedirRolagem);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, []);

  return (
    <section className="hero" id="topo-da-pagina" ref={heroRef} aria-labelledby="t-hero">
      <div className="hero__cena" aria-hidden="true">
        <div className="hero__mundo" ref={mundoRef}>
          {Array.from({ length: QUANTAS }, (_, i) => (
            <div
              key={i}
              className="hero__carta"
              ref={(el) => {
                cartasRef.current[i] = el;
              }}
            >
              <Carta i={i} />
            </div>
          ))}
        </div>
      </div>
      <div className="hero__halo" />

      <div className="hero__lockup" ref={lockupRef}>
        <span
          className="hero__fecha"
          ref={(el) => {
            fechasRef.current[0] = el;
          }}
        >
          <Ornamento id="t-agulha" className="hero__moldura" style={{ animationDelay: '1.9s' }} />
        </span>
        <h1 id="t-hero" className="hero__titulo">
          <span className="sr">Hollow Page Pharloom</span>
          <span className="hero__l1">
            <Letras texto="HOLLOW PAGE" atraso={1.5} passo={0.04} />
          </span>
          <span className="hero__l2" ref={nomeRef}>
            <Letras texto="Pharloom" atraso={1} passo={0.09} />
          </span>
        </h1>
        <span
          className="hero__fecha"
          ref={(el) => {
            fechasRef.current[1] = el;
          }}
        >
          <Ornamento
            id="t-carretel"
            className="hero__moldura"
            style={{ animationDelay: '2.1s' }}
            invertido
          />
        </span>
        <p className="hero__tese depois" style={{ animationDelay: '2.6s' }}>
          Um mapa do reino onde cada ponto guarda o que os fãs fizeram ali.
        </p>
        <div className="acoes depois" style={{ animationDelay: '2.9s' }}>
          <Link to={logado ? '/mapa' : '/criar-conta'} className="bt">
            {logado ? 'Abrir o mapa' : 'Criar conta'}
          </Link>
          <a className="link-seta" href="#como-funciona">
            <Ornamento id="seta-lateral" />
            Ver como funciona
            <Ornamento id="seta-lateral" />
          </a>
        </div>
      </div>

      <svg className="hero__fio" ref={fioRef} aria-hidden="true">
        <path
          ref={caminhoRef}
          fill="none"
          stroke="#C8323A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <g ref={agulhaRef}>
          <path d="M0 -2.4 L-34 0 L0 2.4 Q 12 0 0 -2.4Z" fill="#F3EEE8" />
          <ellipse cx="-4" cy="0" rx="3" ry="1" fill="#0C0706" />
        </g>
      </svg>

      <a className="hero__desce" href="#como-funciona">
        Desça
        <Ornamento id="seta-lateral" />
      </a>
    </section>
  );
}
