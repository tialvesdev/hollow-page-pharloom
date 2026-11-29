import { Link } from 'react-router-dom';
import { Ornamento } from '../../components/Ornamento';
import { useAoVer } from './useAoVer';

/** Chamada final sem fundo próprio: os apanhadores de sonhos coloridos passam por trás. */
export function Final({ logado }: { logado: boolean }) {
  const [ref, visto] = useAoVer<HTMLElement>(0.4);

  return (
    <section
      ref={ref}
      className={`final${visto ? ' vivo' : ''}`}
      id="final"
      aria-labelledby="t-final"
    >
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
    </section>
  );
}
