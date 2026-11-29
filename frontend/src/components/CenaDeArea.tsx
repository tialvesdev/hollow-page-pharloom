import { Brasas } from './Brasas';
import { Ornamento } from './Ornamento';

type Props = {
  /** Imagem do jogo, em alta resolução. */
  img: string;
  alt: string;
  /** Onde a imagem fica presa ao ser cortada (object-position). */
  foco?: string;
  /**
   * Nome da área, desenhado como o letreiro que aparece quando você entra num lugar do jogo.
   * Fica de fora quando a própria imagem já traz o letreiro.
   */
  area?: string;
};

/** Cena do jogo que ocupa um lado das telas de conta, com movimento lento e brasas. */
export function CenaDeArea({ img, alt, foco = '50% 50%', area }: Props) {
  return (
    <div className="cena-area">
      <img
        className="cena-area__img"
        src={img}
        alt={alt}
        style={{ objectPosition: foco }}
        decoding="async"
      />
      <div className="cena-area__veu" aria-hidden="true" />
      <Brasas quantidade={40} />
      {area && (
        <div className="cena-area__letreiro" aria-hidden="true">
          <Ornamento id="t-carretel" className="cena-area__moldura" />
          <span>{area}</span>
          <Ornamento id="t-carretel" className="cena-area__moldura" invertido />
        </div>
      )}
    </div>
  );
}
