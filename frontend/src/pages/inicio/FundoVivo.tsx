import { useEffect, useRef } from 'react';
import { movimentoReduzido } from './dados';

/**
 * Fundo animado que fica atrás das seções e muda de clima conforme a seção na tela:
 * brasas chamuscando, apanhadores de sonhos subindo, ou o vazio (tentáculos pretos do Abismo).
 * Um clima some devagar enquanto o outro aparece.
 */
export type Clima = 'nenhum' | 'brasas' | 'sonhos' | 'vazio';

type Ponto = { x: number; y: number };

type Brasa = {
  x: number;
  y: number;
  vy: number;
  fase: number;
  balanco: number;
  tam: number;
  vida: number;
  idade: number;
  desfocada: boolean;
};

type Sonho = {
  sprite: number;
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
};

type Tentaculo = {
  base: Ponto;
  angulo: number;
  comprimento: number;
  largura: number;
  fase: number;
  ritmo: number;
};

type Gota = { x: number; y: number; vy: number; r: number; fase: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Bolinha de luz pré-desenhada, para não montar gradiente a cada quadro. */
function brilho(cor: string, raio: number) {
  const c = document.createElement('canvas');
  c.width = c.height = raio * 2;
  const g = c.getContext('2d');
  if (!g) return c;
  const r = g.createRadialGradient(raio, raio, 0, raio, raio, raio);
  r.addColorStop(0, cor);
  r.addColorStop(0.25, cor.replace(/[\d.]+\)$/, '0.55)'));
  r.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = r;
  g.fillRect(0, 0, raio * 2, raio * 2);
  return c;
}

