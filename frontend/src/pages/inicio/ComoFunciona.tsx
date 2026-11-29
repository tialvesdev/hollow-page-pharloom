import type { ReactNode } from 'react';
import { Ornamento } from '../../components/Ornamento';
import { foto } from './dados';
import { useAoVer } from './useAoVer';

/** Agulhas no mapa das regiões: x e y em porcentagem da imagem, e quantos posts tem ali. */
const PINOS: [number, number, number][] = [
  [15, 78, 7],
  [34, 78, 3],
  [43, 62, 5],
  [56, 84, 4],
  [64, 58, 3],
  [70, 77, 2],
  [29, 59, 2],
  [50, 21, 1],
  [55, 70, 3],
  [78, 34, 2],
];

function Etapa({
  n,
  titulo,
  children,
  tela,
}: {
  n: number;
  titulo: string;
  children: ReactNode;
  tela: ReactNode;
}) {
  const [ref, visto] = useAoVer<HTMLLIElement>(0.35);
  return (
    <li ref={ref} className={`etapa${visto ? ' vivo' : ''}`}>
      <div className="etapa__texto">
        <span className="etapa__n" aria-hidden="true">
          {n}
        </span>
        <h3>{titulo}</h3>
        <p>{children}</p>
      </div>
      {tela}
    </li>
  );
}

export function ComoFunciona() {
  return (
    <section className="bloco envelope" id="como-funciona" aria-labelledby="t-mapa">
      <div className="cab">
        <h2 id="t-mapa">O mapa é o feed</h2>
        <p className="lore">Em vez de rolar uma lista sem fim, você anda pelo reino.</p>
      </div>

      <ol className="etapas">
        <Etapa
          n={1}
          titulo="Viaje"
          tela={
            <figure className="etapa__tela etapa__tela--reino">
              <img
                src="/img/mapa-regioes.webp"
                alt="Mapa das regiões de Pharloom com agulhas onde há posts"
                width={1564}
                height={952}
                loading="lazy"
              />
              {PINOS.map(([x, y, q], i) => (
                <span
                  key={i}
                  className="pino-r"
                  style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${0.2 + i * 0.07}s` }}
                  aria-hidden="true"
                >
                  <b>{q}</b>
                  <Ornamento id="agulha" />
                </span>
              ))}
            </figure>
          }
        >
          O reino inteiro numa tela. Cada agulha marca uma região onde alguém deixou alguma coisa.
        </Etapa>

        <Etapa
          n={2}
          titulo="Entre"
          tela={
            <figure className="etapa__tela etapa__tela--salas">
              <img
                src="/img/salas-musgo.webp"
                alt="Mapa de salas de Moss Grotto"
                width={1200}
                height={570}
                loading="lazy"
              />
              {/* Com o recorte 16:10, a sala do banco (27,5% da imagem) cai em 26,7% da tela. */}
              <Ornamento id="agulha" className="pino-s" style={{ left: '26.7%', top: '62%' }} />
            </figure>
          }
        >
          A região abre no mapa de salas, igual ao jogo, sala por sala.
        </Etapa>

        <Etapa
          n={3}
          titulo="Pare"
          tela={
            <figure className="etapa__tela etapa__tela--sala">
              <div className="sala-perto" role="img" aria-label="A sala do banco de Moss Grotto">
                <Ornamento id="agulha" className="pino-s" style={{ left: '30%', top: '62%' }} />
              </div>
              <div className="ficha-sala">
                <div>
                  <h4>Sala do banco</h4>
                  <small>Moss Grotto · 3 posts</small>
                </div>
                <div className="mini-post">
                  <span
                    className="mini-post__th"
                    style={{ backgroundImage: `url(${foto('r', 6)})` }}
                  />
                  <span>
                    <b>@lira</b> deixou uma fanart
                  </span>
                </div>
                <div className="mini-post">
                  <span className="mini-post__th mini-post__th--ic" aria-hidden="true">
                    ♪
                  </span>
                  <span>
                    <b>@maru</b> postou um cover
                  </span>
                </div>
                <div className="mini-post">
                  <span className="mini-post__th mini-post__th--ic" aria-hidden="true">
                    ❝
                  </span>
                  <span>
                    <b>@vel</b>: dá pra subir pela parede da esquerda antes do primeiro chefe.
                  </span>
                </div>
              </div>
            </figure>
          }
        >
          A agulha da sala abre o que deixaram ali: desenho, cover, dica.
        </Etapa>
      </ol>
    </section>
  );
}
