import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LinkSeta } from '../../components/base';
import { useSessaoQuery } from '../../features/auth/authApi';
import { ComoFunciona } from './ComoFunciona';
import { FundoVivo, type Clima } from './FundoVivo';
import { Final } from './Final';
import { Hero } from './Hero';
import { Intuito } from './Intuito';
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

function FeitoPorFa() {
  return (
    <section className="bloco envelope" id="fa" aria-labelledby="t-fa">
      <div className="cab">
        <h2 id="t-fa">Feito por fã, para fã</h2>
      </div>
      <div className="fa__tres">
        <div>
          <b>De graça</b>
          <p>Sem plano pago e sem nada trancado atrás de assinatura.</p>
        </div>
        <div>
          <b>Sem anúncio</b>
          <p>Nada entre você e o mapa.</p>
        </div>
        <div>
          <b>Código aberto</b>
          <p>Qualquer um pode ver como funciona e ajudar.</p>
        </div>
      </div>
      <div className="fa__credito">
        <span>
          Feito por Tiago Alves.{' '}
          <a href="https://github.com/tialvesdev/hollow-page-pharloom">O código está no GitHub</a>.
        </span>
        <span>Hollow Knight: Silksong é da Team Cherry. Mapas e imagens do jogo são deles.</span>
      </div>
    </section>
  );
}

/** Clima do fundo em cada seção: primeiro as brasas, depois os sonhos, no fim o vazio. */
const CLIMAS: [string, Clima][] = [
  ['topo-da-pagina', 'nenhum'],
  ['como-funciona', 'brasas'],
  ['intuito', 'brasas'],
  ['posts', 'sonhos'],
  ['perso', 'sonhos'],
  ['fa', 'vazio'],
  ['final', 'vazio'],
];

/** Qual seção está passando pelo meio da tela. */
function useClima() {
  const [clima, setClima] = useState<Clima>('nenhum');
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

  return (
    <div className="inicio">
      <FundoVivo clima={clima} />
      <Topo logado={logado} />
      <main>
        <Hero logado={logado} />
        <ComoFunciona />
        <Intuito />
        <Tipos />
        <Personalizacao />
        <FeitoPorFa />
        <Final logado={logado} />
      </main>
      <footer className="rodape-inicio envelope">
        <span>Hollow Page Pharloom</span>
        <span>Projeto de fã, sem ligação com a Team Cherry.</span>
      </footer>
    </div>
  );
}
