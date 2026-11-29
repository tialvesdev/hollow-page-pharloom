import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LinkSeta } from '../../components/base';
import { useSessaoQuery } from '../../features/auth/authApi';
import { ComoFunciona } from './ComoFunciona';
import { FundoVivo, type Clima } from './FundoVivo';
import { Final } from './Final';
import { Hero } from './Hero';
import { CAPAS } from './dados';
import { FeitoPorFa } from './FeitoPorFa';
import { Intuito } from './Intuito';
import { Proximos } from './Proximos';
import { Personalizacao } from './Personalizacao';
import { Tipos } from './Tipos';
import './inicio.css';

function Topo({ logado }: { logado: boolean }) {
  // A barra fica transparente sobre o hero e ganha fundo quando ele sai da tela.
  const [solido, setSolido] = useState(false);
  useEffect(() => {
    const aoRolar = () => setSolido(window.scrollY > window.innerHeight * 0.85);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  return (
    <header className={`topo-inicio${solido ? ' topo-inicio--solido' : ''}`}>
      <a className="topo-inicio__marca" href="#topo-da-pagina">
        Hollow Page
      </a>
      <nav aria-label="Conta">
        {logado ? (
          <Link to="/mapa" className="bt">
            Abrir o mapa
          </Link>
        ) : (
          <>
            <LinkSeta to="/entrar" className="topo-inicio__entrar">
              Entrar
            </LinkSeta>
            <Link to="/criar-conta" className="bt">
              Criar conta
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

/** Clima do fundo: os tracinhos de brasa no site todo e, da seção antes da chamada final
 * em diante, os apanhadores de sonhos. */
const CLIMAS: [string, Clima][] = [
  ['topo-da-pagina', 'brasas'],
  ['como-funciona', 'brasas'],
  ['intuito', 'brasas'],
  ['posts', 'brasas'],
  ['perso', 'brasas'],
  ['fa', 'brasas'],
  ['proximos', 'sonhos'],
  ['final', 'sonhos'],
];

/** Qual seção está passando pelo meio da tela. */
function useClima() {
  const [clima, setClima] = useState<Clima>('brasas');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const achado = CLIMAS.find(([id]) => id === e.target.id);
          if (achado) setClima(achado[1]);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    CLIMAS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
  return clima;
}

export function Inicio() {
  const { data: conta } = useSessaoQuery();
  const logado = Boolean(conta);
  const clima = useClima();
  // O vessel montado na personalização é o mesmo que anda pelas salas do mapa.
  const [mascara, setMascara] = useState(0);
  const [capa, setCapa] = useState(0);
  const visual = { mascara, capa: CAPAS[capa].cor };

  return (
    <div className="inicio">
      <FundoVivo clima={clima} />
      <Topo logado={logado} />
      <main>
        <Hero logado={logado} />
        <ComoFunciona visual={visual} />
        <Intuito />
        <Tipos />
        <Personalizacao mascara={mascara} capa={capa} setMascara={setMascara} setCapa={setCapa} />
        <FeitoPorFa />
        <Proximos />
        <Final logado={logado} />
      </main>
      <footer className="rodape-inicio envelope">
        <span>Hollow Page Pharloom</span>
        <span>Projeto de fã, sem ligação com a Team Cherry.</span>
      </footer>
    </div>
  );
}
