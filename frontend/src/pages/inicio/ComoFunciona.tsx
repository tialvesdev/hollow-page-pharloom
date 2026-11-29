import type { ReactNode } from 'react';
import { Ornamento } from '../../components/Ornamento';
import { Explorar } from './Explorar';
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
  larga,
}: {
  n: number;
  titulo: string;
  children: ReactNode;
  tela: ReactNode;
  /** A tela ocupa a largura toda, embaixo do texto. */
  larga?: boolean;
}) {
  const [ref, visto] = useAoVer<HTMLLIElement>(0.35);
  return (
    <li ref={ref} className={`etapa${larga ? ' etapa--larga' : ''}${visto ? ' vivo' : ''}`}>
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

        <Etapa n={3} titulo="Ande e pare" larga tela={<Explorar />}>
          Dentro da sala, o cenário é o do jogo. Cada agulha marca um lugar exato, como um cogumelo
          ou uma argola da ponte. Pare nela para ver o que deixaram ali.
        </Etapa>
      </ol>
    </section>
  );
}
