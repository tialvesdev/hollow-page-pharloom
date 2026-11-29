import type { ReactNode } from 'react';
import { Explorar, type Visual } from './Explorar';
import { useAoVer } from './useAoVer';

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

export function ComoFunciona({ visual }: { visual: Visual }) {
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
                alt="Mapa das regiões de Pharloom"
                width={1564}
                height={952}
                loading="lazy"
              />
              {/* Viagem rápida até Deep Docks, onde ficam as primeiras salas do exemplo abaixo. */}
              <span className="destino" style={{ left: '56%', top: '84%' }} aria-hidden="true">
                <i />
                <b>Viagem rápida</b>
              </span>
            </figure>
          }
        >
          O mapa do reino serve para viajar. Escolha uma região e você chega direto nela, sem
          precisar atravessar o caminho todo.
        </Etapa>

        <Etapa n={2} titulo="Ande e pare" larga tela={<Explorar visual={visual} />}>
          Dentro da região, você anda com o seu vessel pelas salas do jogo. As agulhas ficam presas
          em lugares de verdade, como um cogumelo ou a argola de uma ponte. Clique numa para ver o
          que deixaram ali.
        </Etapa>
      </ol>
    </section>
  );
}
