import { Ornamento } from '../../components/Ornamento';
import { Rosario } from './Rosario';

const VALORES = [
  { titulo: 'De graça', texto: 'Sem plano pago e sem nada trancado atrás de assinatura.' },
  { titulo: 'Sem anúncio', texto: 'Nada entre você e o mapa.' },
  { titulo: 'Código aberto', texto: 'Qualquer um pode ver como funciona, sugerir e ajudar.' },
];

export function FeitoPorFa() {
  return (
    <section className="bloco envelope" id="fa" aria-labelledby="t-fa">
      <div className="fa">
        <div className="fa__texto">
          <div className="cab">
            <h2 id="t-fa">Feito por fã, para fã</h2>
            <p className="lore">
              Em Pharloom, rosário é moeda. Aqui ele só serve para agradecer: quem gosta de um post
              deixa um rosário para quem fez.
            </p>
          </div>
          <ul className="fa__valores">
            {VALORES.map((v) => (
              <li key={v.titulo}>
                <Ornamento id="agulha" className="fa__agulha" />
                <div>
                  <b>{v.titulo}</b>
                  <p>{v.texto}</p>
                </div>
              </li>
            ))}
          </ul>
          <a
            className="bt bt--sec fa__codigo"
            href="https://github.com/tialvesdev/hollow-page-pharloom"
          >
            Ver o código no GitHub
          </a>
        </div>
        <Rosario />
      </div>
      <div className="fa__credito">
        <span>Feito por Tiago Alves.</span>
        <span>Hollow Knight: Silksong é da Team Cherry. Mapas e imagens do jogo são deles.</span>
      </div>
    </section>
  );
}
