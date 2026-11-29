import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { movimentoReduzido } from './dados';

const CONTAS = 26;
const INCLINACAO = 62; // graus: o fio aparece deitado, como uma volta vista de cima

/**
 * Um rosário de Pharloom em 3D, feito só com CSS: as contas ficam numa volta e sempre
 * de frente para quem olha. Gira sozinho devagar; dá para arrastar ou usar as setas.
 */
export function Rosario() {
  const palco = useRef<HTMLButtonElement>(null);
  const contas = useRef<(HTMLSpanElement | null)[]>([]);
  const giro = useRef({ angulo: 20, velocidade: 0, arrastando: false, ultimoX: 0 });

  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const calma = movimentoReduzido();
    let raio = 0;
    const medir = () => {
      raio = el.clientWidth * 0.38;
    };
    medir();
    window.addEventListener('resize', medir);

    let naTela = true;
    const obs =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([e]) => {
            naTela = e.isIntersecting;
          });
    obs?.observe(el);

    const pintar = () => {
      const g = giro.current;
      const inc = (INCLINACAO * Math.PI) / 180;
      contas.current.forEach((c, i) => {
        if (!c) return;
        const a = ((g.angulo + (i * 360) / CONTAS) * Math.PI) / 180;
        // Posição na volta, já inclinada; z positivo fica mais perto.
        const x = Math.sin(a) * raio;
        const zPlano = Math.cos(a) * raio;
        const y = -zPlano * Math.cos(inc);
        const z = zPlano * Math.sin(inc);
        const perto = (z / raio + 1) / 2;
        c.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px)`;
        c.style.opacity = (0.45 + perto * 0.55).toFixed(2);
        c.style.zIndex = String(Math.round(perto * 100));
      });
    };

    let quadro = 0;
    let ultimo = performance.now();
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo);
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!naTela) return;
      const g = giro.current;
      if (!g.arrastando) {
        const base = calma ? 0 : 14;
        g.velocidade += (base - g.velocidade) * Math.min(1, dt * 1.2);
        g.angulo += g.velocidade * dt;
      }
      pintar();
    };
    pintar();
    quadro = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(quadro);
      obs?.disconnect();
      window.removeEventListener('resize', medir);
    };
  }, []);

  const aoApertar = (e: PointerEvent<HTMLButtonElement>) => {
    const g = giro.current;
    g.arrastando = true;
    g.ultimoX = e.clientX;
    g.velocidade = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const aoMover = (e: PointerEvent<HTMLButtonElement>) => {
    const g = giro.current;
    if (!g.arrastando) return;
    const dx = e.clientX - g.ultimoX;
    g.ultimoX = e.clientX;
    g.angulo += dx * 0.6;
    g.velocidade = dx * 36;
  };
  const aoSoltar = () => {
    giro.current.arrastando = false;
  };
  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') giro.current.velocidade = -220;
    if (e.key === 'ArrowRight') giro.current.velocidade = 220;
  };

  return (
    <div className="rosario">
      <button
        ref={palco}
        type="button"
        className="rosario__palco"
        aria-label="Rosário de Pharloom. Arraste ou use as setas para girar."
        onPointerDown={aoApertar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerCancel={aoSoltar}
        onKeyDown={aoTeclar}
      >
        <span className="rosario__volta">
          <span className="rosario__fio" />
          {Array.from({ length: CONTAS }, (_, i) => (
            <span
              key={i}
              className={`rosario__conta${i % 13 === 0 ? ' rosario__conta--grande' : ''}`}
              ref={(el) => {
                contas.current[i] = el;
              }}
            />
          ))}
        </span>
      </button>
      <span className="rosario__sombra" aria-hidden="true" />
      <p className="rosario__dica">Arraste o rosário para girar</p>
    </div>
  );
}
