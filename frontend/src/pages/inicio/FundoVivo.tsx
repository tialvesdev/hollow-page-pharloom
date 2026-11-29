import { useEffect, useRef } from 'react';
import { movimentoReduzido } from './dados';

/**
 * Fundo animado fixo atrás da página. Na maior parte do site são os tracinhos de brasa
 * da tela de título de Silksong; perto do fim, eles dão lugar aos apanhadores de sonhos
 * da Hollow Page, passando pelas cores das DLCs de Hollow Knight.
 */
export type Clima = 'brasas' | 'sonhos';

/** Cores das DLCs, as mesmas da paleta da Hollow Page original. */
const CORES_DLC = ['#69E2EE', '#EF6069', '#E9AFE9', '#BF78CE', '#DDC890'];

type Brasa = { x: number; y: number; v: number; l: number; a: number; d: number; tom: number };

type Sonho = {
  x: number;
  y: number;
  vy: number;
  vx: number;
  rot: number;
  vr: number;
  tam: number;
  cresce: number;
  idade: number;
  vida: number;
  alfa: number;
  foco: number;
  cor: number;
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Apanhador de sonhos tingido numa cor, nítido ou desfocado. */
function tingir(img: HTMLImageElement, cor: string, desfoque: number) {
  const S = 160;
  const borda = desfoque ? 24 : 2;
  const t = document.createElement('canvas');
  t.width = t.height = S;
  const o = document.createElement('canvas');
  o.width = o.height = S + borda * 2;
  const tg = t.getContext('2d');
  const g = o.getContext('2d');
  if (!tg || !g) return o;
  tg.drawImage(img, 0, 0, S, S);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = cor;
  tg.fillRect(0, 0, S, S);
  if (desfoque) g.filter = `blur(${desfoque}px)`;
  g.drawImage(t, borda, borda);
  return o;
}

export function FundoVivo({ clima }: { clima: Clima }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const climaRef = useRef(clima);
  useEffect(() => {
    climaRef.current = clima;
  }, [clima]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const calma = movimentoReduzido();

    let W = 0;
    let H = 0;
    const ajustar = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ajustar();

    const peso = { brasas: climaRef.current === 'brasas' ? 1 : 0, sonhos: 0 };

    // Tracinhos de brasa subindo na diagonal, como na tela de título.
    const novaBrasa = (inicio: boolean): Brasa => ({
      x: rnd(0, 1),
      y: inicio ? rnd(0, 1) : rnd(1.02, 1.1),
      v: rnd(0.035, 0.13),
      l: rnd(4, 16),
      a: rnd(0.25, 0.85),
      d: rnd(-0.02, 0.02),
      tom: rnd(0, 1),
    });
    const quantasBrasas = () => Math.round(Math.min(110, Math.max(40, (W * H) / 11000)));
    let brasas = Array.from({ length: quantasBrasas() }, () => novaBrasa(true));

    // Apanhadores de sonhos: um sprite por cor e por desfoque.
    let sprites: HTMLCanvasElement[][] = [];
    const img = new Image();
    img.src = '/img/sonho.webp';
    img.onload = () => {
      sprites = CORES_DLC.map((c) => [tingir(img, c, 0), tingir(img, c, 4), tingir(img, c, 9)]);
    };
    const novoSonho = (inicio: boolean): Sonho => {
      const vida = rnd(9, 19);
      return {
        x: rnd(0, W),
        y: inicio ? rnd(0, H) : H + 60,
        vy: rnd(14, 44),
        vx: rnd(-5, 5),
        rot: rnd(0, 6.28),
        vr: rnd(-0.45, 0.45),
        tam: rnd(26, 90),
        cresce: rnd(1, 1.9),
        idade: inicio ? rnd(0, vida) : 0,
        vida,
        alfa: rnd(0.45, 0.85),
        foco: Math.floor(Math.random() * 3),
        cor: rnd(0, CORES_DLC.length),
      };
    };
    const quantosSonhos = () => Math.round(Math.min(36, Math.max(12, (W * H) / 48000)));
    let sonhos = Array.from({ length: quantosSonhos() }, () => novoSonho(true));

    const desenharBrasas = (alfa: number) => {
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (const b of brasas) {
        const x = b.x * W;
        const y = b.y * H;
        const verde = 110 + Math.round(b.tom * 70);
        const a = alfa * b.a * (0.3 + 0.7 * Math.min(1, b.y));
        ctx.strokeStyle = `rgba(242,${verde},70,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - b.l * 0.35, y + b.l);
        ctx.stroke();
      }
    };

    const desenharSonhos = (alfa: number, s: number) => {
      if (!sprites.length) return;
      for (const p of sonhos) {
        const k = p.idade / p.vida;
        // Cada apanhador passa devagar pelas cores, cada um num ponto do ciclo.
        const fase = (p.cor + s / 4) % CORES_DLC.length;
        const i = Math.floor(fase);
        const f = fase - i;
        const a = sprites[i][p.foco];
        const b = sprites[(i + 1) % CORES_DLC.length][p.foco];
        const tam = p.tam * (1 + (p.cresce - 1) * k) * (a.width / 160);
        const base = alfa * p.alfa * Math.min(1, k * 4, (1 - k) * 3);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = base * (1 - f);
        ctx.drawImage(a, -tam / 2, -tam / 2, tam, tam);
        ctx.globalAlpha = base * f;
        ctx.drawImage(b, -tam / 2, -tam / 2, tam, tam);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    if (calma) {
      // Sem movimento: só um quadro parado das brasas.
      desenharBrasas(1);
      return;
    }

    let ultimo = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo);
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      const alvo = climaRef.current;
      peso.brasas += ((alvo === 'brasas' ? 1 : 0) - peso.brasas) * Math.min(1, dt * 1.5);
      peso.sonhos += ((alvo === 'sonhos' ? 1 : 0) - peso.sonhos) * Math.min(1, dt * 1.5);

      for (const b of brasas) {
        b.y -= b.v * dt;
        b.x += (b.d + 0.012) * dt;
        if (b.y < -0.05) Object.assign(b, novaBrasa(false));
      }
      for (let i = 0; i < sonhos.length; i++) {
        const p = sonhos[i];
        p.idade += dt;
        p.y -= p.vy * dt;
        p.x += p.vx * dt;
        p.rot += p.vr * dt;
        if (p.idade >= p.vida || p.y < -120) sonhos[i] = novoSonho(false);
      }

      ctx.clearRect(0, 0, W, H);
      if (peso.brasas > 0.005) desenharBrasas(peso.brasas);
      if (peso.sonhos > 0.005) desenharSonhos(peso.sonhos, agora / 1000);
    };
    quadro = requestAnimationFrame(passo);

    const aoRedimensionar = () => {
      const largura = W;
      ajustar();
      // No celular a altura muda quando a barra do navegador some; aí não precisa recomeçar.
      if (Math.abs(W - largura) < 2) return;
      brasas = Array.from({ length: quantasBrasas() }, () => novaBrasa(true));
      sonhos = Array.from({ length: quantosSonhos() }, () => novoSonho(true));
    };
    window.addEventListener('resize', aoRedimensionar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, []);

  return <canvas className="fundo-vivo" ref={ref} aria-hidden="true" />;
}