/** Apanhador de sonhos na cor de osso, nítido ou desfocado. */
function tingir(img: HTMLImageElement, desfoque: number) {
  const S = 160;
  const borda = desfoque ? 24 : 2;
  const t = document.createElement('canvas');
  t.width = t.height = S;
  const tg = t.getContext('2d');
  const o = document.createElement('canvas');
  o.width = o.height = S + borda * 2;
  const g = o.getContext('2d');
  if (!tg || !g) return o;
  tg.drawImage(img, 0, 0, S, S);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = '#F3EEE8';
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
    if (!cv || !ctx || movimentoReduzido()) return;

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

    // Quanto de cada clima está na tela agora (0 a 1), indo devagar até o alvo.
    const peso = { brasas: 0, sonhos: 0, vazio: 0 };

    // Brasas: faíscas que sobem tremendo, umas nítidas e outras fora de foco.
    const faisca = brilho('rgba(255,170,90,1)', 12);
    const faiscaGrande = brilho('rgba(232,135,60,0.5)', 40);
    const novaBrasa = (inicio: boolean): Brasa => {
      const desfocada = Math.random() < 0.18;
      return {
        x: rnd(0, W),
        y: inicio ? rnd(0, H) : H + 20,
        vy: desfocada ? rnd(14, 30) : rnd(28, 70),
        fase: rnd(0, 6.28),
        balanco: rnd(8, 26),
        tam: desfocada ? rnd(22, 46) : rnd(2.5, 6),
        vida: rnd(6, 14),
        idade: inicio ? rnd(0, 6) : 0,
        desfocada,
      };
    };
    const quantasBrasas = () => Math.round(Math.min(90, Math.max(28, (W * H) / 15000)));
    let brasas = Array.from({ length: quantasBrasas() }, () => novaBrasa(true));

    // Sonhos: o mesmo apanhador da Hollow Page, subindo e girando.
    let sprites: HTMLCanvasElement[] = [];
    const img = new Image();
    img.src = '/img/sonho.webp';
    img.onload = () => {
      sprites = [tingir(img, 0), tingir(img, 4), tingir(img, 9)];
    };
    const novoSonho = (inicio: boolean): Sonho => {
      const vida = rnd(9, 19);
      return {
        sprite: Math.floor(Math.random() * 3),
        x: rnd(0, W),
        y: inicio ? rnd(0, H) : H + 60,
        vy: rnd(14, 44),
        vx: rnd(-5, 5),
        rot: rnd(0, 6.28),
        vr: rnd(-0.45, 0.45),
        tam: rnd(26, 86),
        cresce: rnd(1, 1.9),
        idade: inicio ? rnd(0, vida) : 0,
        vida,
        alfa: rnd(0.22, 0.55),
      };
    };
    const quantosSonhos = () => Math.round(Math.min(34, Math.max(10, (W * H) / 52000)));
    let sonhos = Array.from({ length: quantosSonhos() }, () => novoSonho(true));

    // Vazio: tentáculos pretos que saem das bordas e ondulam, e gotas de vazio subindo.
    const novosTentaculos = (): Tentaculo[] => {
      const lista: Tentaculo[] = [];
      const n = W < 700 ? 4 : 7;
      for (let i = 0; i < n; i++) {
        const lado = i % 3; // 0 e 1: de baixo; 2: das laterais
        if (lado === 2) {
          const esquerda = i % 2 === 0;
          lista.push({
            base: { x: esquerda ? -10 : W + 10, y: rnd(H * 0.45, H * 0.95) },
            angulo: esquerda ? rnd(-0.5, -0.1) : Math.PI + rnd(0.1, 0.5),
            comprimento: rnd(0.22, 0.36) * Math.max(W, H),
            largura: rnd(16, 30),
            fase: rnd(0, 6.28),
            ritmo: rnd(0.35, 0.7),
          });
        } else {
          lista.push({
            base: { x: ((i + rnd(0.2, 0.8)) / n) * W, y: H + 10 },
            angulo: -Math.PI / 2 + rnd(-0.35, 0.35),
            comprimento: rnd(0.24, 0.42) * H,
            largura: rnd(18, 34),
            fase: rnd(0, 6.28),
            ritmo: rnd(0.35, 0.7),
          });
        }
      }
      return lista;
    };
    let tentaculos = novosTentaculos();
    const novaGota = (inicio: boolean): Gota => ({
      x: rnd(0, W),
      y: inicio ? rnd(0, H) : H + 30,
      vy: rnd(10, 26),
      r: rnd(3, 11),
      fase: rnd(0, 6.28),
    });
    let gotas = Array.from({ length: W < 700 ? 10 : 18 }, () => novaGota(true));

    const desenharTentaculo = (t: Tentaculo, s: number, alfa: number) => {
      // Cresce e recolhe devagar, e ondula mais na ponta do que na base.
      const alcance = t.comprimento * (0.78 + 0.22 * Math.sin(s * t.ritmo * 0.6 + t.fase));
      const passos = 22;
      const dir = { x: Math.cos(t.angulo), y: Math.sin(t.angulo) };
      const normal = { x: -dir.y, y: dir.x };
      const esq: Ponto[] = [];
      const dirPts: Ponto[] = [];
      for (let k = 0; k <= passos; k++) {
        const u = k / passos;
        const onda =
          Math.sin(s * t.ritmo * 2 + u * 5.5 + t.fase) * 26 * u +
          Math.sin(s * t.ritmo * 3.3 + u * 9 + t.fase * 2) * 9 * u * u;
        const cx = t.base.x + dir.x * alcance * u + normal.x * onda;
        const cy = t.base.y + dir.y * alcance * u + normal.y * onda;
        const w = (t.largura * Math.pow(1 - u, 1.3)) / 2 + 0.6;
        esq.push({ x: cx + normal.x * w, y: cy + normal.y * w });
        dirPts.push({ x: cx - normal.x * w, y: cy - normal.y * w });
      }
      ctx.beginPath();
      ctx.moveTo(esq[0].x, esq[0].y);
      for (const p of esq) ctx.lineTo(p.x, p.y);
      for (let k = dirPts.length - 1; k >= 0; k--) ctx.lineTo(dirPts[k].x, dirPts[k].y);
      ctx.closePath();
      ctx.globalAlpha = alfa;
      ctx.shadowColor = 'rgba(165,150,205,0.55)';
      ctx.shadowBlur = 26;
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(215,205,235,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    let ultimo = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo);
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      const s = agora / 1000;
      const alvo = climaRef.current;
      (['brasas', 'sonhos', 'vazio'] as const).forEach((k) => {
        const quer = alvo === k ? 1 : 0;
        peso[k] += (quer - peso[k]) * Math.min(1, dt * 1.6);
        if (peso[k] < 0.003) peso[k] = 0;
      });
      ctx.clearRect(0, 0, W, H);
      if (!peso.brasas && !peso.sonhos && !peso.vazio) return;

      if (peso.vazio) {
        for (const g of gotas) {
          g.y -= g.vy * dt;
          if (g.y < -30) Object.assign(g, novaGota(false));
          const x = g.x + Math.sin(s * 0.7 + g.fase) * 12;
          ctx.globalAlpha = peso.vazio * 0.9;
          ctx.beginPath();
          ctx.arc(x, g.y, g.r, 0, Math.PI * 2);
          ctx.fillStyle = '#000';
          ctx.fill();
          ctx.strokeStyle = 'rgba(205,195,225,0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        for (const t of tentaculos) desenharTentaculo(t, s, peso.vazio);
      }

      if (peso.sonhos && sprites.length) {
        for (let i = 0; i < sonhos.length; i++) {
          const p = sonhos[i];
          p.idade += dt;
          p.y -= p.vy * dt;
          p.x += p.vx * dt;
          p.rot += p.vr * dt;
          const k = p.idade / p.vida;
          if (k >= 1 || p.y < -120) {
            sonhos[i] = novoSonho(false);
            continue;
          }
          const spr = sprites[p.sprite];
          const tam = p.tam * (1 + (p.cresce - 1) * k) * (spr.width / 160);
          ctx.save();
          ctx.globalAlpha = peso.sonhos * p.alfa * Math.min(1, k * 4, (1 - k) * 3);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.drawImage(spr, -tam / 2, -tam / 2, tam, tam);
          ctx.restore();
        }
      }

      if (peso.brasas) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < brasas.length; i++) {
          const b = brasas[i];
          b.idade += dt;
          b.y -= b.vy * dt;
          const k = b.idade / b.vida;
          if (k >= 1 || b.y < -50) {
            brasas[i] = novaBrasa(false);
            continue;
          }
          const x = b.x + Math.sin(s * 1.3 + b.fase) * b.balanco;
          const tremor = 0.55 + 0.45 * Math.sin(s * 9 + b.fase * 3);
          const vida = Math.min(1, k * 5, (1 - k) * 2.5);
          ctx.globalAlpha = peso.brasas * vida * (b.desfocada ? 0.35 : tremor);
          const spr = b.desfocada ? faiscaGrande : faisca;
          const tam = b.tam * (b.desfocada ? 1 : 2.4);
          ctx.drawImage(spr, x - tam / 2, b.y - tam / 2, tam, tam);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1;
    };
    quadro = requestAnimationFrame(passo);

    const aoRedimensionar = () => {
      const largura = W;
      ajustar();
      // No celular a altura muda quando a barra do navegador some; aí não precisa recomeçar.
      if (Math.abs(W - largura) < 2) return;
      brasas = Array.from({ length: quantasBrasas() }, () => novaBrasa(true));
      sonhos = Array.from({ length: quantosSonhos() }, () => novoSonho(true));
      tentaculos = novosTentaculos();
      gotas = Array.from({ length: W < 700 ? 10 : 18 }, () => novaGota(true));
    };
    window.addEventListener('resize', aoRedimensionar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, []);

  return <canvas className="fundo-vivo" ref={ref} aria-hidden="true" />;
}
