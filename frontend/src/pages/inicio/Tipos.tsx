import { useState, type ReactNode } from 'react';
import { Ornamento } from '../../components/Ornamento';
import { foto } from './dados';
import { useAoVer } from './useAoVer';

const ONDAS = Array.from({ length: 28 }, (_, i) => ({
  h: 30 + Math.abs(Math.sin(i * 1.7)) * 70,
  a: (i % 7) * 0.11,
}));

function Tipo({
  quem,
  etiqueta,
  onde,
  grande,
  ordem,
  children,
}: {
  quem: string;
  etiqueta: string;
  onde: string;
  grande?: boolean;
  ordem: number;
  children: ReactNode;
}) {
  return (
    <article
      className={`tipo${grande ? ' tipo--grande' : ''}`}
      style={{ animationDelay: `${ordem * 0.08}s` }}
    >
      <div className="tipo__quem">
        <span className="avatar" />
        <b>@{quem}</b>
        <span className="tipo__etq">{etiqueta}</span>
      </div>
      {children}
      <span className="tipo__onde">
        <Ornamento id="agulha" />
        {onde}
      </span>
    </article>
  );
}

function Audio() {
  const [tocando, setTocando] = useState(true);
  return (
    <div className={`som${tocando ? ' som--toca' : ''}`}>
      <button
        type="button"
        className="som__tocar"
        aria-label={tocando ? 'Pausar' : 'Tocar'}
        onClick={() => setTocando((t) => !t)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          {tocando ? (
            <>
              <rect x="3" y="2" width="3.6" height="12" />
              <rect x="9.4" y="2" width="3.6" height="12" />
            </>
          ) : (
            <path d="M3 1 L15 8 L3 15Z" />
          )}
        </svg>
      </button>
      <div className="som__ondas" aria-hidden="true">
        {ONDAS.map((o, i) => (
          <span key={i} style={{ height: `${o.h}%`, animationDelay: `${o.a}s` }} />
        ))}
      </div>
    </div>
  );
}

export function Tipos() {
  const [ref, visto] = useAoVer<HTMLDivElement>(0.2);
  return (
    <section className="bloco envelope" id="posts" aria-labelledby="t-posts">
      <div className="cab">
        <h2 id="t-posts">Cinco jeitos de deixar algo</h2>
        <p>Desenho é o mais comum, mas cabe tudo que um fã faz com o jogo.</p>
      </div>
      <div ref={ref} className={`tipos${visto ? ' vivo' : ''}`}>
        <Tipo quem="lira" etiqueta="Fanart" onde="Bellhart, na praça do sino" grande ordem={0}>
          <div
            className="tipo__arte"
            role="img"
            aria-label="Fanart de exemplo"
            style={{ backgroundImage: `url(${foto('r', 2)})` }}
          />
        </Tipo>
        <Tipo quem="maru" etiqueta="Áudio" onde="Bellhart · 2:47" ordem={1}>
          <Audio />
          <span className="tipo__nome">Bellhart, no violão</span>
        </Tipo>
        <Tipo quem="casca" etiqueta="Vídeo" onde="Deep Docks, rota sem dano" ordem={2}>
          <div
            className="tipo__video"
            role="img"
            aria-label="Capa de vídeo"
            style={{ backgroundImage: `url(${foto('p', 6)})` }}
          >
            <span className="tipo__play">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 1 L15 8 L2 15Z" />
              </svg>
            </span>
            <small>4:12</small>
          </div>
        </Tipo>
        <Tipo quem="oruga" etiqueta="Mod" onde="The Marrow" ordem={3}>
          <div className="tipo__mod">
            <span className="tipo__nome">Mapa completo desde o início</span>
            <div className="tipo__versao">
              <span>v1.2</span>
              <span>812 downloads</span>
            </div>
            <span className="tipo__link">Ver no repositório</span>
          </div>
        </Tipo>
        <Tipo quem="vel" etiqueta="Texto" onde="Bone Bottom, terceira sala" ordem={4}>
          <p className="tipo__citacao">
            Segure o salto no espinho de Bone Bottom. A parede da direita é falsa.
          </p>
        </Tipo>
      </div>
    </section>
  );
}
