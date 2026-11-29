import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Ornamento } from '../../components/Ornamento';
import { foto, movimentoReduzido, sorteio } from './dados';
import { useAoVer } from './useAoVer';

const COLUNAS = 12;
const LINHAS = 4;
/** Onde a Hornet está na arte, em colunas e linhas do mosaico. O reino se revela a partir dela. */
const HORNET = { c: 7, l: 1.1 };

type Fase = 'espera' | 'junto' | 'revela' | 'vivo';
const ORDEM: Fase[] = ['espera', 'junto', 'revela', 'vivo'];
/** Quando cada fase começa, em ms depois de a seção aparecer. */
const TEMPOS: [Fase, number][] = [
  ['revela', 750],
  ['vivo', 1450],
];

export function Final({ logado }: { logado: boolean }) {
  const [ref, visto] = useAoVer<HTMLElement>(0.35);
  const [fase, setFase] = useState<Fase>('espera');

  const pecas = useMemo(() => {
    const r = sorteio(42);
    return Array.from({ length: COLUNAS * LINHAS }, (_, i) => {
      const l = Math.floor(i / COLUNAS);
      const c = i % COLUNAS;
      const dc = c - (COLUNAS - 1) / 2;
      const dl = l - (LINHAS - 1) / 2;
      const deCentro = Math.hypot(dc, dl * 2);
      const deHornet = Math.hypot(c - HORNET.c, l - HORNET.l);
      const retrato = (l + c) % 3 === 0;
      return {
        post: foto(retrato ? 'r' : 'p', ((i * 7) % 10) + 1),
        estilo: {
          '--de': `translate(${(dc * 60 + (r() - 0.5) * 160).toFixed(0)}px,${(dl * 90 + (r() - 0.5) * 160).toFixed(0)}px) rotate(${((r() - 0.5) * 50).toFixed(0)}deg) scale(.5)`,
          '--dl': `${(deCentro * 0.035).toFixed(2)}s`,
          '--dv': `${(deHornet * 0.045).toFixed(2)}s`,
        } as CSSProperties,
        fatia: `${((c / (COLUNAS - 1)) * 100).toFixed(2)}% ${((l / (LINHAS - 1)) * 100).toFixed(2)}%`,
      };
    });
  }, []);

  useEffect(() => {
    if (!visto) return;
    setFase('junto');
    const escala = movimentoReduzido() ? 0 : 1;
    const ids = TEMPOS.map(([f, ms]) => window.setTimeout(() => setFase(f), ms * escala));
    return () => ids.forEach(clearTimeout);
  }, [visto]);

  const em = (f: Fase) => ORDEM.indexOf(fase) >= ORDEM.indexOf(f);
  const classes = ['final', em('junto') && 'junto', em('revela') && 'revela', em('vivo') && 'vivo']
    .filter(Boolean)
    .join(' ');

  return (
    <section ref={ref} className={classes} id="final" aria-labelledby="t-final">
      <div className="final__palco" aria-hidden="true">
        <div className="mosaico">
          {pecas.map((p, i) => (
            <div key={i} className="peca" style={p.estilo}>
              <i className="peca__post" style={{ backgroundImage: `url(${p.post})` }} />
              <i className="peca__reino" style={{ backgroundPosition: p.fatia }} />
            </div>
          ))}
        </div>
        <div className="final__veu" />
      </div>

      <div className="final__sobre">
        <div className="final__texto">
          <Ornamento id="t-sino" className="final__moldura abre" />
          <h2 id="t-final">O reino inteiro, pelos olhos de quem joga</h2>
          <p className="final__sub">Falta a sua parte.</p>
          <div className="acoes">
            <Link to={logado ? '/mapa' : '/criar-conta'} className="bt">
              {logado ? 'Abrir o mapa' : 'Criar conta'}
            </Link>
            {!logado && (
              <Link to="/entrar" className="link-seta">
                <Ornamento id="seta-lateral" />
                Já tenho conta
                <Ornamento id="seta-lateral" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
